import type {
  CalendarEntity,
  ProjectSnapshot,
  TaskEntity,
} from '@revolist/gantt';

export const standardCalendar: CalendarEntity = {
  id: 'standard',
  name: 'Standard week',
  timeZone: 'UTC',
  workingDays: [1, 2, 3, 4, 5],
  holidays: [],
  hoursPerDay: 8,
};

function task(
  id: string,
  name: string,
  patch: Partial<TaskEntity> = {},
): TaskEntity {
  return {
    id,
    projectId: 'planning-example',
    parentId: null,
    wbsCode: id === 'commission' ? '1' : '2',
    name,
    type: 'task',
    startDate: '2026-07-13',
    endDate: '2026-07-14',
    duration: 16,
    durationUnit: 'day',
    progressPercent: 0,
    calendarId: 'standard',
    isCritical: false,
    tags: [],
    ...patch,
  };
}

function project(patch: Partial<ProjectSnapshot>): ProjectSnapshot {
  return {
    id: 'planning-example',
    name: 'Equipment rollout',
    version: '1',
    currency: 'EUR',
    timeZone: 'UTC',
    primaryCalendarId: 'standard',
    updatedAt: '2026-07-01T00:00:00.000Z',
    statusDate: '2026-07-01',
    tasks: [],
    dependencies: [],
    resources: [],
    assignments: [],
    calendars: [standardCalendar],
    baselines: [],
    ...patch,
  };
}

// #region leveling-project
export function createLevelingProject(protectDocumentation = false) {
  return project({
    tasks: [
      task('commission', 'Commission machine', { priority: 900 }),
      task('document', 'Write handover notes', {
        priority: 100,
        canLevel: !protectDocumentation,
      }),
    ],
    resources: [
      {
        id: 'sam',
        name: 'Sam',
        role: 'Engineer',
        calendarId: 'standard',
        allocationCapacity: 100,
        hourlyCost: 60,
      },
    ],
    assignments: [
      {
        id: 'sam-commission',
        taskId: 'commission',
        resourceId: 'sam',
        allocationUnits: 100,
        responsibility: 'Commission the machine',
      },
      {
        id: 'sam-document',
        taskId: 'document',
        resourceId: 'sam',
        allocationUnits: 100,
        responsibility: 'Prepare handover notes',
      },
    ],
  });
}
// #endregion leveling-project

// #region calendar-project
export function createCalendarProject(): ProjectSnapshot {
  const calendars: CalendarEntity[] = [
    {
      ...standardCalendar,
      workingHours: [
        { start: '09:00', end: '12:00' },
        { start: '13:00', end: '18:00' },
      ],
      exceptions: [
        {
          id: 'annual-closure',
          name: 'Annual closure',
          startDate: '2026-12-25',
          workingHours: [],
          recurrence: { frequency: 'yearly' },
        },
      ],
    },
    {
      id: 'support',
      name: 'Support team',
      timeZone: 'UTC',
      baseCalendarId: 'standard',
      workingDays: [],
      holidays: [],
      hoursPerDay: 8,
      weekdayWorkingHours: {
        1: [
          { start: '10:00', end: '12:00' },
          { start: '13:00', end: '16:00' },
        ],
      },
    },
  ];
  return project({
    name: 'Team calendar example',
    calendars,
    tasks: [
      task('support-review', 'Support review', {
        startDate: '2026-07-13T10:00:00.000Z',
        endDate: '2026-07-14T11:00:00.000Z',
        duration: 7,
        durationUnit: 'hour',
        calendarId: 'support',
        locked: true,
      }),
    ],
  });
}
// #endregion calendar-project

export function withTuesdayHoliday(calendars: readonly CalendarEntity[]) {
  return calendars.map<CalendarEntity>((calendar) =>
    calendar.id === 'standard'
      ? {
          ...calendar,
          holidays: [...new Set([...calendar.holidays, '2026-07-14' as const])],
        }
      : calendar,
  );
}
