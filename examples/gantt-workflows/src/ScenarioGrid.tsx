import { RevoGrid } from '@revolist/react-datagrid';
import {
  GanttPlugin,
  createDefaultTaskTableColumn,
  type GanttPluginConfig,
  type ProjectSnapshot,
} from '@revolist/gantt';
import { useMemo, type ComponentProps, type RefObject } from 'react';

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
  plugins = defaultPlugins,
}: {
  project: ProjectSnapshot;
  config?: Partial<GanttPluginConfig>;
  gridRef?: RefObject<HTMLRevoGridElement | null>;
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
      ref={gridRef}
      style={{ height: 360 }}
      plugins={plugins}
      columns={columns}
      source={rows}
      {...ganttProps}
    />
  );
}
