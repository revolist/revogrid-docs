import { RevoGrid } from '@revolist/react-datagrid';
import {
  GanttPlugin,
  createDefaultTaskTableColumn,
  type GanttPluginConfig,
  type ProjectSnapshot,
} from '@revolist/gantt';
import { useMemo, type ComponentProps } from 'react';

const columns = [
  createDefaultTaskTableColumn('name'),
  createDefaultTaskTableColumn('startDate'),
  createDefaultTaskTableColumn('endDate'),
  createDefaultTaskTableColumn('duration'),
];
const defaultPlugins = [GanttPlugin];

export function ScenarioGrid({
  project,
  config,
  gridRef,
  theme = 'compact',
  plugins = defaultPlugins,
}: {
  project: ProjectSnapshot;
  config?: Partial<GanttPluginConfig>;
  gridRef?: ComponentProps<typeof RevoGrid>['ref'];
  theme?: string;
  plugins?: ComponentProps<typeof RevoGrid>['plugins'];
}) {
  const rows = useMemo(
    () =>
      project.tasks.map((task) => ({
        ...task,
        percentDone: task.progressPercent,
      })),
    [project],
  );
  const gantt = useMemo<GanttPluginConfig>(
    () => ({ ...project, zoomPreset: 'day-week', ...config }),
    [project, config],
  );
  const ganttProps = {
    gantt,
    ganttDependencies: project.dependencies,
    ganttCalendars: project.calendars,
    ganttResources: project.resources,
    ganttAssignments: project.assignments,
    ganttBaselines: project.baselines,
  } satisfies Pick<
    HTMLRevoGridElement,
    | 'gantt'
    | 'ganttDependencies'
    | 'ganttCalendars'
    | 'ganttResources'
    | 'ganttAssignments'
    | 'ganttBaselines'
  >;
  return (
    <RevoGrid
      hideAttribution
      ref={gridRef}
      theme={theme}
      style={{ height: 360 }}
      plugins={plugins}
      columns={columns}
      source={rows}
      {...ganttProps}
    />
  );
}
