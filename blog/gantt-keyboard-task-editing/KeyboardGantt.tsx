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

export function KeyboardGantt({ dark = false }: { dark?: boolean }) {
  const project = useMemo<GanttPluginConfig>(
    () => ({
      id: 'release-plan',
      name: 'Release plan',
      version: '1',
      currency: 'USD',
      timeZone: 'UTC',
      primaryCalendarId: 'standard',
      updatedAt: '2026-07-14T00:00:00.000Z',
      zoom: {
        defaultLevelId: 'release-days',
        levels: [
          {
            id: 'release-days',
            tickUnit: 'day',
            tickWidth: 27,
            headerRows: [
              { id: 'month', unit: 'month' },
              {
                id: 'day',
                unit: 'day',
                formatter: (date) => date.slice(8, 10),
              },
            ],
          },
        ],
      },
      timelineRange: { startDate: '2026-07-14', endDate: '2026-07-25' },
      initialTimelineWidth: (width) => width - (width < 560 ? 134 : 246),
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
      { ...createDefaultTaskTableColumn('name'), size: 134 },
      { ...createDefaultTaskTableColumn('startDate'), size: 112 },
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
        style={{ height: 144 }}
        theme={dark ? 'darkCompact' : 'compact'}
        plugins={plugins}
        {...ganttProps}
        source={tasks}
        columns={columns}
      />
    </GridControlsProvider>
  );
}
