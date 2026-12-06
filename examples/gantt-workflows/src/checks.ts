import { createSchedulerEngine } from '@revolist/gantt';
import {
  createCalendarProject,
  createLevelingProject,
  withTuesdayHoliday,
} from './projects';

export function runScheduleChecks(): string[] {
  const engine = createSchedulerEngine();
  const passed: string[] = [];
  function check(condition: boolean, name: string) {
    if (!condition) throw new Error(name);
    passed.push(name);
  }
  const options = {
    excludeHolidaysFromDuration: true,
    resourceLeveling: 'auto' as const,
  };
  const leveled = engine.recalculate(createLevelingProject(), options);
  check(leveled.ok, 'Valid leveling fixture');
  check(
    leveled.tasksById.get('commission')?.startDate.slice(0, 10) ===
      '2026-07-13',
    'High-priority task stays on July 13',
  );
  check(
    leveled.tasksById.get('document')?.startDate.slice(0, 10) === '2026-07-15',
    'Lower-priority task moves to July 15',
  );
  check(
    !leveled.conflicts.some(
      (conflict) => conflict.code === 'resource-overallocation',
    ),
    'No unresolved allocation warning',
  );
  const protectedResult = engine.recalculate(
    createLevelingProject(true),
    options,
  );
  check(
    protectedResult.tasksById.get('document')?.startDate.slice(0, 10) ===
      '2026-07-13',
    'Protected task stays on July 13',
  );
  check(
    protectedResult.tasksById.get('commission')?.startDate.slice(0, 10) ===
      '2026-07-15',
    'Protected task takes precedence over priority',
  );
  const project = createCalendarProject();
  const calendarResult = engine.recalculate(project, options);
  check(
    calendarResult.tasksById.get('support-review')?.endDate ===
      '2026-07-14T11:00:00.000Z',
    'Split shift ends Tuesday at 11:00',
  );
  const closed = engine.recalculate(
    { ...project, calendars: withTuesdayHoliday(project.calendars) },
    options,
  );
  check(
    closed.tasksById.get('support-review')?.endDate ===
      '2026-07-15T11:00:00.000Z',
    'Inherited holiday moves finish to Wednesday at 11:00',
  );
  return passed;
}
