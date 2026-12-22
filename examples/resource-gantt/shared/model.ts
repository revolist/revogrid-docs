import {
  addDays,
  formatIsoDate,
  parseIsoDate,
  type ISODateString,
} from '@revolist/ui/dates';
import {
  createSchedulerEngine,
  type GanttPluginConfig,
  type ProjectSnapshot,
  type TaskEntity,
} from '@revolist/gantt';

export type Lab = 'lab-a' | 'lab-b';
export type Period = 'day' | 'week' | 'month';
export const atlasStart = '2026-09-28';
export const labs = [
  { id: 'lab-a', name: 'Lab A' },
  { id: 'lab-b', name: 'Lab B' },
] as const;
export const initialPlan = {
  start: '2026-09-29' as ISODateString,
  lab: 'lab-a' as Lab,
  auto: false,
};

const weekdays = [1, 2, 3, 4, 5];
const hoursPerDay = 8;
const calendar = {
  id: 'standard',
  name: 'Eight-hour weekdays',
  timeZone: 'UTC',
  workingDays: weekdays,
  holidays: [],
  hoursPerDay,
};
const engine = createSchedulerEngine();

function weekday(date: string) {
  return parseIsoDate(date).getUTCDay();
}

function task(
  id: string,
  name: string,
  startDate: ISODateString,
  days: number,
  priority: number,
): TaskEntity {
  let endDate = startDate;
  for (let remaining = days - 1; remaining > 0;) {
    endDate = addDays(endDate, 1);
    if (weekdays.includes(weekday(endDate))) remaining--;
  }
  return {
    id,
    name,
    projectId: id,
    parentId: null,
    wbsCode: id === 'atlas' ? '1' : '2',
    type: 'task',
    startDate,
    endDate,
    duration: days * hoursPerDay,
    durationUnit: 'day',
    progressPercent: 0,
    calendarId: calendar.id,
    priority,
    isCritical: false,
    tags: [],
  };
}

export function buildSchedule(plan: typeof initialPlan) {
  const project: ProjectSnapshot = {
    id: 'shared-labs',
    name: 'Shared lab schedule',
    version: '1',
    currency: 'USD',
    timeZone: 'UTC',
    primaryCalendarId: calendar.id,
    updatedAt: `${atlasStart}T00:00:00Z`,
    statusDate: atlasStart,
    tasks: [
      task('atlas', 'Atlas calibration', atlasStart, 5, 900),
      task('northstar', 'Northstar validation', plan.start, 3, 100),
    ],
    assignments: [
      {
        id: 'atlas-lead',
        taskId: 'atlas',
        resourceId: 'qa-lead',
        allocationUnits: 50,
        responsibility: 'Review calibration',
      },
      {
        id: 'northstar-coordinator',
        taskId: 'northstar',
        resourceId: 'coordinator',
        allocationUnits: 25,
        responsibility: 'Coordinate validation',
      },
      {
        id: 'atlas-lab',
        taskId: 'atlas',
        resourceId: 'lab-a',
        allocationUnits: 100,
        responsibility: 'Calibrate equipment',
      },
      {
        id: 'northstar-lab',
        taskId: 'northstar',
        resourceId: plan.lab,
        allocationUnits: 75,
        responsibility: 'Validate equipment',
      },
    ],
    calendars: [calendar],
    resources: [
      ...labs.map((lab) => ({ ...lab, role: 'Test lab' })),
      {
        id: 'qa-lead',
        name: 'Julian Park',
        role: 'QA lead',
        avatarUrl: new URL('./noah.webp', import.meta.url).href,
      },
      {
        id: 'coordinator',
        name: 'Noor Hassan',
        role: 'Coordinator',
        avatarUrl: new URL('./maya.webp', import.meta.url).href,
      },
    ].map((resource) => ({
      ...resource,
      calendarId: calendar.id,
      allocationCapacity: 100,
      hourlyCost: 0,
    })),
    dependencies: [],
    baselines: [],
  };

  const scheduling = {
    excludeHolidaysFromDuration: true,
    resourceLeveling: plan.auto ? 'auto' : 'warn',
    resourceLevelingWithinSlack: false,
  } satisfies GanttPluginConfig['scheduling'];
  const result = engine.recalculate(project, scheduling);
  const northstar = result.tasksById.get('northstar')!;
  const finish = formatIsoDate(parseIsoDate(northstar.endDate.slice(0, 10)));
  const lastDay =
    finish > '2026-10-09'
      ? addDays(finish, (5 - weekday(finish) + 7) % 7)
      : '2026-10-09';
  const days = [];
  for (
    let date: ISODateString = atlasStart;
    date <= lastDay;
    date = addDays(date, 1)
  ) {
    if (!weekdays.includes(weekday(date))) continue;
    days.push({
      date,
      loads: labs.map(({ id }) => {
        let allocated = 0;
        for (const assignment of project.assignments) {
          const scheduled = result.tasksById.get(assignment.taskId);
          if (
            assignment.resourceId === id &&
            scheduled &&
            scheduled.startDate.slice(0, 10) <= date &&
            scheduled.endDate.slice(0, 10) >= date
          ) {
            allocated += (hoursPerDay * assignment.allocationUnits) / 100;
          }
        }
        return { allocated, available: hoursPerDay };
      }),
    });
  }

  return {
    project,
    scheduling,
    northstarStart: northstar.startDate.slice(0, 10),
    finish,
    days,
    lastDay,
    peak: Math.max(
      ...days.flatMap(({ loads }) =>
        loads.map(({ allocated, available }) => (100 * allocated) / available),
      ),
    ),
    overloadDays: days.filter(({ loads }) =>
      loads.some(({ allocated, available }) => allocated > available),
    ).length,
  };
}

type Load = { allocated: number; available: number };

export function aggregateWorkload(
  days: ReturnType<typeof buildSchedule>['days'],
  period: Period,
) {
  const buckets = new Map<
    string,
    { start: string; end: string; loads: Load[] }
  >();
  for (const day of days) {
    const key =
      period === 'week'
        ? addDays(day.date, 1 - weekday(day.date))
        : period === 'month'
          ? day.date.slice(0, 7)
          : day.date;
    const bucket = buckets.get(key);
    if (!bucket) {
      buckets.set(key, {
        start: day.date,
        end: day.date,
        loads: day.loads.map((load) => ({ ...load })),
      });
      continue;
    }
    bucket.end = day.date;
    day.loads.forEach((load, index) => {
      bucket.loads[index].allocated += load.allocated;
      bucket.loads[index].available += load.available;
    });
  }
  return [...buckets.values()];
}

export function utilizationCsv(
  days: ReturnType<typeof buildSchedule>['days'],
  period: Period,
) {
  const rows = aggregateWorkload(days, period).flatMap(
    ({ start, end, loads }) =>
      loads.map(({ allocated, available }, index) =>
        [
          labs[index].name,
          start,
          end,
          allocated,
          available,
          ((100 * allocated) / available).toFixed(2),
        ].join(','),
      ),
  );
  return (
    [
      'Resource,Period start,Period end,Allocated hours,Available hours,Utilization percent',
      ...rows,
    ].join('\r\n') + '\r\n'
  );
}
