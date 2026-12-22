import {
  createDefaultTaskTableColumn,
  GanttPlugin,
  type GanttPluginConfig,
  type ProjectSnapshot,
  type TaskEntity,
} from '@revolist/gantt';

const calendarId = 'weekday';
const projectId = 'site-launch';

function task(
  id: string,
  wbsCode: string,
  name: string,
  startDate: TaskEntity['startDate'],
  endDate: TaskEntity['endDate'],
): TaskEntity {
  return {
    id,
    projectId,
    parentId: null,
    wbsCode,
    name,
    startDate,
    endDate,
    type: 'task',
    duration: 16,
    durationUnit: 'day',
    progressPercent: 0,
    calendarId,
    isCritical: false,
    tags: [],
  };
}

function sample(): ProjectSnapshot {
  return {
    id: projectId,
    name: 'Site launch',
    version: '1',
    currency: 'USD',
    timeZone: 'UTC',
    primaryCalendarId: calendarId,
    updatedAt: '2026-07-13T00:00:00.000Z',
    statusDate: '2026-07-13',
    tasks: [
      task('brief', '1', 'Confirm launch brief', '2026-07-13', '2026-07-14'),
      task('build', '2', 'Build launch page', '2026-07-15', '2026-07-16'),
      task('qa', '3', 'Review and test', '2026-07-17', '2026-07-20'),
    ],
    dependencies: [
      {
        id: 'brief-build',
        predecessorTaskId: 'brief',
        successorTaskId: 'build',
        type: 'finish-to-start',
        lagDays: 0,
      },
      {
        id: 'build-qa',
        predecessorTaskId: 'build',
        successorTaskId: 'qa',
        type: 'finish-to-start',
        lagDays: 0,
      },
    ],
    calendars: [
      {
        id: calendarId,
        name: 'Weekdays',
        timeZone: 'UTC',
        workingDays: [1, 2, 3, 4, 5],
        holidays: [],
        hoursPerDay: 8,
      },
    ],
    resources: [],
    assignments: [],
    baselines: [],
  };
}

export const columns = [
  createDefaultTaskTableColumn('name'),
  createDefaultTaskTableColumn('startDate'),
  createDefaultTaskTableColumn('endDate'),
];
export const plugins = [GanttPlugin];

export function gridData(project: ProjectSnapshot) {
  const gantt: GanttPluginConfig = {
    ...project,
    zoomPreset: 'day-week',
    initialTimelineWidth: (width) => Math.max(width - 215, width * 0.48),
    scheduling: { excludeHolidaysFromDuration: true },
  };
  return {
    gantt,
    ganttDependencies: project.dependencies,
    ganttCalendars: project.calendars,
    ganttResources: project.resources,
    ganttAssignments: project.assignments,
    ganttBaselines: project.baselines,
    source: project.tasks.map((task) => ({
      ...task,
      percentDone: task.progressPercent,
    })),
  };
}

export function projectStorage(framework: string) {
  const key = `revogrid-gantt-starter-${framework}-v1`;
  let current = sample();

  function read() {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) {
        current = sample();
        return { project: current, message: 'Sample project loaded.' };
      }

      const saved = JSON.parse(raw) as ProjectSnapshot;
      if (
        saved.id !== projectId ||
        !Array.isArray(saved.tasks) ||
        !Array.isArray(saved.dependencies) ||
        !Array.isArray(saved.calendars) ||
        !Array.isArray(saved.resources) ||
        !Array.isArray(saved.assignments) ||
        !Array.isArray(saved.baselines)
      ) {
        throw new Error('Invalid project snapshot');
      }
      current = saved;
      return { project: current, message: 'Saved project loaded.' };
    } catch {
      return { project: null, message: 'Could not load the saved project.' };
    }
  }

  return {
    initial() {
      const result = read();
      return { project: result.project ?? current, message: result.message };
    },
    commit(event: Event) {
      const { project } = (
        event as CustomEvent<{ data: { project: ProjectSnapshot } }>
      ).detail.data;
      current = project;
      return 'Unsaved changes.';
    },
    save() {
      try {
        localStorage.setItem(key, JSON.stringify(current));
        return 'Project saved in this browser.';
      } catch {
        return 'Could not save. Your edits are still open. Try saving again.';
      }
    },
    reload: read,
    reset() {
      try {
        localStorage.removeItem(key);
        current = sample();
        return { project: current, message: 'Sample project restored.' };
      } catch {
        return {
          project: null,
          message: 'Could not reset the project. Your edits are still open.',
        };
      }
    },
  };
}

export function watchTheme(update: (theme: string) => void) {
  const html = document.documentElement;
  const preference = matchMedia('(prefers-color-scheme: dark)');
  const apply = () =>
    update(
      html.classList.contains('dark') ||
        (html.dataset.starter === 'true' && preference.matches)
        ? 'darkCompact'
        : 'compact',
    );
  const observer = new MutationObserver(apply);
  observer.observe(html, { attributes: true, attributeFilter: ['class'] });
  preference.addEventListener('change', apply);
  apply();
  return () => {
    observer.disconnect();
    preference.removeEventListener('change', apply);
  };
}
