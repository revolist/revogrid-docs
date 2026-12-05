import { useMemo } from 'react';
import { RevoGrid } from '@revolist/react-datagrid';
import {
  GanttPlugin,
  createDefaultTaskTableColumn,
  type DependencyEntity,
  type GanttPluginConfig,
  type GanttTaskSourceRow,
} from '@revolist/gantt';
import {
  GridControlsProvider,
  HistoryControls,
} from '@revolist/revogrid-pro/react';
import '@revolist/revogrid-pro/styles.css';
import '@revolist/gantt/styles.css';

type Calendar = NonNullable<GanttPluginConfig['calendars']>[number];
const plugins = [GanttPlugin];

export function KeyboardGantt() {
  const project = useMemo<GanttPluginConfig>(
    () => ({
      id: 'release-plan',
      name: 'Release plan',
      version: '1',
      currency: 'USD',
      timeZone: 'UTC',
      primaryCalendarId: 'standard',
      updatedAt: '2026-07-14T00:00:00.000Z',
      zoomPreset: 'day-week',
      snap: { unit: 'day', workingTime: true },
      scheduling: { excludeHolidaysFromDuration: true },
    }),
    [],
  );
  const calendars = useMemo<Calendar[]>(
    () => [
      {
        id: 'standard',
        name: 'Standard',
        timeZone: 'UTC',
        workingDays: [1, 2, 3, 4, 5],
        holidays: [],
        hoursPerDay: 8,
      },
    ],
    [],
  );
  const tasks = useMemo<GanttTaskSourceRow[]>(
    () => [
      {
        id: 'design',
        name: 'Design',
        startDate: '2026-07-14',
        duration: 3,
        percentDone: 50,
        calendarId: 'standard',
      },
      {
        id: 'build',
        name: 'Build',
        startDate: '2026-07-17',
        duration: 5,
        percentDone: 0,
        calendarId: 'standard',
      },
    ],
    [],
  );
  const dependencies = useMemo<DependencyEntity[]>(
    () => [
      {
        id: 'design-build',
        predecessorTaskId: 'design',
        successorTaskId: 'build',
        type: 'finish-to-start',
        lagDays: 0,
      },
    ],
    [],
  );
  const columns = useMemo(
    () => [
      createDefaultTaskTableColumn('name'),
      createDefaultTaskTableColumn('startDate'),
      createDefaultTaskTableColumn('duration'),
    ],
    [],
  );
  const ganttProps = {
    gantt: project,
    ganttCalendars: calendars,
    ganttDependencies: dependencies,
  } satisfies Pick<
    HTMLRevoGridElement,
    'gantt' | 'ganttCalendars' | 'ganttDependencies'
  >;

  return (
    <GridControlsProvider>
      <HistoryControls />
      <RevoGrid
        style={{ height: 250 }}
        plugins={plugins}
        {...ganttProps}
        source={tasks}
        columns={columns}
      />
    </GridControlsProvider>
  );
}
