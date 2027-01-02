import {
  ADVANCED_GRID_SHOWCASES,
  type AdvancedGridShowcaseId,
} from '../../commercial/advancedGridShowcases.ts';
import type { DemoId } from '../../commercial/productCatalog';

export type DemoSourceFramework = 'vue' | 'ts' | 'react' | 'angular';
export type DemoSourceFile = {
  path: string;
  label: string;
  lang: string;
  load: () => Promise<string>;
};
export type DemoSourceEntry = {
  label: string;
  command: string;
  documentationUrl: string;
  files: readonly DemoSourceFile[];
};

const sourceFile = (
  path: string,
  load: () => Promise<string>,
): DemoSourceFile => ({
  path,
  label: path.split('/').at(-1) ?? path,
  lang: path.endsWith('.csv')
    ? 'text'
    : path.endsWith('.vue')
      ? 'vue'
      : path.endsWith('.tsx')
        ? 'tsx'
        : path.endsWith('.json')
          ? 'json'
          : path.endsWith('.md')
            ? 'markdown'
            : path.endsWith('.html')
              ? 'html'
              : path.endsWith('.scss') || path.endsWith('.css')
                ? 'css'
                : 'ts',
  load,
});

const planningDataFile = (file: string, load: () => Promise<string>) =>
  sourceFile(`pro-advanced-planning/src/data/${file}`, load);

const planningDataFiles = [
  planningDataFile('index.ts', () =>
    import('../../revogrid-demos/pro-advanced-planning/src/data/index.ts?raw').then(
      (module) => module.default,
    ),
  ),
  planningDataFile('columns.ts', () =>
    import('../../revogrid-demos/pro-advanced-planning/src/data/columns.ts?raw').then(
      (module) => module.default,
    ),
  ),
  planningDataFile('fixtures.ts', () =>
    import('../../revogrid-demos/pro-advanced-planning/src/data/fixtures.ts?raw').then(
      (module) => module.default,
    ),
  ),
  planningDataFile('palette.ts', () =>
    import('../../revogrid-demos/pro-advanced-planning/src/data/palette.ts?raw').then(
      (module) => module.default,
    ),
  ),
  planningDataFile('formatting.ts', () =>
    import('../../revogrid-demos/pro-advanced-planning/src/data/formatting.ts?raw').then(
      (module) => module.default,
    ),
  ),
  planningDataFile('gantt.config.ts', () =>
    import('../../revogrid-demos/pro-advanced-planning/src/data/gantt.config.ts?raw').then(
      (module) => module.default,
    ),
  ),
  planningDataFile('kanban.config.ts', () =>
    import('../../revogrid-demos/pro-advanced-planning/src/data/kanban.config.ts?raw').then(
      (module) => module.default,
    ),
  ),
  planningDataFile('planning.structured.ts', () =>
    import('../../revogrid-demos/pro-advanced-planning/src/data/planning.structured.ts?raw').then(
      (module) => module.default,
    ),
  ),
  planningDataFile('scheduler.config.ts', () =>
    import('../../revogrid-demos/pro-advanced-planning/src/data/scheduler.config.ts?raw').then(
      (module) => module.default,
    ),
  ),
  planningDataFile('fields.ts', () =>
    import('../../revogrid-demos/pro-advanced-planning/src/data/fields.ts?raw').then(
      (module) => module.default,
    ),
  ),
  planningDataFile('filter-state.ts', () =>
    import('../../revogrid-demos/pro-advanced-planning/src/data/filter-state.ts?raw').then(
      (module) => module.default,
    ),
  ),
  planningDataFile('sorting-state.ts', () =>
    import('../../revogrid-demos/pro-advanced-planning/src/data/sorting-state.ts?raw').then(
      (module) => module.default,
    ),
  ),
  planningDataFile('gantt-source.ts', () =>
    import('../../revogrid-demos/pro-advanced-planning/src/data/gantt-source.ts?raw').then(
      (module) => module.default,
    ),
  ),
  planningDataFile('workspace.plugin.ts', () =>
    import('../../revogrid-demos/pro-advanced-planning/src/data/workspace.plugin.ts?raw').then(
      (module) => module.default,
    ),
  ),
  planningDataFile('source.ts', () =>
    import('../../revogrid-demos/pro-advanced-planning/src/data/source.ts?raw').then(
      (module) => module.default,
    ),
  ),
  planningDataFile('store.ts', () =>
    import('../../revogrid-demos/pro-advanced-planning/src/data/store.ts?raw').then(
      (module) => module.default,
    ),
  ),
  planningDataFile('sync.ts', () =>
    import('../../revogrid-demos/pro-advanced-planning/src/data/sync.ts?raw').then(
      (module) => module.default,
    ),
  ),
  planningDataFile('types.ts', () =>
    import('../../revogrid-demos/pro-advanced-planning/src/data/types.ts?raw').then(
      (module) => module.default,
    ),
  ),
  planningDataFile('workspace.ts', () =>
    import('../../revogrid-demos/pro-advanced-planning/src/data/workspace.ts?raw').then(
      (module) => module.default,
    ),
  ),
] as const;

const planningSharedFiles = [
  sourceFile('composables/useRandomData.ts', () =>
    import('../../revogrid-demos/composables/useRandomData.ts?raw').then(
      (module) => module.default,
    ),
  ),
  ...planningDataFiles,
  sourceFile('pro-advanced-planning/src/planning.scss', () =>
    import('../../revogrid-demos/pro-advanced-planning/src/planning.scss?raw').then(
      (module) => module.default,
    ),
  ),
] as const;

const gridAtScaleSupportingFiles = [
  sourceFile('core-free/src/hr-age-indicator.ts', () =>
    import('../../revogrid-demos/core-free/src/hr-age-indicator.ts?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('core-free/src/hr-color-select.ts', () =>
    import('../../revogrid-demos/core-free/src/hr-color-select.ts?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('core-free/src/hr-company-avatar.ts', () =>
    import('../../revogrid-demos/core-free/src/hr-company-avatar.ts?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('core-free/src/hr-performance.ts', () =>
    import('../../revogrid-demos/core-free/src/hr-performance.ts?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('core-free/src/hr-themes.ts', () =>
    import('../../revogrid-demos/core-free/src/hr-themes.ts?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('core-free/src/hr-workspace.ts', () =>
    import('../../revogrid-demos/core-free/src/hr-workspace.ts?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('core-free/src/sys-data/hr.columns.ts', () =>
    import('../../revogrid-demos/core-free/src/sys-data/hr.columns.ts?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('core-free/src/sys-data/hr.data.ts', () =>
    import('../../revogrid-demos/core-free/src/sys-data/hr.data.ts?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('core-free/src/sys-data/hr.data.generator.ts', () =>
    import('../../revogrid-demos/core-free/src/sys-data/hr.data.generator.ts?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('core-free/src/hr.scss', () =>
    import('../../revogrid-demos/core-free/src/hr.scss?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('composables/_demo-layout.scss', () =>
    import('../../revogrid-demos/composables/_demo-layout.scss?raw').then(
      (module) => module.default,
    ),
  ),
] as const;

const gridAtScaleVueFiles = [
  sourceFile('composables/useRandomData.ts', () =>
    import('../../revogrid-demos/composables/useRandomData.ts?raw').then(
      (module) => module.default,
    ),
  ),
] as const;

const gridAtScaleVanillaFiles = [
  sourceFile('core-free/src/hr-loading.ts', () =>
    import('../../revogrid-demos/core-free/src/hr-loading.ts?raw').then(
      (module) => module.default,
    ),
  ),
] as const;

const aiAgentSupportingFiles = [
  sourceFile('pro-ai-agent/src/AiAssistant.shared.ts', () =>
    import('../../revogrid-demos/pro-ai-agent/src/AiAssistant.shared.ts?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('pro-ai-agent/src/AiAssistant.data.ts', () =>
    import('../../revogrid-demos/pro-ai-agent/src/AiAssistant.data.ts?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('pro-ai-agent/src/AiAssistant.actions.ts', () =>
    import('../../revogrid-demos/pro-ai-agent/src/AiAssistant.actions.ts?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('pro-ai-agent/src/ai-assistant.scss', () =>
    import('../../revogrid-demos/pro-ai-agent/src/ai-assistant.scss?raw').then(
      (module) => module.default,
    ),
  ),
] as const;

const projectPortfolioSupportingFiles = [
  sourceFile('core-project-portfolio/src/project-portfolio.shared.ts', () =>
    import('../../revogrid-demos/core-project-portfolio/src/project-portfolio.shared.ts?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('core-project-portfolio/src/project-portfolio.scss', () =>
    import('../../revogrid-demos/core-project-portfolio/src/project-portfolio.scss?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('composables/_demo-layout.scss', () =>
    import('../../revogrid-demos/composables/_demo-layout.scss?raw').then(
      (module) => module.default,
    ),
  ),
] as const;

const treeDataSupportingFiles = [
  sourceFile('composables/useRandomData.ts', () =>
    import('../../revogrid-demos/composables/useRandomData.ts?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('pro-tree-data/src/tree.shared.ts', () =>
    import('../../revogrid-demos/pro-tree-data/src/tree.shared.ts?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('pro-tree-data/src/tree.excel.ts', () =>
    import('../../revogrid-demos/pro-tree-data/src/tree.excel.ts?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('pro-tree-data/src/tree.scss', () =>
    import('../../revogrid-demos/pro-tree-data/src/tree.scss?raw').then(
      (module) => module.default,
    ),
  ),
] as const;

const filteringSupportingFiles = [
  sourceFile('composables/useRandomData.ts', () =>
    import('../../revogrid-demos/composables/useRandomData.ts?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('pro-filtering/src/filtering.shared.ts', () =>
    import('../../revogrid-demos/pro-filtering/src/filtering.shared.ts?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('pro-filtering/src/filtering.columns.ts', () =>
    import('../../revogrid-demos/pro-filtering/src/filtering.columns.ts?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('pro-filtering/src/filtering.config.ts', () =>
    import('../../revogrid-demos/pro-filtering/src/filtering.config.ts?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('pro-filtering/src/filtering.data.ts', () =>
    import('../../revogrid-demos/pro-filtering/src/filtering.data.ts?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('pro-filtering/src/filtering.structured.ts', () =>
    import('../../revogrid-demos/pro-filtering/src/filtering.structured.ts?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('pro-filtering/src/filtering.scss', () =>
    import('../../revogrid-demos/pro-filtering/src/filtering.scss?raw').then(
      (module) => module.default,
    ),
  ),
] as const;

const infinityScrollSupportingFiles = [
  sourceFile('composables/useRandomData.ts', () =>
    import('../../revogrid-demos/composables/useRandomData.ts?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('pro-infinity-scroll/src/infinity-scroll.shared.ts', () =>
    import('../../revogrid-demos/pro-infinity-scroll/src/infinity-scroll.shared.ts?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('pro-infinity-scroll/src/infinity-scroll.export.ts', () =>
    import('../../revogrid-demos/pro-infinity-scroll/src/infinity-scroll.export.ts?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('pro-infinity-scroll/src/infinity-scroll.scss', () =>
    import('../../revogrid-demos/pro-infinity-scroll/src/infinity-scroll.scss?raw').then(
      (module) => module.default,
    ),
  ),
] as const;

const columnCollapseSupportingFiles = [
  sourceFile('composables/useRandomData.ts', () =>
    import('../../revogrid-demos/composables/useRandomData.ts?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('pro-column-collapse/src/column-collapse.shared.ts', () =>
    import('../../revogrid-demos/pro-column-collapse/src/column-collapse.shared.ts?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('pro-column-collapse/src/column-collapse.scss', () =>
    import('../../revogrid-demos/pro-column-collapse/src/column-collapse.scss?raw').then(
      (module) => module.default,
    ),
  ),
] as const;

const contextMenuSupportingFiles = [
  sourceFile('composables/useRandomData.ts', () =>
    import('../../revogrid-demos/composables/useRandomData.ts?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile(
    'pro-data-grid-context-menu/src/data-grid-context-menu.shared.ts',
    () =>
      import('../../revogrid-demos/pro-data-grid-context-menu/src/data-grid-context-menu.shared.ts?raw').then(
        (module) => module.default,
      ),
  ),
  sourceFile(
    'pro-data-grid-context-menu/src/data-grid-context-menu.data.ts',
    () =>
      import('../../revogrid-demos/pro-data-grid-context-menu/src/data-grid-context-menu.data.ts?raw').then(
        (module) => module.default,
      ),
  ),
  sourceFile(
    'pro-data-grid-context-menu/src/data-grid-context-menu.details.ts',
    () =>
      import('../../revogrid-demos/pro-data-grid-context-menu/src/data-grid-context-menu.details.ts?raw').then(
        (module) => module.default,
      ),
  ),
  sourceFile(
    'pro-data-grid-context-menu/src/data-grid-context-menu.formats.ts',
    () =>
      import('../../revogrid-demos/pro-data-grid-context-menu/src/data-grid-context-menu.formats.ts?raw').then(
        (module) => module.default,
      ),
  ),
  sourceFile('pro-data-grid-context-menu/src/data-grid-context-menu.scss', () =>
    import('../../revogrid-demos/pro-data-grid-context-menu/src/data-grid-context-menu.scss?raw').then(
      (module) => module.default,
    ),
  ),
] as const;

const rowMasterSupportingFiles = [
  sourceFile('composables/useRandomData.ts', () =>
    import('../../revogrid-demos/composables/useRandomData.ts?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('pro-row-master/src/row-master.shared.ts', () =>
    import('../../revogrid-demos/pro-row-master/src/row-master.shared.ts?raw').then(
      (module) => module.default,
    ),
  ),
  sourceFile('pro-row-master/src/row-master.scss', () =>
    import('../../revogrid-demos/pro-row-master/src/row-master.scss?raw').then(
      (module) => module.default,
    ),
  ),
] as const;

const projectTrackerSupportingFiles = [
  'pro-project-table/src/project-tracker.scss',
  'pro-project-table/src/project-tracker.shared.ts',
  'pro-project-table/src/project-tracker/options.ts',
  'pro-project-table/src/project-tracker/types.ts',
  'pro-project-table/src/project-tracker/plugins.ts',
  'pro-project-table/src/project-tracker/column-types.ts',
  'pro-project-table/src/project-tracker/filters.ts',
  'pro-project-table/src/project-tracker/renderers.ts',
  'pro-project-table/src/project-tracker/data.ts',
  'pro-project-table/src/project-tracker/summary.ts',
  'pro-project-table/src/project-tracker/utils.ts',
  'pro-project-table/src/project-tracker/columns.ts',
  'pro-project-table/src/project-tracker/editors.ts',
  'pro-project-table/src/project-tracker/grouping.ts',
  'pro-project-table/src/project-tracker/actions.ts',
  'pro-project-table/src/project-tracker/dom.ts',
  'pro-project-table/src/project-tracker/context-menus.ts',
  'pro-project-table/src/project-tracker/toolbar.ts',
] as const;

const auditHistorySupportingFiles = [
  'composables/useRandomData.ts',
  'pro-audit-history/src/audit-history.shared.ts',
] as const;

const excelSupportingFiles = [
  'pro-excel/src/spreadsheet/models.ts',
  'pro-excel/src/spreadsheet/config.ts',
  'pro-excel/src/spreadsheet/workbook.ts',
  'pro-excel/src/spreadsheet/columns.ts',
  'pro-excel/src/spreadsheet/data.ts',
  'pro-excel/src/spreadsheet/dropdown.ts',
  'pro-excel/src/spreadsheet/presentation.ts',
  'pro-excel/src/spreadsheet/status.ts',
  'pro-excel/src/spreadsheet/theme.ts',
  'pro-excel/src/spreadsheet/interactions.ts',
  'pro-excel/src/spreadsheet/interaction-config.ts',
  'pro-excel/src/spreadsheet/interaction-edit-guards.ts',
  'pro-excel/src/spreadsheet/interaction-icons.ts',
  'pro-excel/src/spreadsheet.simulation.ts',
  'pro-excel/src/spreadsheet.presence.ts',
  'pro-excel/src/spreadsheet.feed.ts',
] as const;

const pivotSupportingFiles = [
  'pro-advanced-pivot/demo-host.scss',
  'pro-advanced-pivot/src/shared/theme.ts',
  'pro-advanced-pivot/src/contoso-data.ts',
  'pro-advanced-pivot/src/sales-transactions-v2.ts',
  'pro-advanced-pivot/src/financial-dataset.ts',
  'pro-advanced-pivot/src/financial.actions.ts',
  'pro-advanced-pivot/src/financial-fields-drawer.ts',
  'pro-advanced-pivot/src/pivot.xlsx-export.ts',
  'pro-advanced-pivot/src/financial.heatmap.ts',
  'pro-advanced-pivot/src/financial-pivot-header/financial-pivot-header.ts',
  'pro-advanced-pivot/src/financial-pivot-header/financial-pivot-header.scss',
] as const;

const ganttShowcaseSupportingFiles = [
  'pro-advanced-gantt/src/examples/showcase/gantt-showcase-mount.ts',
  'pro-advanced-gantt/src/examples/showcase/gantt-showcase-state.ts',
  'pro-advanced-gantt/src/examples/showcase/gantt-showcase-config.ts',
  'pro-advanced-gantt/src/examples/showcase/gantt-showcase-appearance.ts',
  'pro-advanced-gantt/src/examples/showcase/gantt-showcase-toolbar.ts',
  'pro-advanced-gantt/src/examples/showcase/gantt-showcase-view-options.ts',
  'pro-advanced-gantt/src/examples/showcase/data/gantt-project-data.ts',
  'pro-advanced-gantt/src/examples/showcase/data/gantt-project-base-data.ts',
  'pro-advanced-gantt/src/examples/showcase/data/gantt-showcase-data.ts',
  'pro-advanced-gantt/src/examples/showcase/data/gantt-showcase-timeline.ts',
  'pro-advanced-gantt/src/examples/showcase/data/gantt-showcase-columns.ts',
  'pro-advanced-gantt/src/examples/showcase/data/gantt-showcase-columns.scss',
  'pro-advanced-gantt/src/examples/showcase/data/gantt-showcase-icons.ts',
  'pro-advanced-gantt/src/theme.ts',
  'pro-advanced-gantt/src/mobile-gantt-panel.ts',
] as const;

const ganttBigDataSupportingFiles = [
  'pro-advanced-gantt/src/examples/big-data/gantt-big-data-data.ts',
  'pro-advanced-gantt/src/theme.ts',
  'pro-advanced-gantt/src/mobile-gantt-panel.ts',
] as const;

const kanbanShowcaseSupportingFiles = [
  'pro-advanced-kanban/src/theme.ts',
  'pro-advanced-kanban/src/examples/showcase/kanban.shared.ts',
] as const;

const kanbanPerformanceSupportingFiles = [
  'pro-advanced-kanban/src/theme.ts',
  'pro-advanced-kanban/src/examples/performance/kanban-board-data.ts',
] as const;

const kanbanServerLoadingSupportingFiles = [
  'pro-advanced-kanban/src/theme.ts',
  'pro-advanced-kanban/src/examples/server-loading/kanban-server-loading.shared.ts',
] as const;

const schedulerSupportingFiles = [
  'pro-advanced-scheduler/src/shared/theme.ts',
  'pro-advanced-scheduler/src/data.ts',
  'pro-advanced-scheduler/src/resource-range.ts',
  'pro-advanced-scheduler/src/time-label.ts',
  'pro-advanced-scheduler/src/components/index.ts',
  'pro-advanced-scheduler/src/components/scheduler-dialog/scheduler-dialog.ts',
  'pro-advanced-scheduler/src/components/scheduler-header/scheduler-header.ts',
  'pro-advanced-scheduler/src/styles.scss',
] as const;

let supportingSourceLoaders: Record<string, () => Promise<string>> | undefined;

const demoSourceFile = (path: string) =>
  sourceFile(path, async () => {
    // Keep raw sources lazy while giving Vite explicit files to include in builds.
    supportingSourceLoaders ??= import.meta.glob<string>(
      [
        '../../revogrid-demos/composables/*.{ts,scss}',
        '../../revogrid-demos/pro-project-table/src/**/*.{ts,scss}',
        '../../revogrid-demos/pro-advanced-grids/src/**/*.{ts,tsx,vue,scss}',
        '../../revogrid-demos/pro-category-forecast/src/**/*.{ts,tsx,vue,scss}',
        '../../revogrid-demos/pro-audit-history/src/**/*.ts',
        '../../revogrid-demos/pro-excel/src/**/*.ts',
        '../../revogrid-demos/pro-excel-workbook/src/*.{ts,tsx,vue,scss}',
        '../../revogrid-demos/pro-excel-workbook/{README.md,package.json}',
        '../../revogrid-demos/pro-advanced-pivot/demo-host.scss',
        '../../revogrid-demos/pro-advanced-pivot/src/**/*.{ts,scss}',
        '../../revogrid-demos/pro-advanced-gantt/src/**/*.{ts,scss}',
        '../../revogrid-demos/pro-advanced-gantt/src/examples/{showcase,big-data,horizontal-big-data}/*.{vue,tsx}',
        '../../revogrid-demos/pro-advanced-gantt/src/use-cases/{erp,resource-planning,professional-services}/*.{html,vue,tsx}',
        '../../revogrid-demos/pro-construction-operations/src/**/*.{ts,tsx,vue,scss,csv}',
        '../../revogrid-demos/pro-advanced-kanban/src/**/*.ts',
        '../../revogrid-demos/pro-advanced-kanban/src/examples/{showcase,performance,server-loading}/*.{vue,tsx,scss}',
        '../../revogrid-demos/pro-advanced-scheduler/src/**/*.{ts,scss}',
        '../../revogrid-demos/pro-advanced-scheduler/src/scheduler.{vue,react.tsx}',
        '!**/node_modules/**',
      ],
      { query: '?raw', import: 'default' },
    );
    const load = supportingSourceLoaders[`../../revogrid-demos/${path}`];
    if (!load) throw new Error(`Demo source is not registered: ${path}`);
    return load();
  });

const supportFiles = (paths: readonly string[]) => {
  const breakpoints = 'pro-advanced-grids/src/styles/_breakpoints.scss';
  const sharedSources = [
    'composables/demo-dropdown.ts',
    'composables/_demo-layout.scss',
    'composables/_demo-theme.scss',
    'composables/_demo-tokens.scss',
  ];
  const usesAdvancedStyles = paths.some(
    (path) =>
      path === 'pro-advanced-grids/src/styles/workbench.scss' ||
      path === 'pro-category-forecast/src/forecast.scss',
  );
  const sources = usesAdvancedStyles
    ? [
        ...paths,
        ...[breakpoints, ...sharedSources].filter(
          (path) => !paths.includes(path),
        ),
      ]
    : paths;
  return sources.map(demoSourceFile);
};

const calendarSupportingFiles = [
  'pro-advanced-scheduler/src/examples/calendar-multiassign/demo.ts',
  'pro-advanced-scheduler/src/examples/calendar-multiassign/calendar-range.ts',
  'pro-advanced-scheduler/src/examples/calendar-multiassign/data.ts',
  'pro-advanced-scheduler/src/examples/calendar-multiassign/avatars.ts',
  'pro-advanced-scheduler/src/examples/calendar-multiassign/styles.scss',
  'pro-advanced-scheduler/src/shared/theme.ts',
] as const;

const calendarSources: Record<DemoSourceFramework, DemoSourceEntry> = {
  vue: {
    label: 'Vue',
    command: 'pnpm --dir revogrid-demos/pro-advanced-scheduler dev:vue',
    documentationUrl: '/jsscheduler',
    files: [
      sourceFile(
        'pro-advanced-scheduler/src/examples/calendar-multiassign/CalendarMultiAssign.vue',
        () =>
          import('../../revogrid-demos/pro-advanced-scheduler/src/examples/calendar-multiassign/CalendarMultiAssign.vue?raw').then(
            (module) => module.default,
          ),
      ),
      ...supportFiles(calendarSupportingFiles),
    ],
  },
  ts: {
    label: 'JavaScript',
    command: 'pnpm --dir revogrid-demos/pro-advanced-scheduler dev:ts',
    documentationUrl: '/jsscheduler',
    files: [
      sourceFile(
        'pro-advanced-scheduler/src/examples/calendar-multiassign/CalendarMultiAssign.ts',
        () =>
          import('../../revogrid-demos/pro-advanced-scheduler/src/examples/calendar-multiassign/CalendarMultiAssign.ts?raw').then(
            (module) => module.default,
          ),
      ),
      ...supportFiles(calendarSupportingFiles),
    ],
  },
  react: {
    label: 'React',
    command: 'pnpm --dir revogrid-demos/pro-advanced-scheduler dev:react',
    documentationUrl: '/jsscheduler',
    files: [
      sourceFile(
        'pro-advanced-scheduler/src/examples/calendar-multiassign/CalendarMultiAssign.tsx',
        () =>
          import('../../revogrid-demos/pro-advanced-scheduler/src/examples/calendar-multiassign/CalendarMultiAssign.tsx?raw').then(
            (module) => module.default,
          ),
      ),
      ...supportFiles(calendarSupportingFiles),
    ],
  },
  angular: {
    label: 'Angular',
    command: 'pnpm --dir revogrid-demos/pro-advanced-scheduler dev:angular',
    documentationUrl: '/jsscheduler',
    files: [
      sourceFile(
        'pro-advanced-scheduler/src/examples/calendar-multiassign/CalendarMultiAssignAngular.ts',
        () =>
          import('../../revogrid-demos/pro-advanced-scheduler/src/examples/calendar-multiassign/CalendarMultiAssignAngular.ts?raw').then(
            (module) => module.default,
          ),
      ),
      ...supportFiles(calendarSupportingFiles),
    ],
  },
};

const basicSchedulerSupportingFiles = [
  'pro-advanced-scheduler/src/examples/scheduler-basic/data.ts',
  'pro-advanced-scheduler/src/examples/scheduler-basic/avatars.ts',
  'pro-advanced-scheduler/src/examples/scheduler-basic/styles.scss',
  'pro-advanced-scheduler/src/shared/theme.ts',
] as const;

const basicSchedulerSources: Record<DemoSourceFramework, DemoSourceEntry> = {
  vue: {
    label: 'Vue',
    command: 'pnpm --dir revogrid-demos/pro-advanced-scheduler dev:vue',
    documentationUrl: '/jsscheduler',
    files: [
      sourceFile(
        'pro-advanced-scheduler/src/examples/scheduler-basic/SchedulerBasic.vue',
        () =>
          import('../../revogrid-demos/pro-advanced-scheduler/src/examples/scheduler-basic/SchedulerBasic.vue?raw').then(
            (module) => module.default,
          ),
      ),
      ...supportFiles(basicSchedulerSupportingFiles),
    ],
  },
  ts: {
    label: 'JavaScript',
    command: 'pnpm --dir revogrid-demos/pro-advanced-scheduler dev:ts',
    documentationUrl: '/jsscheduler',
    files: [
      sourceFile(
        'pro-advanced-scheduler/src/examples/scheduler-basic/SchedulerBasic.ts',
        () =>
          import('../../revogrid-demos/pro-advanced-scheduler/src/examples/scheduler-basic/SchedulerBasic.ts?raw').then(
            (module) => module.default,
          ),
      ),
      ...supportFiles(basicSchedulerSupportingFiles),
    ],
  },
  react: {
    label: 'React',
    command: 'pnpm --dir revogrid-demos/pro-advanced-scheduler dev:react',
    documentationUrl: '/jsscheduler',
    files: [
      sourceFile(
        'pro-advanced-scheduler/src/examples/scheduler-basic/SchedulerBasic.tsx',
        () =>
          import('../../revogrid-demos/pro-advanced-scheduler/src/examples/scheduler-basic/SchedulerBasic.tsx?raw').then(
            (module) => module.default,
          ),
      ),
      ...supportFiles(basicSchedulerSupportingFiles),
    ],
  },
  angular: {
    label: 'Angular',
    command: 'pnpm --dir revogrid-demos/pro-advanced-scheduler dev:angular',
    documentationUrl: '/jsscheduler',
    files: [
      sourceFile(
        'pro-advanced-scheduler/src/examples/scheduler-basic/SchedulerBasicAngular.ts',
        () =>
          import('../../revogrid-demos/pro-advanced-scheduler/src/examples/scheduler-basic/SchedulerBasicAngular.ts?raw').then(
            (module) => module.default,
          ),
      ),
      ...supportFiles(basicSchedulerSupportingFiles),
    ],
  },
};

const advancedGridSources = Object.fromEntries<
  Record<DemoSourceFramework, DemoSourceEntry>
>(
  ADVANCED_GRID_SHOWCASES.map(({ id, directory, source }) => {
    const base = 'pro-advanced-grids/src';
    const javascriptBase =
      id === 'job-schedule' ||
      id === 'patient-cohorts' ||
      id === 'supplier-quality' ||
      id === 'reliability-index' ||
      id === 'campaign-performance' ||
      id === 'product-kpis' ||
      id === 'sales-to-target' ||
      id === 'brand-scorecard' ||
      id === 'scale-up-index' ||
      id === 'service-visits' ||
      id === 'category-forecast' ||
      id === 'project-budget'
        ? `${base}/examples/${directory}/javascript`
        : `${base}/examples/${directory}`;
    const shared = [
      `${javascriptBase}/index.ts`,
      ...(source === 'index.ts' ? [] : [`${javascriptBase}/${source}`]),
      `${base}/shared/workbench-ui.ts`,
      `${base}/shared/workbench-controls.ts`,
      `${base}/shared/workbench-values.ts`,
      `${base}/shared/workbench-columns.ts`,
      `${base}/shared/segmented-bar.ts`,
      `${base}/shared/workbench-layout.ts`,
      `${base}/shared/workbench-header-slots.ts`,
      `${base}/styles/workbench.scss`,
      `${base}/styles/_breakpoints.scss`,
    ];
    if (id === 'project-budget')
      shared.push(
        `${base}/examples/budget/budget-controller.ts`,
        `${base}/examples/budget/budget-dialogs.ts`,
        `${base}/examples/budget/budget-summary.ts`,
        `${base}/examples/budget/budget-bulk.ts`,
        `${base}/examples/budget/budget-config.ts`,
        `${base}/examples/budget/budget-model.ts`,
        `${base}/examples/budget/budget-projection.ts`,
        `${base}/examples/budget/budget-columns.ts`,
        `${base}/examples/budget/budget-components.ts`,
        `${base}/examples/budget/data/budget-activity-fixtures.ts`,
        `${base}/examples/budget/budget-decisions.ts`,
        `${base}/examples/budget/budget-math.ts`,
        `${base}/examples/budget/budget-weekly.ts`,
        `${base}/examples/budget/budget-reference-schedule.ts`,
        `${base}/examples/budget/budget-schedule.ts`,
        `${base}/examples/budget/budget-sort.ts`,
        `${base}/shared/ui-calendar-field.ts`,
      );
    if (id === 'service-visits')
      shared.push(
        `${base}/examples/visits/visit-vendors.ts`,
        `${base}/examples/visits/visit-booking-editor.ts`,
        `${base}/examples/visits/visit-site-details.ts`,
        `${base}/examples/visits/visit-plan-columns.ts`,
        `${base}/examples/visits/visit-site-editor.ts`,
        `${base}/examples/visits/visit-actions.ts`,
        `${base}/examples/visits/visit-activity.ts`,
        `${base}/examples/visits/visit-display.ts`,
        `${base}/examples/visits/visit-config.ts`,
        `${base}/examples/visits/visit-columns.ts`,
        `${base}/examples/visits/visit-projection.ts`,
        `${base}/examples/visits/visit-model.ts`,
        `${base}/examples/visits/visit-paging.ts`,
        `${base}/examples/visits/data/facility-fixtures.ts`,
      );
    if (id === 'category-forecast')
      shared.push(
        'pro-category-forecast/src/javascript/forecast.ts',
        'pro-category-forecast/src/forecast-projection.ts',
        'pro-category-forecast/src/forecast-config.ts',
        'pro-category-forecast/src/forecast-editor.ts',
        'pro-category-forecast/src/forecast-detail.ts',
        'pro-category-forecast/src/forecast-alignment.ts',
        'pro-category-forecast/src/forecast-data.ts',
        'pro-category-forecast/src/forecast-fixtures.ts',
        'pro-category-forecast/src/forecast-columns.ts',
        'pro-category-forecast/src/forecast-new-line-editor.ts',
        'pro-category-forecast/src/forecast-summary.ts',
        'pro-category-forecast/src/forecast-distribution.ts',
        'pro-category-forecast/src/advanced-column-menu.ts',
        'pro-category-forecast/src/forecast.scss',
        'pro-category-forecast/src/forecast-dark.scss',
        'composables/demo-colors.ts',
        'composables/demo-portraits.ts',
        'composables/row-action.ts',
        'composables/demo-shell.scss',
        'composables/demo-icons.scss',
      );
    if (id === 'scale-up-index')
      shared.push(
        `${base}/examples/scale-ups/scale-up-projection.ts`,
        `${base}/examples/scale-ups/scale-up-summary.ts`,
        `${base}/examples/scale-ups/scale-up-columns.ts`,
        `${base}/examples/scale-ups/scale-up-config.ts`,
        `${base}/examples/scale-ups/scale-up-editor.ts`,
        `${base}/examples/scale-ups/scale-up-details.ts`,
        `${base}/examples/scale-ups/scale-up-summary-alignment.ts`,
        `${base}/examples/scale-ups/data/scale-up-data.ts`,
        `${base}/examples/scale-ups/scale-up-financials.ts`,
        `${base}/examples/scale-ups/scale-up-screening.ts`,
        `${base}/examples/scale-ups/scale-up-map.ts`,
        `${base}/examples/scale-ups/data/scale-up-fixtures.ts`,
        `${base}/examples/scale-ups/data/scale-up-raw-fixtures.ts`,
        `${base}/examples/scale-ups/scale-up-metrics.ts`,
      );
    if (id === 'brand-scorecard')
      shared.push(
        `${base}/examples/brands/brand-model.ts`,
        `${base}/examples/brands/brand-projection.ts`,
        `${base}/examples/brands/brand-columns.ts`,
        `${base}/examples/brands/brand-config.ts`,
        `${base}/examples/brands/brand-details.ts`,
        `${base}/examples/brands/brand-editor.ts`,
        `${base}/examples/brands/data/brand-fixtures.ts`,
        `${base}/examples/brands/data/brand-style-fixtures.ts`,
        `${base}/examples/brands/brand-style-model.ts`,
        `${base}/examples/brands/data/brand-month-fixtures.ts`,
        `${base}/examples/brands/brand-month-model.ts`,
        `${base}/examples/brands/brand-growth.ts`,
        `${base}/examples/brands/brand-range.ts`,
        `${base}/examples/brands/brand-spread.ts`,
        `${base}/examples/brands/brand-score.ts`,
      );
    if (id === 'sales-to-target')
      shared.push(
        `${base}/examples/sales-targets/sales-model.ts`,
        `${base}/examples/sales-targets/sales-columns.ts`,
        `${base}/examples/sales-targets/sales-config.ts`,
        `${base}/examples/sales-targets/sales-details.ts`,
        `${base}/examples/sales-targets/sales-legend.ts`,
        `${base}/examples/sales-targets/sales-editor.ts`,
        `${base}/examples/sales-targets/data/sales-reference-fixtures.ts`,
        `${base}/examples/sales-targets/sales-membership.ts`,
        `${base}/examples/sales-targets/sales-periods.ts`,
      );
    if (id === 'product-kpis')
      shared.push(
        `${base}/examples/products/product-model.ts`,
        `${base}/examples/products/product-columns.ts`,
        `${base}/examples/products/product-config.ts`,
        `${base}/examples/products/product-editor.ts`,
        `${base}/examples/products/product-selection.ts`,
        `${base}/examples/products/product-detail.ts`,
        `${base}/examples/products/product-targets.ts`,
        `${base}/examples/products/product-decision-views.ts`,
        `${base}/examples/products/product-calendar.ts`,
        `${base}/examples/products/product-week.ts`,
        `${base}/examples/products/product-renderers.ts`,
        `${base}/examples/products/data/product-fixtures.ts`,
        `${base}/examples/products/data/product-detail-fixtures.ts`,
        `${base}/examples/products/product-guardrails.ts`,
        `${base}/examples/products/product-promotion-model.ts`,
        `${base}/examples/products/product-replenishment.ts`,
        `${base}/examples/products/product-paging.ts`,
      );
    if (id === 'campaign-performance')
      shared.push(
        `${base}/examples/campaigns/campaign-model.ts`,
        `${base}/examples/campaigns/campaign-columns.ts`,
        `${base}/examples/campaigns/campaign-config.ts`,
        `${base}/examples/campaigns/campaign-options.ts`,
        `${base}/examples/campaigns/campaign-presentation.ts`,
        `${base}/examples/campaigns/data/campaign-fixtures.ts`,
        `${base}/examples/campaigns/campaign-detail-model.ts`,
        `${base}/examples/campaigns/campaign-detail-presentation.ts`,
        `${base}/examples/campaigns/campaign-summary.ts`,
        `${base}/examples/campaigns/campaign-sorting.ts`,
        `${base}/examples/campaigns/campaign-trend-chart.ts`,
        `${base}/examples/campaigns/campaign-paging.ts`,
      );
    if (id === 'job-schedule') {
      shared.push(
        `${base}/examples/job-schedule/job-schedule-config.ts`,
        `${base}/examples/job-schedule/job-schedule-icons.ts`,
        `${base}/shared/person-option.ts`,
        `${base}/examples/job-schedule/job-schedule-columns.ts`,
        `${base}/examples/job-schedule/job-schedule-model.ts`,
        `${base}/examples/job-schedule/data/job-schedule-data.ts`,
      );
    }
    if (id === 'patient-cohorts')
      shared.push(
        `${base}/examples/patient-cohorts/cohort-model.ts`,
        `${base}/examples/patient-cohorts/cohort-columns.ts`,
        `${base}/examples/patient-cohorts/cohort-config.ts`,
        `${base}/examples/patient-cohorts/cohort-tooltip.ts`,
        `${base}/examples/patient-cohorts/cohort-sort.ts`,
        `${base}/examples/patient-cohorts/cohort-heat.ts`,
        `${base}/examples/patient-cohorts/cohort-transition.ts`,
      );
    if (id === 'supplier-quality')
      shared.push(
        `${base}/examples/supplier-quality/data/supplier-quality-data.ts`,
        `${base}/examples/supplier-quality/supplier-quality-model.ts`,
        `${base}/examples/supplier-quality/supplier-quality-columns.ts`,
        `${base}/examples/supplier-quality/supplier-quality-config.ts`,
        `${base}/examples/supplier-quality/supplier-quality-detail-charts.ts`,
      );
    if (id === 'reliability-index')
      shared.push(
        `${base}/examples/reliability-index/reliability-model.ts`,
        `${base}/examples/reliability-index/reliability-columns.ts`,
        `${base}/examples/reliability-index/reliability-chart.ts`,
        `${base}/examples/reliability-index/reliability-config.ts`,
      );
    const standaloneFiles = shared;
    const vueFiles =
      id === 'job-schedule'
        ? supportFiles([
            `${base}/examples/job-schedule/vue/JobSchedule.vue`,
            `${base}/examples/job-schedule/vue/JobScheduleDayPopover.vue`,
            `${base}/examples/job-schedule/vue/JobScheduleDetails.vue`,
            `${base}/examples/job-schedule/vue/JobScheduleEditForm.vue`,
            `${base}/examples/job-schedule/vue/JobScheduleMenu.vue`,
            `${base}/examples/job-schedule/vue/JobScheduleSlideForm.vue`,
            `${base}/examples/job-schedule/job-schedule-config.ts`,
            `${base}/examples/job-schedule/job-schedule-columns.ts`,
            `${base}/examples/job-schedule/job-schedule-model.ts`,
            `${base}/examples/job-schedule/data/job-schedule-data.ts`,
            `${base}/examples/job-schedule/job-schedule-icons.ts`,
            `${base}/examples/job-schedule/styles/job-schedule-framework.scss`,
            `${base}/shared/person-option.ts`,
            'pro-category-forecast/src/advanced-column-menu.ts',
            'composables/demo-colors.ts',
            'composables/demo-portraits.ts',
            'composables/useRandomData.ts',
            'composables/clickup-theme.scss',
            'composables/demo-palette.scss',
            'composables/demo-shell.scss',
            'composables/demo-icons.scss',
            `${base}/styles/campaign-rich-options.scss`,
            `${base}/styles/workbench.scss`,
            `${base}/styles/workbench-base.scss`,
            `${base}/styles/workbench-brand-scale.scss`,
            `${base}/styles/workbench-cohorts.scss`,
            `${base}/styles/workbench-scorecard.scss`,
            `${base}/styles/workbench-interactions.scss`,
            `${base}/styles/workbench-responsive.scss`,
            `${base}/styles/workbench-dark.scss`,
          ])
        : id === 'patient-cohorts'
          ? supportFiles([
              `${base}/examples/patient-cohorts/vue/PatientAccess.vue`,
              `${base}/examples/patient-cohorts/cohort-model.ts`,
              `${base}/examples/patient-cohorts/cohort-columns.ts`,
              `${base}/examples/patient-cohorts/cohort-config.ts`,
              `${base}/examples/patient-cohorts/cohort-tooltip.ts`,
              `${base}/examples/patient-cohorts/cohort-sort.ts`,
              `${base}/examples/patient-cohorts/cohort-heat.ts`,
              `${base}/examples/patient-cohorts/cohort-transition.ts`,
              `${base}/examples/patient-cohorts/styles/cohort-framework.scss`,
              `${base}/shared/workbench-values.ts`,
              'pro-category-forecast/src/advanced-column-menu.ts',
              'composables/column-stretch.ts',
              'composables/demo-colors.ts',
              'composables/clickup-theme.scss',
              'composables/demo-palette.scss',
              'composables/demo-shell.scss',
              'composables/demo-icons.scss',
              `${base}/styles/workbench.scss`,
              `${base}/styles/workbench-base.scss`,
              `${base}/styles/workbench-brand-scale.scss`,
              `${base}/styles/workbench-cohorts.scss`,
              `${base}/styles/workbench-scorecard.scss`,
              `${base}/styles/workbench-interactions.scss`,
              `${base}/styles/workbench-responsive.scss`,
              `${base}/styles/workbench-dark.scss`,
            ])
          : id === 'supplier-quality'
            ? supportFiles([
                `${base}/examples/supplier-quality/vue/SupplierQuality.vue`,
                `${base}/examples/supplier-quality/vue/SupplierQualityEditForm.vue`,
                `${base}/examples/supplier-quality/vue/SupplierQualityDetails.vue`,
                `${base}/examples/supplier-quality/data/supplier-quality-data.ts`,
                `${base}/examples/supplier-quality/supplier-quality-model.ts`,
                `${base}/examples/supplier-quality/supplier-quality-columns.ts`,
                `${base}/examples/supplier-quality/supplier-quality-config.ts`,
                `${base}/examples/supplier-quality/supplier-quality-detail-charts.ts`,
                `${base}/examples/job-schedule/styles/job-schedule-framework.scss`,
                `${base}/shared/person-option.ts`,
                'pro-category-forecast/src/advanced-column-menu.ts',
                'composables/row-action.ts',
                'composables/demo-colors.ts',
                'composables/demo-portraits.ts',
                'composables/useRandomData.ts',
                'composables/clickup-theme.scss',
                'composables/demo-palette.scss',
                'composables/demo-shell.scss',
                'composables/demo-icons.scss',
                `${base}/styles/campaign-rich-options.scss`,
                `${base}/styles/workbench.scss`,
                `${base}/styles/workbench-base.scss`,
                `${base}/styles/workbench-brand-scale.scss`,
                `${base}/styles/workbench-cohorts.scss`,
                `${base}/styles/workbench-scorecard.scss`,
                `${base}/styles/workbench-interactions.scss`,
                `${base}/styles/workbench-responsive.scss`,
                `${base}/styles/workbench-dark.scss`,
              ])
            : id === 'reliability-index'
              ? supportFiles([
                  `${base}/examples/reliability-index/vue/ReliabilityIndex.vue`,
                  `${base}/examples/reliability-index/vue/ReliabilityChart.vue`,
                  `${base}/examples/reliability-index/vue/ReliabilityDetails.vue`,
                  `${base}/examples/reliability-index/vue/ReliabilityEditForm.vue`,
                  `${base}/examples/reliability-index/reliability-model.ts`,
                  `${base}/examples/reliability-index/reliability-columns.ts`,
                  `${base}/examples/reliability-index/reliability-chart.ts`,
                  `${base}/examples/reliability-index/reliability-config.ts`,
                  `${base}/examples/job-schedule/styles/job-schedule-framework.scss`,
                  'pro-category-forecast/src/advanced-column-menu.ts',
                  'composables/demo-colors.ts',
                  'composables/demo-portraits.ts',
                  'composables/useRandomData.ts',
                  'composables/clickup-theme.scss',
                  'composables/demo-palette.scss',
                  'composables/demo-shell.scss',
                  'composables/demo-icons.scss',
                  `${base}/styles/workbench.scss`,
                  `${base}/styles/workbench-base.scss`,
                  `${base}/styles/workbench-brand-scale.scss`,
                  `${base}/styles/workbench-cohorts.scss`,
                  `${base}/styles/workbench-scorecard.scss`,
                  `${base}/styles/workbench-interactions.scss`,
                  `${base}/styles/workbench-responsive.scss`,
                  `${base}/styles/workbench-dark.scss`,
                ])
              : id === 'campaign-performance'
                ? supportFiles([
                    `${base}/examples/campaigns/vue/CampaignPerformance.vue`,
                    `${base}/examples/campaigns/vue/CampaignDetails.vue`,
                    `${base}/examples/campaigns/vue/CampaignEditForm.vue`,
                    `${base}/examples/campaigns/campaign-model.ts`,
                    `${base}/examples/campaigns/campaign-columns.ts`,
                    `${base}/examples/campaigns/campaign-config.ts`,
                    `${base}/examples/campaigns/campaign-options.ts`,
                    `${base}/examples/campaigns/campaign-presentation.ts`,
                    `${base}/examples/campaigns/data/campaign-fixtures.ts`,
                    `${base}/examples/campaigns/campaign-detail-model.ts`,
                    `${base}/examples/campaigns/campaign-detail-presentation.ts`,
                    `${base}/examples/campaigns/campaign-summary.ts`,
                    `${base}/examples/campaigns/campaign-sorting.ts`,
                    `${base}/examples/campaigns/campaign-trend-chart.ts`,
                    `${base}/examples/campaigns/campaign-paging.ts`,
                    `${base}/examples/job-schedule/styles/job-schedule-framework.scss`,
                    `${base}/shared/workbench-values.ts`,
                    'pro-category-forecast/src/advanced-column-menu.ts',
                    'composables/row-action.ts',
                    'composables/demo-colors.ts',
                    'composables/demo-portraits.ts',
                    'composables/useRandomData.ts',
                    'composables/clickup-theme.scss',
                    'composables/demo-palette.scss',
                    'composables/demo-shell.scss',
                    'composables/demo-icons.scss',
                    `${base}/styles/campaign-rich-options.scss`,
                    `${base}/styles/workbench.scss`,
                    `${base}/styles/workbench-base.scss`,
                    `${base}/styles/workbench-brand-scale.scss`,
                    `${base}/styles/workbench-cohorts.scss`,
                    `${base}/styles/workbench-scorecard.scss`,
                    `${base}/styles/workbench-interactions.scss`,
                    `${base}/styles/workbench-responsive.scss`,
                    `${base}/styles/workbench-dark.scss`,
                  ])
                : id === 'product-kpis'
                  ? supportFiles([
                      `${base}/examples/products/vue/ProductPerformance.vue`,
                      `${base}/examples/products/vue/ProductDetails.vue`,
                      `${base}/examples/products/vue/ProductEditForm.vue`,
                      `${base}/examples/products/vue/ProductTargets.vue`,
                      `${base}/examples/products/product-model.ts`,
                      `${base}/examples/products/product-columns.ts`,
                      `${base}/examples/products/product-config.ts`,
                      `${base}/examples/products/product-calendar.ts`,
                      `${base}/examples/products/product-week.ts`,
                      `${base}/examples/products/product-renderers.ts`,
                      `${base}/examples/products/product-editor.ts`,
                      `${base}/examples/products/product-selection.ts`,
                      `${base}/examples/products/product-detail.ts`,
                      `${base}/examples/products/product-targets.ts`,
                      `${base}/examples/products/product-decision-views.ts`,
                      `${base}/examples/products/data/product-fixtures.ts`,
                      `${base}/examples/products/data/product-detail-fixtures.ts`,
                      `${base}/examples/products/product-guardrails.ts`,
                      `${base}/examples/products/product-promotion-model.ts`,
                      `${base}/examples/products/product-replenishment.ts`,
                      `${base}/examples/products/product-paging.ts`,
                      `${base}/examples/job-schedule/styles/job-schedule-framework.scss`,
                      `${base}/shared/person-option.ts`,
                      `${base}/shared/workbench-values.ts`,
                      'pro-category-forecast/src/advanced-column-menu.ts',
                      'composables/row-action.ts',
                      'composables/demo-colors.ts',
                      'composables/demo-portraits.ts',
                      'composables/useRandomData.ts',
                      'composables/clickup-theme.scss',
                      'composables/demo-palette.scss',
                      'composables/demo-shell.scss',
                      'composables/demo-icons.scss',
                      `${base}/styles/campaign-rich-options.scss`,
                      `${base}/styles/workbench.scss`,
                      `${base}/styles/workbench-base.scss`,
                      `${base}/styles/workbench-brand-scale.scss`,
                      `${base}/styles/workbench-cohorts.scss`,
                      `${base}/styles/workbench-scorecard.scss`,
                      `${base}/styles/workbench-interactions.scss`,
                      `${base}/styles/workbench-responsive.scss`,
                      `${base}/styles/workbench-dark.scss`,
                    ])
                  : id === 'sales-to-target'
                    ? supportFiles([
                        `${base}/examples/sales-targets/vue/StoreSales.vue`,
                        `${base}/examples/sales-targets/vue/StoreDetails.vue`,
                        `${base}/examples/sales-targets/vue/StoreEditForm.vue`,
                        `${base}/examples/sales-targets/sales-model.ts`,
                        `${base}/examples/sales-targets/sales-columns.ts`,
                        `${base}/examples/sales-targets/sales-config.ts`,
                        `${base}/examples/sales-targets/sales-details.ts`,
                        `${base}/examples/sales-targets/sales-legend.ts`,
                        `${base}/examples/sales-targets/sales-editor.ts`,
                        `${base}/examples/sales-targets/data/sales-reference-fixtures.ts`,
                        `${base}/examples/sales-targets/sales-membership.ts`,
                        `${base}/examples/sales-targets/sales-periods.ts`,
                        `${base}/shared/workbench-columns.ts`,
                        `${base}/shared/segmented-bar.ts`,
                        `${base}/shared/workbench-values.ts`,
                        `${base}/shared/person-option.ts`,
                        'pro-category-forecast/src/advanced-column-menu.ts',
                        'composables/row-action.ts',
                        'composables/demo-colors.ts',
                        'composables/demo-portraits.ts',
                        'composables/useRandomData.ts',
                        'composables/clickup-theme.scss',
                        'composables/demo-palette.scss',
                        'composables/demo-shell.scss',
                        'composables/demo-icons.scss',
                        `${base}/examples/job-schedule/styles/job-schedule-framework.scss`,
                        `${base}/styles/campaign-rich-options.scss`,
                        `${base}/styles/workbench.scss`,
                        `${base}/styles/workbench-base.scss`,
                        `${base}/styles/workbench-brand-scale.scss`,
                        `${base}/styles/workbench-cohorts.scss`,
                        `${base}/styles/workbench-scorecard.scss`,
                        `${base}/styles/workbench-interactions.scss`,
                        `${base}/styles/workbench-responsive.scss`,
                        `${base}/styles/workbench-dark.scss`,
                      ])
                    : id === 'brand-scorecard'
                      ? supportFiles([
                          `${base}/examples/brands/vue/BrandScorecard.vue`,
                          `${base}/examples/brands/vue/BrandDetails.vue`,
                          `${base}/examples/brands/vue/BrandEditForm.vue`,
                          `${base}/examples/brands/brand-model.ts`,
                          `${base}/examples/brands/brand-projection.ts`,
                          `${base}/examples/brands/brand-columns.ts`,
                          `${base}/examples/brands/brand-config.ts`,
                          `${base}/examples/brands/brand-details.ts`,
                          `${base}/examples/brands/brand-editor.ts`,
                          `${base}/examples/brands/data/brand-fixtures.ts`,
                          `${base}/examples/brands/data/brand-style-fixtures.ts`,
                          `${base}/examples/brands/brand-style-model.ts`,
                          `${base}/examples/brands/data/brand-month-fixtures.ts`,
                          `${base}/examples/brands/brand-month-model.ts`,
                          `${base}/examples/brands/brand-growth.ts`,
                          `${base}/examples/brands/brand-range.ts`,
                          `${base}/examples/brands/brand-spread.ts`,
                          `${base}/examples/brands/brand-score.ts`,
                          `${base}/shared/workbench-columns.ts`,
                          `${base}/shared/workbench-values.ts`,
                          `${base}/shared/person-option.ts`,
                          'pro-category-forecast/src/advanced-column-menu.ts',
                          'composables/demo-colors.ts',
                          'composables/demo-portraits.ts',
                          'composables/useRandomData.ts',
                          'composables/clickup-theme.scss',
                          'composables/demo-palette.scss',
                          'composables/demo-shell.scss',
                          'composables/demo-icons.scss',
                          `${base}/examples/job-schedule/styles/job-schedule-framework.scss`,
                          `${base}/styles/campaign-rich-options.scss`,
                          `${base}/styles/workbench.scss`,
                          `${base}/styles/workbench-base.scss`,
                          `${base}/styles/workbench-brand-scale.scss`,
                          `${base}/styles/workbench-cohorts.scss`,
                          `${base}/styles/workbench-scorecard.scss`,
                          `${base}/styles/workbench-interactions.scss`,
                          `${base}/styles/workbench-responsive.scss`,
                          `${base}/styles/workbench-dark.scss`,
                        ])
                      : id === 'scale-up-index'
                        ? supportFiles([
                            `${base}/examples/scale-ups/vue/GrowthExplorer.vue`,
                            `${base}/examples/scale-ups/vue/CompanyDetails.vue`,
                            `${base}/examples/scale-ups/vue/CompanyEditForm.vue`,
                            ...shared.filter(
                              (path) =>
                                path.startsWith(
                                  `${base}/examples/scale-ups/`,
                                ) && !path.includes('/javascript/'),
                            ),
                            `${base}/shared/workbench-columns.ts`,
                            `${base}/shared/workbench-values.ts`,
                            'composables/demo-colors.ts',
                            'composables/useRandomData.ts',
                            'composables/clickup-theme.scss',
                            'composables/demo-palette.scss',
                            `${base}/examples/job-schedule/styles/job-schedule-framework.scss`,
                            `${base}/styles/workbench.scss`,
                            `${base}/styles/workbench-base.scss`,
                            `${base}/styles/workbench-brand-scale.scss`,
                            `${base}/styles/workbench-cohorts.scss`,
                            `${base}/styles/workbench-scorecard.scss`,
                            `${base}/styles/workbench-interactions.scss`,
                            `${base}/styles/workbench-responsive.scss`,
                            `${base}/styles/workbench-dark.scss`,
                          ])
                        : id === 'service-visits'
                          ? supportFiles([
                              `${base}/examples/visits/vue/VisitPlanner.vue`,
                              `${base}/examples/visits/vue/SiteDetails.vue`,
                              `${base}/examples/visits/vue/SiteEditForm.vue`,
                              `${base}/examples/visits/vue/SiteDateField.vue`,
                              `${base}/examples/visits/vue/VisitBookingForm.vue`,
                              `${base}/examples/visits/vue/VisitPopover.vue`,
                              ...shared.filter(
                                (path) =>
                                  path.startsWith(`${base}/examples/visits/`) &&
                                  !path.includes('/javascript/'),
                              ),
                              `${base}/examples/visits/styles/visit-framework.scss`,
                              `${base}/shared/workbench-values.ts`,
                              `${base}/shared/ui-calendar-field.ts`,
                              'pro-category-forecast/src/advanced-column-menu.ts',
                              'composables/row-action.ts',
                              'composables/useRandomData.ts',
                              'composables/clickup-theme.scss',
                              'composables/demo-palette.scss',
                              `${base}/examples/job-schedule/styles/job-schedule-framework.scss`,
                              `${base}/styles/workbench.scss`,
                              `${base}/styles/workbench-base.scss`,
                              `${base}/styles/workbench-brand-scale.scss`,
                              `${base}/styles/workbench-cohorts.scss`,
                              `${base}/styles/workbench-scorecard.scss`,
                              `${base}/styles/workbench-interactions.scss`,
                              `${base}/styles/workbench-responsive.scss`,
                              `${base}/styles/workbench-dark.scss`,
                            ])
                          : id === 'category-forecast'
                            ? supportFiles([
                                'pro-category-forecast/src/vue/Forecast.vue',
                                'pro-category-forecast/src/vue/ForecastLineForm.vue',
                                'pro-category-forecast/src/vue/ForecastLineDetails.vue',
                                ...shared.filter(
                                  (path) =>
                                    path.startsWith(
                                      'pro-category-forecast/src/',
                                    ) && !path.includes('/javascript/'),
                                ),
                                'composables/demo-colors.ts',
                                'composables/demo-palette.scss',
                                'composables/clickup-theme.scss',
                                `${base}/styles/campaign-rich-options.scss`,
                              ])
                            : id === 'project-budget'
                              ? supportFiles([
                                  `${base}/examples/budget/vue/ProjectBudget.vue`,
                                  ...shared.filter(
                                    (path) =>
                                      path.startsWith(
                                        `${base}/examples/budget/`,
                                      ) && !path.includes('/javascript/'),
                                  ),
                                  `${base}/shared/workbench-controls.ts`,
                                  `${base}/shared/workbench-form-host.ts`,
                                  `${base}/shared/workbench-values.ts`,
                                  `${base}/shared/workbench-columns.ts`,
                                  `${base}/shared/segmented-bar.ts`,
                                  `${base}/shared/person-option.ts`,
                                  `${base}/shared/ui-calendar-field.ts`,
                                  'composables/detail-panel.ts',
                                  'composables/demo-colors.ts',
                                  'composables/demo-portraits.ts',
                                  'composables/row-action.ts',
                                  'composables/clickup-theme.scss',
                                  'composables/demo-palette.scss',
                                  `${base}/examples/job-schedule/styles/job-schedule-framework.scss`,
                                  `${base}/styles/workbench.scss`,
                                  `${base}/styles/workbench-base.scss`,
                                  `${base}/styles/workbench-brand-scale.scss`,
                                  `${base}/styles/workbench-cohorts.scss`,
                                  `${base}/styles/workbench-scorecard.scss`,
                                  `${base}/styles/workbench-interactions.scss`,
                                  `${base}/styles/workbench-responsive.scss`,
                                  `${base}/styles/workbench-dark.scss`,
                                ])
                              : [];
    const reactFiles =
      id === 'job-schedule'
        ? supportFiles([
            `${base}/examples/job-schedule/react/JobSchedule.react.tsx`,
            `${base}/examples/job-schedule/react/JobScheduleReactDetails.tsx`,
            `${base}/examples/job-schedule/react/JobScheduleReactEditForm.tsx`,
            `${base}/examples/job-schedule/react/JobScheduleReactPopover.tsx`,
            `${base}/examples/job-schedule/react/JobScheduleReactSlideForm.tsx`,
            `${base}/examples/job-schedule/job-schedule-config.ts`,
            `${base}/examples/job-schedule/job-schedule-columns.ts`,
            `${base}/examples/job-schedule/job-schedule-model.ts`,
            `${base}/examples/job-schedule/data/job-schedule-data.ts`,
            `${base}/examples/job-schedule/job-schedule-icons.ts`,
            `${base}/examples/job-schedule/styles/job-schedule-framework.scss`,
            `${base}/shared/person-option.ts`,
            'pro-category-forecast/src/advanced-column-menu.ts',
            'composables/demo-colors.ts',
            'composables/demo-portraits.ts',
            'composables/useRandomData.ts',
            'composables/clickup-theme.scss',
            'composables/demo-palette.scss',
            'composables/demo-shell.scss',
            'composables/demo-icons.scss',
            `${base}/styles/campaign-rich-options.scss`,
            `${base}/styles/workbench.scss`,
            `${base}/styles/workbench-base.scss`,
            `${base}/styles/workbench-brand-scale.scss`,
            `${base}/styles/workbench-cohorts.scss`,
            `${base}/styles/workbench-scorecard.scss`,
            `${base}/styles/workbench-interactions.scss`,
            `${base}/styles/workbench-responsive.scss`,
            `${base}/styles/workbench-dark.scss`,
          ])
        : id === 'patient-cohorts'
          ? supportFiles([
              `${base}/examples/patient-cohorts/react/PatientAccess.react.tsx`,
              `${base}/examples/patient-cohorts/cohort-model.ts`,
              `${base}/examples/patient-cohorts/cohort-columns.ts`,
              `${base}/examples/patient-cohorts/cohort-config.ts`,
              `${base}/examples/patient-cohorts/cohort-tooltip.ts`,
              `${base}/examples/patient-cohorts/cohort-sort.ts`,
              `${base}/examples/patient-cohorts/cohort-heat.ts`,
              `${base}/examples/patient-cohorts/cohort-transition.ts`,
              `${base}/examples/patient-cohorts/styles/cohort-framework.scss`,
              `${base}/shared/workbench-values.ts`,
              'pro-category-forecast/src/advanced-column-menu.ts',
              'composables/column-stretch.ts',
              'composables/demo-colors.ts',
              'composables/clickup-theme.scss',
              'composables/demo-palette.scss',
              'composables/demo-shell.scss',
              'composables/demo-icons.scss',
              `${base}/styles/workbench.scss`,
              `${base}/styles/workbench-base.scss`,
              `${base}/styles/workbench-brand-scale.scss`,
              `${base}/styles/workbench-cohorts.scss`,
              `${base}/styles/workbench-scorecard.scss`,
              `${base}/styles/workbench-interactions.scss`,
              `${base}/styles/workbench-responsive.scss`,
              `${base}/styles/workbench-dark.scss`,
            ])
          : id === 'supplier-quality'
            ? supportFiles([
                `${base}/examples/supplier-quality/react/SupplierQuality.tsx`,
                `${base}/examples/supplier-quality/react/SupplierQualityEditForm.tsx`,
                `${base}/examples/supplier-quality/react/SupplierQualityDetails.tsx`,
                `${base}/examples/supplier-quality/data/supplier-quality-data.ts`,
                `${base}/examples/supplier-quality/supplier-quality-model.ts`,
                `${base}/examples/supplier-quality/supplier-quality-columns.ts`,
                `${base}/examples/supplier-quality/supplier-quality-config.ts`,
                `${base}/examples/supplier-quality/supplier-quality-detail-charts.ts`,
                `${base}/examples/job-schedule/styles/job-schedule-framework.scss`,
                `${base}/shared/person-option.ts`,
                'pro-category-forecast/src/advanced-column-menu.ts',
                'composables/row-action.ts',
                'composables/demo-colors.ts',
                'composables/demo-portraits.ts',
                'composables/useRandomData.ts',
                'composables/clickup-theme.scss',
                'composables/demo-palette.scss',
                'composables/demo-shell.scss',
                'composables/demo-icons.scss',
                `${base}/styles/campaign-rich-options.scss`,
                `${base}/styles/workbench.scss`,
                `${base}/styles/workbench-base.scss`,
                `${base}/styles/workbench-brand-scale.scss`,
                `${base}/styles/workbench-cohorts.scss`,
                `${base}/styles/workbench-scorecard.scss`,
                `${base}/styles/workbench-interactions.scss`,
                `${base}/styles/workbench-responsive.scss`,
                `${base}/styles/workbench-dark.scss`,
              ])
            : id === 'reliability-index'
              ? supportFiles([
                  `${base}/examples/reliability-index/react/ReliabilityIndex.react.tsx`,
                  `${base}/examples/reliability-index/react/ReliabilityChart.tsx`,
                  `${base}/examples/reliability-index/react/ReliabilityDetails.tsx`,
                  `${base}/examples/reliability-index/react/ReliabilityEditForm.tsx`,
                  `${base}/examples/reliability-index/reliability-model.ts`,
                  `${base}/examples/reliability-index/reliability-columns.ts`,
                  `${base}/examples/reliability-index/reliability-chart.ts`,
                  `${base}/examples/reliability-index/reliability-config.ts`,
                  `${base}/examples/job-schedule/styles/job-schedule-framework.scss`,
                  'pro-category-forecast/src/advanced-column-menu.ts',
                  'composables/demo-colors.ts',
                  'composables/demo-portraits.ts',
                  'composables/useRandomData.ts',
                  'composables/clickup-theme.scss',
                  'composables/demo-palette.scss',
                  'composables/demo-shell.scss',
                  'composables/demo-icons.scss',
                  `${base}/styles/workbench.scss`,
                  `${base}/styles/workbench-base.scss`,
                  `${base}/styles/workbench-brand-scale.scss`,
                  `${base}/styles/workbench-cohorts.scss`,
                  `${base}/styles/workbench-scorecard.scss`,
                  `${base}/styles/workbench-interactions.scss`,
                  `${base}/styles/workbench-responsive.scss`,
                  `${base}/styles/workbench-dark.scss`,
                ])
              : id === 'campaign-performance'
                ? supportFiles([
                    `${base}/examples/campaigns/react/CampaignPerformance.react.tsx`,
                    `${base}/examples/campaigns/react/CampaignDetails.tsx`,
                    `${base}/examples/campaigns/react/CampaignEditForm.tsx`,
                    `${base}/examples/campaigns/campaign-model.ts`,
                    `${base}/examples/campaigns/campaign-columns.ts`,
                    `${base}/examples/campaigns/campaign-config.ts`,
                    `${base}/examples/campaigns/campaign-options.ts`,
                    `${base}/examples/campaigns/campaign-presentation.ts`,
                    `${base}/examples/campaigns/data/campaign-fixtures.ts`,
                    `${base}/examples/campaigns/campaign-detail-model.ts`,
                    `${base}/examples/campaigns/campaign-detail-presentation.ts`,
                    `${base}/examples/campaigns/campaign-summary.ts`,
                    `${base}/examples/campaigns/campaign-sorting.ts`,
                    `${base}/examples/campaigns/campaign-trend-chart.ts`,
                    `${base}/examples/campaigns/campaign-paging.ts`,
                    `${base}/examples/job-schedule/styles/job-schedule-framework.scss`,
                    `${base}/shared/workbench-values.ts`,
                    'pro-category-forecast/src/advanced-column-menu.ts',
                    'composables/row-action.ts',
                    'composables/demo-colors.ts',
                    'composables/demo-portraits.ts',
                    'composables/useRandomData.ts',
                    'composables/clickup-theme.scss',
                    'composables/demo-palette.scss',
                    'composables/demo-shell.scss',
                    'composables/demo-icons.scss',
                    `${base}/styles/campaign-rich-options.scss`,
                    `${base}/styles/workbench.scss`,
                    `${base}/styles/workbench-base.scss`,
                    `${base}/styles/workbench-brand-scale.scss`,
                    `${base}/styles/workbench-cohorts.scss`,
                    `${base}/styles/workbench-scorecard.scss`,
                    `${base}/styles/workbench-interactions.scss`,
                    `${base}/styles/workbench-responsive.scss`,
                    `${base}/styles/workbench-dark.scss`,
                  ])
                : id === 'product-kpis'
                  ? supportFiles([
                      `${base}/examples/products/react/ProductPerformance.react.tsx`,
                      `${base}/examples/products/react/ProductDetails.tsx`,
                      `${base}/examples/products/react/ProductEditForm.tsx`,
                      `${base}/examples/products/react/ProductTargets.tsx`,
                      `${base}/examples/products/product-model.ts`,
                      `${base}/examples/products/product-columns.ts`,
                      `${base}/examples/products/product-config.ts`,
                      `${base}/examples/products/product-calendar.ts`,
                      `${base}/examples/products/product-week.ts`,
                      `${base}/examples/products/product-renderers.ts`,
                      `${base}/examples/products/product-editor.ts`,
                      `${base}/examples/products/product-selection.ts`,
                      `${base}/examples/products/product-detail.ts`,
                      `${base}/examples/products/product-targets.ts`,
                      `${base}/examples/products/product-decision-views.ts`,
                      `${base}/examples/products/data/product-fixtures.ts`,
                      `${base}/examples/products/data/product-detail-fixtures.ts`,
                      `${base}/examples/products/product-guardrails.ts`,
                      `${base}/examples/products/product-promotion-model.ts`,
                      `${base}/examples/products/product-replenishment.ts`,
                      `${base}/examples/products/product-paging.ts`,
                      `${base}/examples/job-schedule/styles/job-schedule-framework.scss`,
                      `${base}/shared/person-option.ts`,
                      `${base}/shared/workbench-values.ts`,
                      'pro-category-forecast/src/advanced-column-menu.ts',
                      'composables/row-action.ts',
                      'composables/demo-colors.ts',
                      'composables/demo-portraits.ts',
                      'composables/useRandomData.ts',
                      'composables/clickup-theme.scss',
                      'composables/demo-palette.scss',
                      'composables/demo-shell.scss',
                      'composables/demo-icons.scss',
                      `${base}/styles/campaign-rich-options.scss`,
                      `${base}/styles/workbench.scss`,
                      `${base}/styles/workbench-base.scss`,
                      `${base}/styles/workbench-brand-scale.scss`,
                      `${base}/styles/workbench-cohorts.scss`,
                      `${base}/styles/workbench-scorecard.scss`,
                      `${base}/styles/workbench-interactions.scss`,
                      `${base}/styles/workbench-responsive.scss`,
                      `${base}/styles/workbench-dark.scss`,
                    ])
                  : id === 'sales-to-target'
                    ? supportFiles([
                        `${base}/examples/sales-targets/react/StoreSales.react.tsx`,
                        `${base}/examples/sales-targets/react/StoreDetails.tsx`,
                        `${base}/examples/sales-targets/react/StoreEditForm.tsx`,
                        `${base}/examples/sales-targets/sales-model.ts`,
                        `${base}/examples/sales-targets/sales-columns.ts`,
                        `${base}/examples/sales-targets/sales-config.ts`,
                        `${base}/examples/sales-targets/sales-details.ts`,
                        `${base}/examples/sales-targets/sales-legend.ts`,
                        `${base}/examples/sales-targets/sales-editor.ts`,
                        `${base}/examples/sales-targets/data/sales-reference-fixtures.ts`,
                        `${base}/examples/sales-targets/sales-membership.ts`,
                        `${base}/examples/sales-targets/sales-periods.ts`,
                        `${base}/shared/workbench-columns.ts`,
                        `${base}/shared/segmented-bar.ts`,
                        `${base}/shared/workbench-values.ts`,
                        `${base}/shared/person-option.ts`,
                        'pro-category-forecast/src/advanced-column-menu.ts',
                        'composables/row-action.ts',
                        'composables/demo-colors.ts',
                        'composables/demo-portraits.ts',
                        'composables/useRandomData.ts',
                        'composables/clickup-theme.scss',
                        'composables/demo-palette.scss',
                        'composables/demo-shell.scss',
                        'composables/demo-icons.scss',
                        `${base}/examples/job-schedule/styles/job-schedule-framework.scss`,
                        `${base}/styles/campaign-rich-options.scss`,
                        `${base}/styles/workbench.scss`,
                        `${base}/styles/workbench-base.scss`,
                        `${base}/styles/workbench-brand-scale.scss`,
                        `${base}/styles/workbench-cohorts.scss`,
                        `${base}/styles/workbench-scorecard.scss`,
                        `${base}/styles/workbench-interactions.scss`,
                        `${base}/styles/workbench-responsive.scss`,
                        `${base}/styles/workbench-dark.scss`,
                      ])
                    : id === 'brand-scorecard'
                      ? supportFiles([
                          `${base}/examples/brands/react/BrandScorecard.react.tsx`,
                          `${base}/examples/brands/react/BrandDetails.tsx`,
                          `${base}/examples/brands/react/BrandEditForm.tsx`,
                          `${base}/examples/brands/brand-model.ts`,
                          `${base}/examples/brands/brand-projection.ts`,
                          `${base}/examples/brands/brand-columns.ts`,
                          `${base}/examples/brands/brand-config.ts`,
                          `${base}/examples/brands/brand-details.ts`,
                          `${base}/examples/brands/brand-editor.ts`,
                          `${base}/examples/brands/data/brand-fixtures.ts`,
                          `${base}/examples/brands/data/brand-style-fixtures.ts`,
                          `${base}/examples/brands/brand-style-model.ts`,
                          `${base}/examples/brands/data/brand-month-fixtures.ts`,
                          `${base}/examples/brands/brand-month-model.ts`,
                          `${base}/examples/brands/brand-growth.ts`,
                          `${base}/examples/brands/brand-range.ts`,
                          `${base}/examples/brands/brand-spread.ts`,
                          `${base}/examples/brands/brand-score.ts`,
                          `${base}/shared/workbench-columns.ts`,
                          `${base}/shared/workbench-values.ts`,
                          `${base}/shared/person-option.ts`,
                          'pro-category-forecast/src/advanced-column-menu.ts',
                          'composables/demo-colors.ts',
                          'composables/demo-portraits.ts',
                          'composables/useRandomData.ts',
                          'composables/clickup-theme.scss',
                          'composables/demo-palette.scss',
                          'composables/demo-shell.scss',
                          'composables/demo-icons.scss',
                          `${base}/examples/job-schedule/styles/job-schedule-framework.scss`,
                          `${base}/styles/campaign-rich-options.scss`,
                          `${base}/styles/workbench.scss`,
                          `${base}/styles/workbench-base.scss`,
                          `${base}/styles/workbench-brand-scale.scss`,
                          `${base}/styles/workbench-cohorts.scss`,
                          `${base}/styles/workbench-scorecard.scss`,
                          `${base}/styles/workbench-interactions.scss`,
                          `${base}/styles/workbench-responsive.scss`,
                          `${base}/styles/workbench-dark.scss`,
                        ])
                      : id === 'scale-up-index'
                        ? supportFiles([
                            `${base}/examples/scale-ups/react/GrowthExplorer.react.tsx`,
                            `${base}/examples/scale-ups/react/CompanyDetails.tsx`,
                            `${base}/examples/scale-ups/react/CompanyEditForm.tsx`,
                            ...shared.filter(
                              (path) =>
                                path.startsWith(
                                  `${base}/examples/scale-ups/`,
                                ) && !path.includes('/javascript/'),
                            ),
                            `${base}/shared/workbench-columns.ts`,
                            `${base}/shared/workbench-values.ts`,
                            'composables/demo-colors.ts',
                            'composables/useRandomData.ts',
                            'composables/clickup-theme.scss',
                            'composables/demo-palette.scss',
                            `${base}/examples/job-schedule/styles/job-schedule-framework.scss`,
                            `${base}/styles/workbench.scss`,
                            `${base}/styles/workbench-base.scss`,
                            `${base}/styles/workbench-brand-scale.scss`,
                            `${base}/styles/workbench-cohorts.scss`,
                            `${base}/styles/workbench-scorecard.scss`,
                            `${base}/styles/workbench-interactions.scss`,
                            `${base}/styles/workbench-responsive.scss`,
                            `${base}/styles/workbench-dark.scss`,
                          ])
                        : id === 'service-visits'
                          ? supportFiles([
                              `${base}/examples/visits/react/VisitPlanner.react.tsx`,
                              `${base}/examples/visits/react/SiteDetails.tsx`,
                              `${base}/examples/visits/react/SiteEditForm.tsx`,
                              `${base}/examples/visits/react/SiteDateField.tsx`,
                              `${base}/examples/visits/react/VisitBookingForm.tsx`,
                              `${base}/examples/visits/react/VisitPopover.tsx`,
                              ...shared.filter(
                                (path) =>
                                  path.startsWith(`${base}/examples/visits/`) &&
                                  !path.includes('/javascript/'),
                              ),
                              `${base}/examples/visits/styles/visit-framework.scss`,
                              `${base}/shared/workbench-values.ts`,
                              `${base}/shared/ui-calendar-field.ts`,
                              'pro-category-forecast/src/advanced-column-menu.ts',
                              'composables/row-action.ts',
                              'composables/useRandomData.ts',
                              'composables/clickup-theme.scss',
                              'composables/demo-palette.scss',
                              `${base}/examples/job-schedule/styles/job-schedule-framework.scss`,
                              `${base}/styles/workbench.scss`,
                              `${base}/styles/workbench-base.scss`,
                              `${base}/styles/workbench-brand-scale.scss`,
                              `${base}/styles/workbench-cohorts.scss`,
                              `${base}/styles/workbench-scorecard.scss`,
                              `${base}/styles/workbench-interactions.scss`,
                              `${base}/styles/workbench-responsive.scss`,
                              `${base}/styles/workbench-dark.scss`,
                            ])
                          : id === 'category-forecast'
                            ? supportFiles([
                                'pro-category-forecast/src/react/Forecast.tsx',
                                'pro-category-forecast/src/react/ForecastLineForm.tsx',
                                'pro-category-forecast/src/react/ForecastLineDetails.tsx',
                                ...shared.filter(
                                  (path) =>
                                    path.startsWith(
                                      'pro-category-forecast/src/',
                                    ) && !path.includes('/javascript/'),
                                ),
                                'composables/demo-colors.ts',
                                'composables/demo-portraits.ts',
                                'composables/demo-palette.scss',
                                'composables/clickup-theme.scss',
                                `${base}/styles/campaign-rich-options.scss`,
                              ])
                            : id === 'project-budget'
                              ? supportFiles([
                                  `${base}/examples/budget/react/ProjectBudget.react.tsx`,
                                  ...shared.filter(
                                    (path) =>
                                      path.startsWith(
                                        `${base}/examples/budget/`,
                                      ) && !path.includes('/javascript/'),
                                  ),
                                  `${base}/shared/workbench-controls.ts`,
                                  `${base}/shared/workbench-form-host.ts`,
                                  `${base}/shared/workbench-values.ts`,
                                  `${base}/shared/workbench-columns.ts`,
                                  `${base}/shared/segmented-bar.ts`,
                                  `${base}/shared/person-option.ts`,
                                  `${base}/shared/ui-calendar-field.ts`,
                                  'composables/detail-panel.ts',
                                  'composables/demo-colors.ts',
                                  'composables/demo-portraits.ts',
                                  'composables/row-action.ts',
                                  'composables/clickup-theme.scss',
                                  'composables/demo-palette.scss',
                                  `${base}/examples/job-schedule/styles/job-schedule-framework.scss`,
                                  `${base}/styles/workbench.scss`,
                                  `${base}/styles/workbench-base.scss`,
                                  `${base}/styles/workbench-brand-scale.scss`,
                                  `${base}/styles/workbench-cohorts.scss`,
                                  `${base}/styles/workbench-scorecard.scss`,
                                  `${base}/styles/workbench-interactions.scss`,
                                  `${base}/styles/workbench-responsive.scss`,
                                  `${base}/styles/workbench-dark.scss`,
                                ])
                              : [];
    const angularFiles =
      id === 'job-schedule'
        ? supportFiles([
            `${base}/examples/job-schedule/angular/job-schedule.angular.ts`,
            `${base}/examples/job-schedule/angular/job-schedule-forms.angular.ts`,
            `${base}/examples/job-schedule/angular/job-schedule-details.angular.ts`,
            `${base}/examples/job-schedule/angular/job-schedule-popovers.angular.ts`,
            `${base}/examples/job-schedule/job-schedule-config.ts`,
            `${base}/examples/job-schedule/job-schedule-columns.ts`,
            `${base}/examples/job-schedule/job-schedule-model.ts`,
            `${base}/examples/job-schedule/data/job-schedule-data.ts`,
            `${base}/examples/job-schedule/job-schedule-icons.ts`,
            `${base}/examples/job-schedule/styles/job-schedule-framework.scss`,
            `${base}/shared/person-option.ts`,
            'pro-category-forecast/src/advanced-column-menu.ts',
            'composables/demo-colors.ts',
            'composables/demo-portraits.ts',
            'composables/useRandomData.ts',
            'composables/clickup-theme.scss',
            'composables/demo-palette.scss',
            'composables/demo-shell.scss',
            'composables/demo-icons.scss',
            `${base}/styles/campaign-rich-options.scss`,
            `${base}/styles/workbench.scss`,
            `${base}/styles/workbench-base.scss`,
            `${base}/styles/workbench-brand-scale.scss`,
            `${base}/styles/workbench-cohorts.scss`,
            `${base}/styles/workbench-scorecard.scss`,
            `${base}/styles/workbench-interactions.scss`,
            `${base}/styles/workbench-responsive.scss`,
            `${base}/styles/workbench-dark.scss`,
          ])
        : id === 'patient-cohorts'
          ? supportFiles([
              `${base}/examples/patient-cohorts/angular/patient-access.angular.ts`,
              `${base}/examples/patient-cohorts/cohort-model.ts`,
              `${base}/examples/patient-cohorts/cohort-columns.ts`,
              `${base}/examples/patient-cohorts/cohort-config.ts`,
              `${base}/examples/patient-cohorts/cohort-tooltip.ts`,
              `${base}/examples/patient-cohorts/cohort-sort.ts`,
              `${base}/examples/patient-cohorts/cohort-heat.ts`,
              `${base}/examples/patient-cohorts/cohort-transition.ts`,
              `${base}/examples/patient-cohorts/styles/cohort-framework.scss`,
              `${base}/shared/workbench-values.ts`,
              'pro-category-forecast/src/advanced-column-menu.ts',
              'composables/column-stretch.ts',
              'composables/demo-colors.ts',
              'composables/clickup-theme.scss',
              'composables/demo-palette.scss',
              'composables/demo-shell.scss',
              'composables/demo-icons.scss',
              `${base}/styles/workbench.scss`,
              `${base}/styles/workbench-base.scss`,
              `${base}/styles/workbench-brand-scale.scss`,
              `${base}/styles/workbench-cohorts.scss`,
              `${base}/styles/workbench-scorecard.scss`,
              `${base}/styles/workbench-interactions.scss`,
              `${base}/styles/workbench-responsive.scss`,
              `${base}/styles/workbench-dark.scss`,
            ])
          : id === 'supplier-quality'
            ? supportFiles([
                `${base}/examples/supplier-quality/angular/supplier-quality.angular.ts`,
                `${base}/examples/supplier-quality/angular/supplier-quality-form.angular.ts`,
                `${base}/examples/supplier-quality/angular/supplier-quality-details.angular.ts`,
                `${base}/examples/supplier-quality/data/supplier-quality-data.ts`,
                `${base}/examples/supplier-quality/supplier-quality-model.ts`,
                `${base}/examples/supplier-quality/supplier-quality-columns.ts`,
                `${base}/examples/supplier-quality/supplier-quality-config.ts`,
                `${base}/examples/supplier-quality/supplier-quality-detail-charts.ts`,
                `${base}/examples/job-schedule/styles/job-schedule-framework.scss`,
                `${base}/shared/person-option.ts`,
                'pro-category-forecast/src/advanced-column-menu.ts',
                'composables/row-action.ts',
                'composables/demo-colors.ts',
                'composables/demo-portraits.ts',
                'composables/useRandomData.ts',
                'composables/clickup-theme.scss',
                'composables/demo-palette.scss',
                'composables/demo-shell.scss',
                'composables/demo-icons.scss',
                `${base}/styles/campaign-rich-options.scss`,
                `${base}/styles/workbench.scss`,
                `${base}/styles/workbench-base.scss`,
                `${base}/styles/workbench-brand-scale.scss`,
                `${base}/styles/workbench-cohorts.scss`,
                `${base}/styles/workbench-scorecard.scss`,
                `${base}/styles/workbench-interactions.scss`,
                `${base}/styles/workbench-responsive.scss`,
                `${base}/styles/workbench-dark.scss`,
              ])
            : id === 'reliability-index'
              ? supportFiles([
                  `${base}/examples/reliability-index/angular/reliability-index.angular.ts`,
                  `${base}/examples/reliability-index/angular/reliability-chart.angular.ts`,
                  `${base}/examples/reliability-index/angular/reliability-details.angular.ts`,
                  `${base}/examples/reliability-index/angular/reliability-form.angular.ts`,
                  `${base}/examples/reliability-index/reliability-model.ts`,
                  `${base}/examples/reliability-index/reliability-columns.ts`,
                  `${base}/examples/reliability-index/reliability-chart.ts`,
                  `${base}/examples/reliability-index/reliability-config.ts`,
                  `${base}/examples/job-schedule/styles/job-schedule-framework.scss`,
                  'pro-category-forecast/src/advanced-column-menu.ts',
                  'composables/demo-colors.ts',
                  'composables/demo-portraits.ts',
                  'composables/useRandomData.ts',
                  'composables/clickup-theme.scss',
                  'composables/demo-palette.scss',
                  'composables/demo-shell.scss',
                  'composables/demo-icons.scss',
                  `${base}/styles/workbench.scss`,
                  `${base}/styles/workbench-base.scss`,
                  `${base}/styles/workbench-brand-scale.scss`,
                  `${base}/styles/workbench-cohorts.scss`,
                  `${base}/styles/workbench-scorecard.scss`,
                  `${base}/styles/workbench-interactions.scss`,
                  `${base}/styles/workbench-responsive.scss`,
                  `${base}/styles/workbench-dark.scss`,
                ])
              : id === 'campaign-performance'
                ? supportFiles([
                    `${base}/examples/campaigns/angular/campaign-performance.angular.ts`,
                    `${base}/examples/campaigns/angular/campaign-details.angular.ts`,
                    `${base}/examples/campaigns/angular/campaign-form.angular.ts`,
                    `${base}/examples/campaigns/campaign-model.ts`,
                    `${base}/examples/campaigns/campaign-columns.ts`,
                    `${base}/examples/campaigns/campaign-config.ts`,
                    `${base}/examples/campaigns/campaign-options.ts`,
                    `${base}/examples/campaigns/campaign-presentation.ts`,
                    `${base}/examples/campaigns/data/campaign-fixtures.ts`,
                    `${base}/examples/campaigns/campaign-detail-model.ts`,
                    `${base}/examples/campaigns/campaign-detail-presentation.ts`,
                    `${base}/examples/campaigns/campaign-summary.ts`,
                    `${base}/examples/campaigns/campaign-sorting.ts`,
                    `${base}/examples/campaigns/campaign-trend-chart.ts`,
                    `${base}/examples/campaigns/campaign-paging.ts`,
                    `${base}/examples/job-schedule/styles/job-schedule-framework.scss`,
                    `${base}/shared/workbench-values.ts`,
                    'pro-category-forecast/src/advanced-column-menu.ts',
                    'composables/row-action.ts',
                    'composables/demo-colors.ts',
                    'composables/demo-portraits.ts',
                    'composables/useRandomData.ts',
                    'composables/clickup-theme.scss',
                    'composables/demo-palette.scss',
                    'composables/demo-shell.scss',
                    'composables/demo-icons.scss',
                    `${base}/styles/campaign-rich-options.scss`,
                    `${base}/styles/workbench.scss`,
                    `${base}/styles/workbench-base.scss`,
                    `${base}/styles/workbench-brand-scale.scss`,
                    `${base}/styles/workbench-cohorts.scss`,
                    `${base}/styles/workbench-scorecard.scss`,
                    `${base}/styles/workbench-interactions.scss`,
                    `${base}/styles/workbench-responsive.scss`,
                    `${base}/styles/workbench-dark.scss`,
                  ])
                : id === 'product-kpis'
                  ? supportFiles([
                      `${base}/examples/products/angular/product-performance.angular.ts`,
                      `${base}/examples/products/angular/product-details.angular.ts`,
                      `${base}/examples/products/angular/product-form.angular.ts`,
                      `${base}/examples/products/angular/product-targets.angular.ts`,
                      `${base}/examples/products/product-model.ts`,
                      `${base}/examples/products/product-columns.ts`,
                      `${base}/examples/products/product-config.ts`,
                      `${base}/examples/products/product-calendar.ts`,
                      `${base}/examples/products/product-week.ts`,
                      `${base}/examples/products/product-renderers.ts`,
                      `${base}/examples/products/product-editor.ts`,
                      `${base}/examples/products/product-selection.ts`,
                      `${base}/examples/products/product-detail.ts`,
                      `${base}/examples/products/product-targets.ts`,
                      `${base}/examples/products/product-decision-views.ts`,
                      `${base}/examples/products/data/product-fixtures.ts`,
                      `${base}/examples/products/data/product-detail-fixtures.ts`,
                      `${base}/examples/products/product-guardrails.ts`,
                      `${base}/examples/products/product-promotion-model.ts`,
                      `${base}/examples/products/product-replenishment.ts`,
                      `${base}/examples/products/product-paging.ts`,
                      `${base}/examples/job-schedule/styles/job-schedule-framework.scss`,
                      `${base}/shared/person-option.ts`,
                      `${base}/shared/workbench-values.ts`,
                      'pro-category-forecast/src/advanced-column-menu.ts',
                      'composables/row-action.ts',
                      'composables/demo-colors.ts',
                      'composables/demo-portraits.ts',
                      'composables/useRandomData.ts',
                      'composables/clickup-theme.scss',
                      'composables/demo-palette.scss',
                      'composables/demo-shell.scss',
                      'composables/demo-icons.scss',
                      `${base}/styles/campaign-rich-options.scss`,
                      `${base}/styles/workbench.scss`,
                      `${base}/styles/workbench-base.scss`,
                      `${base}/styles/workbench-brand-scale.scss`,
                      `${base}/styles/workbench-cohorts.scss`,
                      `${base}/styles/workbench-scorecard.scss`,
                      `${base}/styles/workbench-interactions.scss`,
                      `${base}/styles/workbench-responsive.scss`,
                      `${base}/styles/workbench-dark.scss`,
                    ])
                  : id === 'sales-to-target'
                    ? supportFiles([
                        `${base}/examples/sales-targets/angular/store-sales.angular.ts`,
                        `${base}/examples/sales-targets/angular/store-details.angular.ts`,
                        `${base}/examples/sales-targets/angular/store-form.angular.ts`,
                        `${base}/examples/sales-targets/sales-model.ts`,
                        `${base}/examples/sales-targets/sales-columns.ts`,
                        `${base}/examples/sales-targets/sales-config.ts`,
                        `${base}/examples/sales-targets/sales-details.ts`,
                        `${base}/examples/sales-targets/sales-legend.ts`,
                        `${base}/examples/sales-targets/sales-editor.ts`,
                        `${base}/examples/sales-targets/data/sales-reference-fixtures.ts`,
                        `${base}/examples/sales-targets/sales-membership.ts`,
                        `${base}/examples/sales-targets/sales-periods.ts`,
                        `${base}/shared/workbench-columns.ts`,
                        `${base}/shared/segmented-bar.ts`,
                        `${base}/shared/workbench-values.ts`,
                        `${base}/shared/person-option.ts`,
                        'pro-category-forecast/src/advanced-column-menu.ts',
                        'composables/row-action.ts',
                        'composables/demo-colors.ts',
                        'composables/demo-portraits.ts',
                        'composables/useRandomData.ts',
                        'composables/clickup-theme.scss',
                        'composables/demo-palette.scss',
                        'composables/demo-shell.scss',
                        'composables/demo-icons.scss',
                        `${base}/examples/job-schedule/styles/job-schedule-framework.scss`,
                        `${base}/styles/campaign-rich-options.scss`,
                        `${base}/styles/workbench.scss`,
                        `${base}/styles/workbench-base.scss`,
                        `${base}/styles/workbench-brand-scale.scss`,
                        `${base}/styles/workbench-cohorts.scss`,
                        `${base}/styles/workbench-scorecard.scss`,
                        `${base}/styles/workbench-interactions.scss`,
                        `${base}/styles/workbench-responsive.scss`,
                        `${base}/styles/workbench-dark.scss`,
                      ])
                    : id === 'brand-scorecard'
                      ? supportFiles([
                          `${base}/examples/brands/angular/brand-scorecard.angular.ts`,
                          `${base}/examples/brands/angular/brand-details.angular.ts`,
                          `${base}/examples/brands/angular/brand-form.angular.ts`,
                          `${base}/examples/brands/brand-model.ts`,
                          `${base}/examples/brands/brand-projection.ts`,
                          `${base}/examples/brands/brand-columns.ts`,
                          `${base}/examples/brands/brand-config.ts`,
                          `${base}/examples/brands/brand-details.ts`,
                          `${base}/examples/brands/brand-editor.ts`,
                          `${base}/examples/brands/data/brand-fixtures.ts`,
                          `${base}/examples/brands/data/brand-style-fixtures.ts`,
                          `${base}/examples/brands/brand-style-model.ts`,
                          `${base}/examples/brands/data/brand-month-fixtures.ts`,
                          `${base}/examples/brands/brand-month-model.ts`,
                          `${base}/examples/brands/brand-growth.ts`,
                          `${base}/examples/brands/brand-range.ts`,
                          `${base}/examples/brands/brand-spread.ts`,
                          `${base}/examples/brands/brand-score.ts`,
                          `${base}/shared/workbench-columns.ts`,
                          `${base}/shared/workbench-values.ts`,
                          `${base}/shared/person-option.ts`,
                          'pro-category-forecast/src/advanced-column-menu.ts',
                          'composables/demo-colors.ts',
                          'composables/demo-portraits.ts',
                          'composables/useRandomData.ts',
                          'composables/clickup-theme.scss',
                          'composables/demo-palette.scss',
                          'composables/demo-shell.scss',
                          'composables/demo-icons.scss',
                          `${base}/examples/job-schedule/styles/job-schedule-framework.scss`,
                          `${base}/styles/campaign-rich-options.scss`,
                          `${base}/styles/workbench.scss`,
                          `${base}/styles/workbench-base.scss`,
                          `${base}/styles/workbench-brand-scale.scss`,
                          `${base}/styles/workbench-cohorts.scss`,
                          `${base}/styles/workbench-scorecard.scss`,
                          `${base}/styles/workbench-interactions.scss`,
                          `${base}/styles/workbench-responsive.scss`,
                          `${base}/styles/workbench-dark.scss`,
                        ])
                      : id === 'scale-up-index'
                        ? supportFiles([
                            `${base}/examples/scale-ups/angular/growth-explorer.angular.ts`,
                            `${base}/examples/scale-ups/angular/company-details.angular.ts`,
                            `${base}/examples/scale-ups/angular/company-form.angular.ts`,
                            ...shared.filter(
                              (path) =>
                                path.startsWith(
                                  `${base}/examples/scale-ups/`,
                                ) && !path.includes('/javascript/'),
                            ),
                            `${base}/shared/workbench-columns.ts`,
                            `${base}/shared/workbench-values.ts`,
                            'composables/demo-colors.ts',
                            'composables/useRandomData.ts',
                            'composables/clickup-theme.scss',
                            'composables/demo-palette.scss',
                            `${base}/examples/job-schedule/styles/job-schedule-framework.scss`,
                            `${base}/styles/workbench.scss`,
                            `${base}/styles/workbench-base.scss`,
                            `${base}/styles/workbench-brand-scale.scss`,
                            `${base}/styles/workbench-cohorts.scss`,
                            `${base}/styles/workbench-scorecard.scss`,
                            `${base}/styles/workbench-interactions.scss`,
                            `${base}/styles/workbench-responsive.scss`,
                            `${base}/styles/workbench-dark.scss`,
                          ])
                        : id === 'service-visits'
                          ? supportFiles([
                              `${base}/examples/visits/angular/visit-planner.angular.ts`,
                              `${base}/examples/visits/angular/site-details.angular.ts`,
                              `${base}/examples/visits/angular/site-form.angular.ts`,
                              `${base}/examples/visits/angular/site-date-field.angular.ts`,
                              `${base}/examples/visits/angular/visit-booking-form.angular.ts`,
                              `${base}/examples/visits/angular/visit-popover.angular.ts`,
                              ...shared.filter(
                                (path) =>
                                  path.startsWith(`${base}/examples/visits/`) &&
                                  !path.includes('/javascript/'),
                              ),
                              `${base}/examples/visits/styles/visit-framework.scss`,
                              `${base}/shared/workbench-values.ts`,
                              `${base}/shared/ui-calendar-field.ts`,
                              'pro-category-forecast/src/advanced-column-menu.ts',
                              'composables/row-action.ts',
                              'composables/useRandomData.ts',
                              'composables/clickup-theme.scss',
                              'composables/demo-palette.scss',
                              `${base}/examples/job-schedule/styles/job-schedule-framework.scss`,
                              `${base}/styles/workbench.scss`,
                              `${base}/styles/workbench-base.scss`,
                              `${base}/styles/workbench-brand-scale.scss`,
                              `${base}/styles/workbench-cohorts.scss`,
                              `${base}/styles/workbench-scorecard.scss`,
                              `${base}/styles/workbench-interactions.scss`,
                              `${base}/styles/workbench-responsive.scss`,
                              `${base}/styles/workbench-dark.scss`,
                            ])
                          : id === 'category-forecast'
                            ? supportFiles([
                                'pro-category-forecast/src/angular/forecast.angular.ts',
                                'pro-category-forecast/src/angular/forecast-line-form.angular.ts',
                                'pro-category-forecast/src/angular/forecast-line-details.angular.ts',
                                ...shared.filter(
                                  (path) =>
                                    path.startsWith(
                                      'pro-category-forecast/src/',
                                    ) && !path.includes('/javascript/'),
                                ),
                                `${base}/shared/person-option.ts`,
                                'composables/demo-colors.ts',
                                'composables/demo-portraits.ts',
                                'composables/demo-palette.scss',
                                'composables/clickup-theme.scss',
                                `${base}/styles/campaign-rich-options.scss`,
                              ])
                            : id === 'project-budget'
                              ? supportFiles([
                                  `${base}/examples/budget/angular/project-budget.angular.ts`,
                                  ...shared.filter(
                                    (path) =>
                                      path.startsWith(
                                        `${base}/examples/budget/`,
                                      ) && !path.includes('/javascript/'),
                                  ),
                                  `${base}/shared/workbench-controls.ts`,
                                  `${base}/shared/workbench-form-host.ts`,
                                  `${base}/shared/workbench-values.ts`,
                                  `${base}/shared/workbench-columns.ts`,
                                  `${base}/shared/segmented-bar.ts`,
                                  `${base}/shared/person-option.ts`,
                                  `${base}/shared/ui-calendar-field.ts`,
                                  'composables/detail-panel.ts',
                                  'composables/demo-colors.ts',
                                  'composables/demo-portraits.ts',
                                  'composables/row-action.ts',
                                  'composables/clickup-theme.scss',
                                  'composables/demo-palette.scss',
                                  `${base}/examples/job-schedule/styles/job-schedule-framework.scss`,
                                  `${base}/styles/workbench.scss`,
                                  `${base}/styles/workbench-base.scss`,
                                  `${base}/styles/workbench-brand-scale.scss`,
                                  `${base}/styles/workbench-cohorts.scss`,
                                  `${base}/styles/workbench-scorecard.scss`,
                                  `${base}/styles/workbench-interactions.scss`,
                                  `${base}/styles/workbench-responsive.scss`,
                                  `${base}/styles/workbench-dark.scss`,
                                ])
                              : [];
    return [
      id,
      {
        vue: {
          label: 'Vue',
          command: `pnpm --dir revogrid-demos/pro-advanced-grids dev:vue --open '/previews/${id}/vue/'`,
          documentationUrl: '/pro/',
          files: vueFiles,
        },
        ts: {
          label: 'JavaScript',
          command: `pnpm --dir revogrid-demos/pro-advanced-grids dev:ts --open '/previews/${id}/javascript/'`,
          documentationUrl: '/pro/',
          files: supportFiles(standaloneFiles),
        },
        react: {
          label: 'React',
          command: `pnpm --dir revogrid-demos/pro-advanced-grids dev:react --open '/previews/${id}/react/'`,
          documentationUrl: '/pro/',
          files: reactFiles,
        },
        angular: {
          label: 'Angular',
          command: `pnpm --dir revogrid-demos/pro-advanced-grids dev:angular --open '/previews/${id}/angular/'`,
          documentationUrl: '/pro/',
          files: angularFiles,
        },
      },
    ];
  }),
) as Record<
  AdvancedGridShowcaseId,
  Record<DemoSourceFramework, DemoSourceEntry>
>;

const constructionSourceEntry = (
  framework: DemoSourceFramework,
  label: string,
  ...files: string[]
): DemoSourceEntry => ({
  label,
  command: `pnpm --dir revogrid-demos/pro-construction-operations dev:${framework}`,
  documentationUrl: '/gantt',
  files: [
    ...files,
    'shared/grid.ts',
    'shared/columns.ts',
    'shared/gantt/bindings.ts',
    'shared/data/model.ts',
    'shared/data/projections.ts',
    'shared/data/duration.ts',
    'shared/data/csv.ts',
    'csv/tasks.csv',
    'csv/dependencies.csv',
    'csv/lookahead.csv',
    'csv/resources.csv',
    'assets/styles.scss',
  ].map((file) => demoSourceFile(`pro-construction-operations/src/${file}`)),
});

const productExampleSources = (
  product: 'gantt' | 'kanban' | 'scheduler',
  documentationUrl: string,
  entry: string,
  supportingFiles: readonly string[],
  options?: {
    openPath: string;
    frameworkFiles?: Partial<Record<DemoSourceFramework, readonly string[]>>;
  },
): Record<DemoSourceFramework, DemoSourceEntry> => {
  const directory = `pro-advanced-${product}`;
  const source = `${directory}/src/${entry}`;
  const files = supportFiles(supportingFiles);
  const open = options ? ` --open '${options.openPath}'` : '';
  const frameworkEntry = (
    framework: DemoSourceFramework,
    label: string,
    extension: string,
  ): DemoSourceEntry => ({
    label,
    command: `pnpm --dir revogrid-demos/${directory} dev:${framework}${open}`,
    documentationUrl,
    files: [
      demoSourceFile(`${source}.${extension}`),
      ...files,
      ...supportFiles(options?.frameworkFiles?.[framework] ?? []),
    ],
  });

  return {
    vue: frameworkEntry('vue', 'Vue', 'vue'),
    ts: frameworkEntry('ts', 'JavaScript', 'ts'),
    react: frameworkEntry('react', 'React', 'react.tsx'),
    angular: frameworkEntry('angular', 'Angular', 'angular.ts'),
  };
};

const ganttIndustrySources = (
  industry: string,
  documentationUrl: string,
  files: readonly string[],
  frameworkFiles?: Partial<Record<DemoSourceFramework, readonly string[]>>,
) => {
  const directory = `pro-advanced-gantt/src/use-cases/${industry}`;
  const paths = (names: readonly string[]) =>
    names.map((name) => `${directory}/${name}`);

  return productExampleSources(
    'gantt',
    documentationUrl,
    `use-cases/${industry}/${industry}`,
    [
      ...paths([`${industry}.data.ts`, `${industry}.presentation.scss`, ...files]),
      'pro-advanced-gantt/src/theme.ts',
      'pro-advanced-gantt/src/use-cases/shared/industry-use-case.types.ts',
      'pro-advanced-gantt/src/use-cases/shared/industry-use-case.shared.ts',
    ],
    {
      openPath: `/?use-case=industry-${industry}`,
      frameworkFiles: {
        vue: paths(frameworkFiles?.vue ?? []),
        ts: paths(frameworkFiles?.ts ?? []),
        react: paths(frameworkFiles?.react ?? []),
        angular: paths(frameworkFiles?.angular ?? []),
      },
    },
  );
};

const workbookSource = (
  framework: DemoSourceFramework,
  label: string,
  entry: string,
): DemoSourceEntry => ({
  label,
  command: `pnpm --dir revogrid-demos/pro-excel-workbook dev:${framework}`,
  documentationUrl: '/pro/',
  files: [
    ...[
      entry,
      'demo.ts',
      'grid.ts',
      'model.ts',
      'fixtures.ts',
      'presentation.ts',
      'workbook-file.ts',
      'exceljs-browser.ts',
      'workbook.scss',
      'icons.scss',
    ].map((file) => demoSourceFile(`pro-excel-workbook/src/${file}`)),
    demoSourceFile('pro-excel-workbook/package.json'),
    demoSourceFile('pro-excel-workbook/README.md'),
    demoSourceFile('composables/useRandomData.ts'),
  ],
});

// Full framework examples live in revogrid-demos. The financial reporting
// application instead lives in the docs repository and links its real Vue
// implementation through DemoPageLayout's GitHub action.
type DemoSourceRegistry = {
  [Id in DemoId]: Id extends 'financial-reporting'
    ? null
    : Record<DemoSourceFramework, DemoSourceEntry>;
};

export const DEMO_SOURCE_REGISTRY: DemoSourceRegistry = {
  ...advancedGridSources,
  'financial-reporting': null,
  'excel-workbook': {
    vue: workbookSource('vue', 'Vue', 'workbook.vue'),
    ts: workbookSource('ts', 'TypeScript', 'workbook.ts'),
    react: workbookSource('react', 'React', 'workbook.react.tsx'),
    angular: workbookSource('angular', 'Angular', 'workbook.angular.ts'),
  },
  gantt: productExampleSources('gantt', '/gantt', 'examples/showcase/gantt', [
    'pro-advanced-gantt/src/examples/showcase/gantt.scss',
    ...ganttShowcaseSupportingFiles,
  ]),
  'gantt-erp': ganttIndustrySources('erp', '/gantt/erp-gantt', [
    'erp-cockpit.ts',
    'erp-cockpit-views.ts',
    'erp-conflict-findings.ts',
    'erp-conflict-panel.ts',
    'erp-conflict-panel.scss',
    'erp-conflicts.ts',
    'erp-diagnostics.ts',
    'erp-timeline.ts',
  ]),
  'gantt-resource-planning': ganttIndustrySources(
    'resource-planning',
    '/gantt/resource-planning',
    [
      'resource-planning.capacity.ts',
      'resource-planning.locale.ts',
      'resource-planning.workspace.ts',
    ],
    { angular: ['resource-planning.angular.html'] },
  ),
  'gantt-professional-services': ganttIndustrySources(
    'professional-services',
    '/gantt/professional-services-gantt',
    [
      'professional-services.capacity.ts',
      'professional-services.capacity-grid.ts',
      'professional-services.portraits.ts',
      'professional-services.schedule.ts',
    ],
    {
      vue: ['professional-services.capacity.vue'],
      ts: ['professional-services.capacity.dom.ts'],
      react: ['professional-services.capacity.react.tsx'],
      angular: [
        'professional-services.angular.html',
        'professional-services.capacity.angular.ts',
        'professional-services.capacity.angular.html',
      ],
    },
  ),
  'gantt-big-data': productExampleSources(
    'gantt',
    '/gantt',
    'examples/big-data/gantt-big-data',
    [
      'pro-advanced-gantt/src/examples/big-data/gantt-big-data.scss',
      ...ganttBigDataSupportingFiles,
    ],
  ),
  'gantt-horizontal-big-data': productExampleSources(
    'gantt',
    '/gantt',
    'examples/horizontal-big-data/gantt-horizontal-big-data',
    [
      'pro-advanced-gantt/src/examples/horizontal-big-data/gantt-horizontal-big-data.scss',
      'pro-advanced-gantt/src/examples/horizontal-big-data/gantt-horizontal-big-data-data.ts',
      'pro-advanced-gantt/src/theme.ts',
      'pro-advanced-gantt/src/mobile-gantt-panel.ts',
    ],
  ),
  kanban: productExampleSources(
    'kanban',
    '/kanban/',
    'examples/showcase/kanban',
    [
      'pro-advanced-kanban/src/examples/showcase/kanban.scss',
      ...kanbanShowcaseSupportingFiles,
    ],
  ),
  'kanban-performance': productExampleSources(
    'kanban',
    '/kanban/',
    'examples/performance/kanban-board',
    [
      'pro-advanced-kanban/src/examples/performance/kanban-board.scss',
      ...kanbanPerformanceSupportingFiles,
    ],
  ),
  'kanban-server-loading': productExampleSources(
    'kanban',
    '/kanban/',
    'examples/server-loading/kanban-server-loading',
    [
      'pro-advanced-kanban/src/examples/server-loading/kanban-server-loading.scss',
      ...kanbanServerLoadingSupportingFiles,
    ],
  ),
  'event-scheduler': productExampleSources(
    'scheduler',
    '/jsscheduler',
    'scheduler',
    schedulerSupportingFiles,
  ),
  'construction-operations': {
    vue: constructionSourceEntry('vue', 'Vue', 'App.vue'),
    ts: constructionSourceEntry(
      'ts',
      'JavaScript',
      'vanilla.ts',
      'workspace.ts',
      'shared/filters.ts',
    ),
    react: constructionSourceEntry('react', 'React', 'react.tsx'),
    angular: constructionSourceEntry('angular', 'Angular', 'angular.ts'),
  },
  'scheduler-basic': basicSchedulerSources,
  calendar: calendarSources,
  'studio-launch-planner': {
    vue: {
      label: 'Vue',
      command: 'pnpm dev',
      documentationUrl: '/jsscheduler',
      files: [
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/ProjectTimeline.vue',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/ProjectTimeline.vue?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/demo.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/demo.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/data.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/data.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/assignments.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/assignments.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/calendar.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/calendar.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/cards.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/cards.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/labels.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/labels.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/movement.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/movement.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/team-filter.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/team-filter.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/toolbar.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/toolbar.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/viewport.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/viewport.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/assets.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/assets.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/styles.scss',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/styles.scss?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/cards.scss',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/cards.scss?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/README.md',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/README.md?raw').then(
              (module) => module.default,
            ),
        ),
      ],
    },
    ts: {
      label: 'JavaScript',
      command: 'pnpm dev',
      documentationUrl: '/jsscheduler',
      files: [
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/ProjectTimeline.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/ProjectTimeline.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/demo.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/demo.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/data.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/data.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/assignments.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/assignments.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/calendar.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/calendar.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/cards.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/cards.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/labels.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/labels.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/movement.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/movement.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/team-filter.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/team-filter.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/toolbar.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/toolbar.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/viewport.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/viewport.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/assets.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/assets.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/styles.scss',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/styles.scss?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/cards.scss',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/cards.scss?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/README.md',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/README.md?raw').then(
              (module) => module.default,
            ),
        ),
      ],
    },
    react: {
      label: 'React',
      command: 'pnpm dev',
      documentationUrl: '/jsscheduler',
      files: [
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/ProjectTimeline.tsx',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/ProjectTimeline.tsx?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/demo.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/demo.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/data.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/data.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/assignments.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/assignments.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/calendar.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/calendar.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/cards.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/cards.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/labels.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/labels.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/movement.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/movement.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/team-filter.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/team-filter.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/toolbar.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/toolbar.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/viewport.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/viewport.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/assets.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/assets.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/styles.scss',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/styles.scss?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/cards.scss',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/cards.scss?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/README.md',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/README.md?raw').then(
              (module) => module.default,
            ),
        ),
      ],
    },
    angular: {
      label: 'Angular',
      command: 'pnpm dev',
      documentationUrl: '/jsscheduler',
      files: [
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/ProjectTimelineAngular.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/ProjectTimelineAngular.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/demo.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/demo.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/data.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/data.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/assignments.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/assignments.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/calendar.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/calendar.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/cards.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/cards.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/labels.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/labels.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/movement.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/movement.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/team-filter.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/team-filter.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/toolbar.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/toolbar.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/viewport.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/viewport.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/assets.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/assets.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/styles.scss',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/styles.scss?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/cards.scss',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/cards.scss?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/studio-launch-planner/README.md',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/README.md?raw').then(
              (module) => module.default,
            ),
        ),
      ],
    },
  },
  'property-booking': {
    vue: {
      label: 'Vue',
      command: 'pnpm dev',
      documentationUrl: '/jsscheduler',
      files: [
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/PropertyBooking.vue',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/PropertyBooking.vue?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/demo.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/demo.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/data.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/data.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/editor.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/editor.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/icons.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/icons.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/photos.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/photos.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/styles.scss',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/styles.scss?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/README.md',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/README.md?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile('pro-advanced-scheduler/src/shared/theme.ts', () =>
          import('../../revogrid-demos/pro-advanced-scheduler/src/shared/theme.ts?raw').then(
            (module) => module.default,
          ),
        ),
      ],
    },
    ts: {
      label: 'JavaScript',
      command: 'pnpm dev',
      documentationUrl: '/jsscheduler',
      files: [
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/PropertyBooking.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/PropertyBooking.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/demo.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/demo.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/data.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/data.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/editor.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/editor.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/icons.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/icons.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/photos.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/photos.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/styles.scss',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/styles.scss?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/README.md',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/README.md?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile('pro-advanced-scheduler/src/shared/theme.ts', () =>
          import('../../revogrid-demos/pro-advanced-scheduler/src/shared/theme.ts?raw').then(
            (module) => module.default,
          ),
        ),
      ],
    },
    react: {
      label: 'React',
      command: 'pnpm dev',
      documentationUrl: '/jsscheduler',
      files: [
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/PropertyBooking.tsx',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/PropertyBooking.tsx?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/demo.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/demo.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/data.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/data.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/editor.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/editor.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/icons.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/icons.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/photos.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/photos.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/styles.scss',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/styles.scss?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/README.md',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/README.md?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile('pro-advanced-scheduler/src/shared/theme.ts', () =>
          import('../../revogrid-demos/pro-advanced-scheduler/src/shared/theme.ts?raw').then(
            (module) => module.default,
          ),
        ),
      ],
    },
    angular: {
      label: 'Angular',
      command: 'pnpm dev',
      documentationUrl: '/jsscheduler',
      files: [
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/PropertyBookingAngular.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/PropertyBookingAngular.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/demo.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/demo.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/data.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/data.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/editor.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/editor.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/icons.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/icons.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/photos.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/photos.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/styles.scss',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/styles.scss?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-scheduler/src/examples/property-booking/README.md',
          () =>
            import('../../revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/README.md?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile('pro-advanced-scheduler/src/shared/theme.ts', () =>
          import('../../revogrid-demos/pro-advanced-scheduler/src/shared/theme.ts?raw').then(
            (module) => module.default,
          ),
        ),
      ],
    },
  },
  planning: {
    vue: {
      label: 'Vue',
      command: 'pnpm --dir revogrid-demos/pro-advanced-planning dev:vue',
      documentationUrl: '/gantt',
      files: [
        sourceFile('pro-advanced-planning/src/planning.vue', () =>
          import('../../revogrid-demos/pro-advanced-planning/src/planning.vue?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile(
          'pro-advanced-planning/src/composables/usePlanningWorkspace.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-planning/src/composables/usePlanningWorkspace.ts?raw').then(
              (module) => module.default,
            ),
        ),
        ...planningSharedFiles,
      ],
    },
    ts: {
      label: 'JavaScript',
      command: 'pnpm --dir revogrid-demos/pro-advanced-planning dev:ts',
      documentationUrl: '/gantt',
      files: [
        sourceFile('pro-advanced-planning/src/planning.ts', () =>
          import('../../revogrid-demos/pro-advanced-planning/src/planning.ts?raw').then(
            (module) => module.default,
          ),
        ),
        ...planningSharedFiles,
      ],
    },
    react: {
      label: 'React',
      command: 'pnpm --dir revogrid-demos/pro-advanced-planning dev:react',
      documentationUrl: '/gantt',
      files: [
        sourceFile('pro-advanced-planning/src/planning.react.tsx', () =>
          import('../../revogrid-demos/pro-advanced-planning/src/planning.react.tsx?raw').then(
            (module) => module.default,
          ),
        ),
        ...planningSharedFiles,
      ],
    },
    angular: {
      label: 'Angular',
      command: 'pnpm --dir revogrid-demos/pro-advanced-planning dev:angular',
      documentationUrl: '/gantt',
      files: [
        sourceFile('pro-advanced-planning/src/planning.angular.ts', () =>
          import('../../revogrid-demos/pro-advanced-planning/src/planning.angular.ts?raw').then(
            (module) => module.default,
          ),
        ),
        ...planningSharedFiles,
      ],
    },
  },
  'grid-at-scale': {
    vue: {
      label: 'Vue',
      command: 'pnpm --dir revogrid-demos/core-free dev:vue',
      documentationUrl: '/guide/',
      files: [
        sourceFile('core-free/src/hr.vue', () =>
          import('../../revogrid-demos/core-free/src/hr.vue?raw').then(
            (module) => module.default,
          ),
        ),
        ...gridAtScaleSupportingFiles,
        ...gridAtScaleVueFiles,
      ],
    },
    ts: {
      label: 'JavaScript',
      command: 'pnpm --dir revogrid-demos/core-free dev:ts',
      documentationUrl: '/guide/',
      files: [
        sourceFile('core-free/src/hr.ts', () =>
          import('../../revogrid-demos/core-free/src/hr.ts?raw').then(
            (module) => module.default,
          ),
        ),
        ...gridAtScaleSupportingFiles,
        ...gridAtScaleVanillaFiles,
      ],
    },
    react: {
      label: 'React',
      command: 'pnpm --dir revogrid-demos/core-free dev:react',
      documentationUrl: '/guide/',
      files: [
        sourceFile('core-free/src/hr.react.tsx', () =>
          import('../../revogrid-demos/core-free/src/hr.react.tsx?raw').then(
            (module) => module.default,
          ),
        ),
        ...gridAtScaleSupportingFiles,
      ],
    },
    angular: {
      label: 'Angular',
      command: 'pnpm --dir revogrid-demos/core-free dev:angular',
      documentationUrl: '/guide/',
      files: [
        sourceFile('core-free/src/hr.angular.ts', () =>
          import('../../revogrid-demos/core-free/src/hr.angular.ts?raw').then(
            (module) => module.default,
          ),
        ),
        ...gridAtScaleSupportingFiles,
      ],
    },
  },
  'ai-agent': {
    vue: {
      label: 'Vue',
      command: 'pnpm --dir revogrid-demos/pro-ai-agent dev:vue',
      documentationUrl: '/guide/',
      files: [
        sourceFile('pro-ai-agent/src/AiAssistant.vue', () =>
          import('../../revogrid-demos/pro-ai-agent/src/AiAssistant.vue?raw').then(
            (module) => module.default,
          ),
        ),
        ...aiAgentSupportingFiles,
      ],
    },
    ts: {
      label: 'JavaScript',
      command: 'pnpm --dir revogrid-demos/pro-ai-agent dev:ts',
      documentationUrl: '/guide/',
      files: [
        sourceFile('pro-ai-agent/src/AiAssistant.ts', () =>
          import('../../revogrid-demos/pro-ai-agent/src/AiAssistant.ts?raw').then(
            (module) => module.default,
          ),
        ),
        ...aiAgentSupportingFiles,
      ],
    },
    react: {
      label: 'React',
      command: 'pnpm --dir revogrid-demos/pro-ai-agent dev:react',
      documentationUrl: '/guide/',
      files: [
        sourceFile('pro-ai-agent/src/AiAssistant.react.tsx', () =>
          import('../../revogrid-demos/pro-ai-agent/src/AiAssistant.react.tsx?raw').then(
            (module) => module.default,
          ),
        ),
        ...aiAgentSupportingFiles,
      ],
    },
    angular: {
      label: 'Angular',
      command: 'pnpm --dir revogrid-demos/pro-ai-agent dev:angular',
      documentationUrl: '/guide/',
      files: [
        sourceFile('pro-ai-agent/src/AiAssistantAngular.ts', () =>
          import('../../revogrid-demos/pro-ai-agent/src/AiAssistantAngular.ts?raw').then(
            (module) => module.default,
          ),
        ),
        ...aiAgentSupportingFiles,
      ],
    },
  },
  'project-portfolio': {
    vue: {
      label: 'Vue',
      command: 'pnpm --dir revogrid-demos/core-project-portfolio dev:vue',
      documentationUrl: '/guide/',
      files: [
        sourceFile('core-project-portfolio/src/project-portfolio.vue', () =>
          import('../../revogrid-demos/core-project-portfolio/src/project-portfolio.vue?raw').then(
            (module) => module.default,
          ),
        ),
        ...projectPortfolioSupportingFiles,
      ],
    },
    ts: {
      label: 'JavaScript',
      command: 'pnpm --dir revogrid-demos/core-project-portfolio dev:ts',
      documentationUrl: '/guide/',
      files: [
        sourceFile('core-project-portfolio/src/project-portfolio.ts', () =>
          import('../../revogrid-demos/core-project-portfolio/src/project-portfolio.ts?raw').then(
            (module) => module.default,
          ),
        ),
        ...projectPortfolioSupportingFiles,
      ],
    },
    react: {
      label: 'React',
      command: 'pnpm --dir revogrid-demos/core-project-portfolio dev:react',
      documentationUrl: '/guide/',
      files: [
        sourceFile(
          'core-project-portfolio/src/project-portfolio.react.tsx',
          () =>
            import('../../revogrid-demos/core-project-portfolio/src/project-portfolio.react.tsx?raw').then(
              (module) => module.default,
            ),
        ),
        ...projectPortfolioSupportingFiles,
      ],
    },
    angular: {
      label: 'Angular',
      command: 'pnpm --dir revogrid-demos/core-project-portfolio dev:angular',
      documentationUrl: '/guide/',
      files: [
        sourceFile(
          'core-project-portfolio/src/project-portfolio.angular.ts',
          () =>
            import('../../revogrid-demos/core-project-portfolio/src/project-portfolio.angular.ts?raw').then(
              (module) => module.default,
            ),
        ),
        ...projectPortfolioSupportingFiles,
      ],
    },
  },
  'project-tracker': {
    vue: {
      label: 'Vue',
      command: 'pnpm --dir revogrid-demos/pro-project-table dev:vue',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-project-table/src/project-table.vue', () =>
          import('../../revogrid-demos/pro-project-table/src/project-table.vue?raw').then(
            (module) => module.default,
          ),
        ),
        ...supportFiles(projectTrackerSupportingFiles),
      ],
    },
    ts: {
      label: 'JavaScript',
      command: 'pnpm --dir revogrid-demos/pro-project-table dev:ts',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-project-table/src/project-table.ts', () =>
          import('../../revogrid-demos/pro-project-table/src/project-table.ts?raw').then(
            (module) => module.default,
          ),
        ),
        ...supportFiles(projectTrackerSupportingFiles),
      ],
    },
    react: {
      label: 'React',
      command: 'pnpm --dir revogrid-demos/pro-project-table dev:react',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-project-table/src/project-table.react.tsx', () =>
          import('../../revogrid-demos/pro-project-table/src/project-table.react.tsx?raw').then(
            (module) => module.default,
          ),
        ),
        ...supportFiles(projectTrackerSupportingFiles),
      ],
    },
    angular: {
      label: 'Angular',
      command: 'pnpm --dir revogrid-demos/pro-project-table dev:angular',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-project-table/src/project-table.angular.ts', () =>
          import('../../revogrid-demos/pro-project-table/src/project-table.angular.ts?raw').then(
            (module) => module.default,
          ),
        ),
        ...supportFiles(projectTrackerSupportingFiles),
      ],
    },
  },
  filtering: {
    vue: {
      label: 'Vue',
      command: 'pnpm --dir revogrid-demos/pro-filtering dev:vue',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-filtering/src/filtering.vue', () =>
          import('../../revogrid-demos/pro-filtering/src/filtering.vue?raw').then(
            (module) => module.default,
          ),
        ),
        ...filteringSupportingFiles,
      ],
    },
    ts: {
      label: 'JavaScript',
      command: 'pnpm --dir revogrid-demos/pro-filtering dev:ts',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-filtering/src/filtering.ts', () =>
          import('../../revogrid-demos/pro-filtering/src/filtering.ts?raw').then(
            (module) => module.default,
          ),
        ),
        ...filteringSupportingFiles,
      ],
    },
    react: {
      label: 'React',
      command: 'pnpm --dir revogrid-demos/pro-filtering dev:react',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-filtering/src/filtering.react.tsx', () =>
          import('../../revogrid-demos/pro-filtering/src/filtering.react.tsx?raw').then(
            (module) => module.default,
          ),
        ),
        ...filteringSupportingFiles,
      ],
    },
    angular: {
      label: 'Angular',
      command: 'pnpm --dir revogrid-demos/pro-filtering dev:angular',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-filtering/src/filtering.angular.ts', () =>
          import('../../revogrid-demos/pro-filtering/src/filtering.angular.ts?raw').then(
            (module) => module.default,
          ),
        ),
        ...filteringSupportingFiles,
      ],
    },
  },
  'tree-data': {
    vue: {
      label: 'Vue',
      command: 'pnpm --dir revogrid-demos/pro-tree-data dev:vue',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-tree-data/src/tree.vue', () =>
          import('../../revogrid-demos/pro-tree-data/src/tree.vue?raw').then(
            (module) => module.default,
          ),
        ),
        ...treeDataSupportingFiles,
      ],
    },
    ts: {
      label: 'JavaScript',
      command: 'pnpm --dir revogrid-demos/pro-tree-data dev:ts',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-tree-data/src/tree.ts', () =>
          import('../../revogrid-demos/pro-tree-data/src/tree.ts?raw').then(
            (module) => module.default,
          ),
        ),
        ...treeDataSupportingFiles,
      ],
    },
    react: {
      label: 'React',
      command: 'pnpm --dir revogrid-demos/pro-tree-data dev:react',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-tree-data/src/tree.react.tsx', () =>
          import('../../revogrid-demos/pro-tree-data/src/tree.react.tsx?raw').then(
            (module) => module.default,
          ),
        ),
        ...treeDataSupportingFiles,
      ],
    },
    angular: {
      label: 'Angular',
      command: 'pnpm --dir revogrid-demos/pro-tree-data dev:angular',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-tree-data/src/tree.angular.ts', () =>
          import('../../revogrid-demos/pro-tree-data/src/tree.angular.ts?raw').then(
            (module) => module.default,
          ),
        ),
        ...treeDataSupportingFiles,
      ],
    },
  },
  'infinity-scroll': {
    vue: {
      label: 'Vue',
      command: 'pnpm --dir revogrid-demos/pro-infinity-scroll dev:vue',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-infinity-scroll/src/infinity-scroll.vue', () =>
          import('../../revogrid-demos/pro-infinity-scroll/src/infinity-scroll.vue?raw').then(
            (module) => module.default,
          ),
        ),
        ...infinityScrollSupportingFiles,
      ],
    },
    ts: {
      label: 'JavaScript',
      command: 'pnpm --dir revogrid-demos/pro-infinity-scroll dev:ts',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-infinity-scroll/src/infinity-scroll.ts', () =>
          import('../../revogrid-demos/pro-infinity-scroll/src/infinity-scroll.ts?raw').then(
            (module) => module.default,
          ),
        ),
        ...infinityScrollSupportingFiles,
      ],
    },
    react: {
      label: 'React',
      command: 'pnpm --dir revogrid-demos/pro-infinity-scroll dev:react',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-infinity-scroll/src/infinity-scroll.react.tsx', () =>
          import('../../revogrid-demos/pro-infinity-scroll/src/infinity-scroll.react.tsx?raw').then(
            (module) => module.default,
          ),
        ),
        ...infinityScrollSupportingFiles,
      ],
    },
    angular: {
      label: 'Angular',
      command: 'pnpm --dir revogrid-demos/pro-infinity-scroll dev:angular',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-infinity-scroll/src/infinity-scroll.angular.ts', () =>
          import('../../revogrid-demos/pro-infinity-scroll/src/infinity-scroll.angular.ts?raw').then(
            (module) => module.default,
          ),
        ),
        ...infinityScrollSupportingFiles,
      ],
    },
  },
  'column-collapse': {
    vue: {
      label: 'Vue',
      command: 'pnpm --dir revogrid-demos/pro-column-collapse dev:vue',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-column-collapse/src/column-collapse.vue', () =>
          import('../../revogrid-demos/pro-column-collapse/src/column-collapse.vue?raw').then(
            (module) => module.default,
          ),
        ),
        ...columnCollapseSupportingFiles,
      ],
    },
    ts: {
      label: 'JavaScript',
      command: 'pnpm --dir revogrid-demos/pro-column-collapse dev:ts',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-column-collapse/src/column-collapse.ts', () =>
          import('../../revogrid-demos/pro-column-collapse/src/column-collapse.ts?raw').then(
            (module) => module.default,
          ),
        ),
        ...columnCollapseSupportingFiles,
      ],
    },
    react: {
      label: 'React',
      command: 'pnpm --dir revogrid-demos/pro-column-collapse dev:react',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-column-collapse/src/column-collapse.react.tsx', () =>
          import('../../revogrid-demos/pro-column-collapse/src/column-collapse.react.tsx?raw').then(
            (module) => module.default,
          ),
        ),
        ...columnCollapseSupportingFiles,
      ],
    },
    angular: {
      label: 'Angular',
      command: 'pnpm --dir revogrid-demos/pro-column-collapse dev:angular',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-column-collapse/src/column-collapse.angular.ts', () =>
          import('../../revogrid-demos/pro-column-collapse/src/column-collapse.angular.ts?raw').then(
            (module) => module.default,
          ),
        ),
        ...columnCollapseSupportingFiles,
      ],
    },
  },
  'context-menu': {
    vue: {
      label: 'Vue',
      command: 'pnpm --dir revogrid-demos/pro-data-grid-context-menu dev:vue',
      documentationUrl: '/pro/',
      files: [
        sourceFile(
          'pro-data-grid-context-menu/src/data-grid-context-menu.vue',
          () =>
            import('../../revogrid-demos/pro-data-grid-context-menu/src/data-grid-context-menu.vue?raw').then(
              (module) => module.default,
            ),
        ),
        ...contextMenuSupportingFiles,
      ],
    },
    ts: {
      label: 'JavaScript',
      command: 'pnpm --dir revogrid-demos/pro-data-grid-context-menu dev:ts',
      documentationUrl: '/pro/',
      files: [
        sourceFile(
          'pro-data-grid-context-menu/src/data-grid-context-menu.ts',
          () =>
            import('../../revogrid-demos/pro-data-grid-context-menu/src/data-grid-context-menu.ts?raw').then(
              (module) => module.default,
            ),
        ),
        ...contextMenuSupportingFiles,
      ],
    },
    react: {
      label: 'React',
      command: 'pnpm --dir revogrid-demos/pro-data-grid-context-menu dev:react',
      documentationUrl: '/pro/',
      files: [
        sourceFile(
          'pro-data-grid-context-menu/src/data-grid-context-menu.react.tsx',
          () =>
            import('../../revogrid-demos/pro-data-grid-context-menu/src/data-grid-context-menu.react.tsx?raw').then(
              (module) => module.default,
            ),
        ),
        ...contextMenuSupportingFiles,
      ],
    },
    angular: {
      label: 'Angular',
      command:
        'pnpm --dir revogrid-demos/pro-data-grid-context-menu dev:angular',
      documentationUrl: '/pro/',
      files: [
        sourceFile(
          'pro-data-grid-context-menu/src/data-grid-context-menu.angular.ts',
          () =>
            import('../../revogrid-demos/pro-data-grid-context-menu/src/data-grid-context-menu.angular.ts?raw').then(
              (module) => module.default,
            ),
        ),
        ...contextMenuSupportingFiles,
      ],
    },
  },
  'row-master': {
    vue: {
      label: 'Vue',
      command: 'pnpm --dir revogrid-demos/pro-row-master dev:vue',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-row-master/src/row-master.vue', () =>
          import('../../revogrid-demos/pro-row-master/src/row-master.vue?raw').then(
            (module) => module.default,
          ),
        ),
        ...rowMasterSupportingFiles,
      ],
    },
    ts: {
      label: 'JavaScript',
      command: 'pnpm --dir revogrid-demos/pro-row-master dev:ts',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-row-master/src/row-master.ts', () =>
          import('../../revogrid-demos/pro-row-master/src/row-master.ts?raw').then(
            (module) => module.default,
          ),
        ),
        ...rowMasterSupportingFiles,
      ],
    },
    react: {
      label: 'React',
      command: 'pnpm --dir revogrid-demos/pro-row-master dev:react',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-row-master/src/row-master.react.tsx', () =>
          import('../../revogrid-demos/pro-row-master/src/row-master.react.tsx?raw').then(
            (module) => module.default,
          ),
        ),
        ...rowMasterSupportingFiles,
      ],
    },
    angular: {
      label: 'Angular',
      command: 'pnpm --dir revogrid-demos/pro-row-master dev:angular',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-row-master/src/row-master.angular.ts', () =>
          import('../../revogrid-demos/pro-row-master/src/row-master.angular.ts?raw').then(
            (module) => module.default,
          ),
        ),
        ...rowMasterSupportingFiles,
      ],
    },
  },
  'audit-history': {
    vue: {
      label: 'Vue',
      command: 'pnpm --dir revogrid-demos/pro-audit-history dev:vue',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-audit-history/src/audit-history.vue', () =>
          import('../../revogrid-demos/pro-audit-history/src/audit-history.vue?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-audit-history/src/audit-history.scss', () =>
          import('../../revogrid-demos/pro-audit-history/src/audit-history.scss?raw').then(
            (module) => module.default,
          ),
        ),
        ...supportFiles(auditHistorySupportingFiles),
      ],
    },
    ts: {
      label: 'JavaScript',
      command: 'pnpm --dir revogrid-demos/pro-audit-history dev:ts',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-audit-history/src/audit-history.ts', () =>
          import('../../revogrid-demos/pro-audit-history/src/audit-history.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-audit-history/src/audit-history.scss', () =>
          import('../../revogrid-demos/pro-audit-history/src/audit-history.scss?raw').then(
            (module) => module.default,
          ),
        ),
        ...supportFiles(auditHistorySupportingFiles),
      ],
    },
    react: {
      label: 'React',
      command: 'pnpm --dir revogrid-demos/pro-audit-history dev:react',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-audit-history/src/audit-history.react.tsx', () =>
          import('../../revogrid-demos/pro-audit-history/src/audit-history.react.tsx?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-audit-history/src/audit-history.scss', () =>
          import('../../revogrid-demos/pro-audit-history/src/audit-history.scss?raw').then(
            (module) => module.default,
          ),
        ),
        ...supportFiles(auditHistorySupportingFiles),
      ],
    },
    angular: {
      label: 'Angular',
      command: 'pnpm --dir revogrid-demos/pro-audit-history dev:angular',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-audit-history/src/audit-history.angular.ts', () =>
          import('../../revogrid-demos/pro-audit-history/src/audit-history.angular.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-audit-history/src/audit-history.scss', () =>
          import('../../revogrid-demos/pro-audit-history/src/audit-history.scss?raw').then(
            (module) => module.default,
          ),
        ),
        ...supportFiles(auditHistorySupportingFiles),
      ],
    },
  },
  excel: {
    vue: {
      label: 'Vue',
      command: 'pnpm --dir revogrid-demos/pro-excel dev:vue',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-excel/src/excel.vue', () =>
          import('../../revogrid-demos/pro-excel/src/excel.vue?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-excel/src/spreadsheet.scss', () =>
          import('../../revogrid-demos/pro-excel/src/spreadsheet.scss?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-excel/src/spreadsheet.shared.ts', () =>
          import('../../revogrid-demos/pro-excel/src/spreadsheet.shared.ts?raw').then(
            (module) => module.default,
          ),
        ),
        ...supportFiles(excelSupportingFiles),
      ],
    },
    ts: {
      label: 'JavaScript',
      command: 'pnpm --dir revogrid-demos/pro-excel dev:ts',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-excel/src/excel.ts', () =>
          import('../../revogrid-demos/pro-excel/src/excel.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-excel/src/spreadsheet.scss', () =>
          import('../../revogrid-demos/pro-excel/src/spreadsheet.scss?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-excel/src/spreadsheet.shared.ts', () =>
          import('../../revogrid-demos/pro-excel/src/spreadsheet.shared.ts?raw').then(
            (module) => module.default,
          ),
        ),
        ...supportFiles(excelSupportingFiles),
      ],
    },
    react: {
      label: 'React',
      command: 'pnpm --dir revogrid-demos/pro-excel dev:react',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-excel/src/excel.react.tsx', () =>
          import('../../revogrid-demos/pro-excel/src/excel.react.tsx?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-excel/src/spreadsheet.scss', () =>
          import('../../revogrid-demos/pro-excel/src/spreadsheet.scss?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-excel/src/spreadsheet.shared.ts', () =>
          import('../../revogrid-demos/pro-excel/src/spreadsheet.shared.ts?raw').then(
            (module) => module.default,
          ),
        ),
        ...supportFiles(excelSupportingFiles),
      ],
    },
    angular: {
      label: 'Angular',
      command: 'pnpm --dir revogrid-demos/pro-excel dev:angular',
      documentationUrl: '/pro/',
      files: [
        sourceFile('pro-excel/src/excel.angular.ts', () =>
          import('../../revogrid-demos/pro-excel/src/excel.angular.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-excel/src/spreadsheet.scss', () =>
          import('../../revogrid-demos/pro-excel/src/spreadsheet.scss?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-excel/src/spreadsheet.shared.ts', () =>
          import('../../revogrid-demos/pro-excel/src/spreadsheet.shared.ts?raw').then(
            (module) => module.default,
          ),
        ),
        ...supportFiles(excelSupportingFiles),
      ],
    },
  },
  pivot: {
    vue: {
      label: 'Vue',
      command: 'pnpm --dir revogrid-demos/pro-advanced-pivot dev:vue',
      documentationUrl: '/pivot/',
      files: [
        sourceFile('pro-advanced-pivot/src/pivot.vue', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/pivot.vue?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/financial.pivot.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/financial.pivot.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/financial.analytics.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/financial.analytics.ts?raw').then(
            (module) => module.default,
          ),
        ),
        ...supportFiles(pivotSupportingFiles),
      ],
    },
    ts: {
      label: 'JavaScript',
      command: 'pnpm --dir revogrid-demos/pro-advanced-pivot dev:ts',
      documentationUrl: '/pivot/',
      files: [
        sourceFile('pro-advanced-pivot/src/pivot.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/pivot.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/financial.pivot.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/financial.pivot.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/financial.analytics.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/financial.analytics.ts?raw').then(
            (module) => module.default,
          ),
        ),
        ...supportFiles(pivotSupportingFiles),
      ],
    },
    react: {
      label: 'React',
      command: 'pnpm --dir revogrid-demos/pro-advanced-pivot dev:react',
      documentationUrl: '/pivot/',
      files: [
        sourceFile('pro-advanced-pivot/src/pivot.react.tsx', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/pivot.react.tsx?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/financial.pivot.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/financial.pivot.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/financial.analytics.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/financial.analytics.ts?raw').then(
            (module) => module.default,
          ),
        ),
        ...supportFiles(pivotSupportingFiles),
      ],
    },
    angular: {
      label: 'Angular',
      command: 'pnpm --dir revogrid-demos/pro-advanced-pivot dev:angular',
      documentationUrl: '/pivot/',
      files: [
        sourceFile('pro-advanced-pivot/src/pivot.angular.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/pivot.angular.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/financial.pivot.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/financial.pivot.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/financial.analytics.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/financial.analytics.ts?raw').then(
            (module) => module.default,
          ),
        ),
        ...supportFiles(pivotSupportingFiles),
      ],
    },
  },
  'pivot-charts': {
    vue: {
      label: 'Vue',
      command: 'pnpm --dir revogrid-demos/pro-advanced-pivot dev:vue',
      documentationUrl: '/pivot/',
      files: [
        sourceFile('pro-advanced-pivot/src/charts-dashboard.vue', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/charts-dashboard.vue?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/charts-dashboard.model.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/charts-dashboard.model.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/charts-mount.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/charts-mount.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/sales-transactions-v2.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/sales-transactions-v2.ts?raw').then(
            (module) => module.default,
          ),
        ),
      ],
    },
    ts: {
      label: 'JavaScript',
      command: 'pnpm --dir revogrid-demos/pro-advanced-pivot dev:ts',
      documentationUrl: '/pivot/',
      files: [
        sourceFile('pro-advanced-pivot/src/charts.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/charts.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/charts-dashboard.model.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/charts-dashboard.model.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/charts-mount.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/charts-mount.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/sales-transactions-v2.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/sales-transactions-v2.ts?raw').then(
            (module) => module.default,
          ),
        ),
      ],
    },
    react: {
      label: 'React',
      command: 'pnpm --dir revogrid-demos/pro-advanced-pivot dev:react',
      documentationUrl: '/pivot/',
      files: [
        sourceFile('pro-advanced-pivot/src/charts.react.tsx', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/charts.react.tsx?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/charts-dashboard.model.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/charts-dashboard.model.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/charts-mount.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/charts-mount.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/sales-transactions-v2.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/sales-transactions-v2.ts?raw').then(
            (module) => module.default,
          ),
        ),
      ],
    },
    angular: {
      label: 'Angular',
      command: 'pnpm --dir revogrid-demos/pro-advanced-pivot dev:angular',
      documentationUrl: '/pivot/',
      files: [
        sourceFile('pro-advanced-pivot/src/charts.angular.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/charts.angular.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/charts-dashboard.model.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/charts-dashboard.model.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/charts-mount.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/charts-mount.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/sales-transactions-v2.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/sales-transactions-v2.ts?raw').then(
            (module) => module.default,
          ),
        ),
      ],
    },
  },
  'pivot-financial': {
    vue: {
      label: 'Vue',
      command: 'pnpm --dir revogrid-demos/pro-advanced-pivot dev:vue',
      documentationUrl: '/pivot/',
      files: [
        sourceFile('pro-advanced-pivot/src/financial-demo.vue', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/financial-demo.vue?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/financial.pivot.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/financial.pivot.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/financial.analytics.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/financial.analytics.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/sales-transactions-v2.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/sales-transactions-v2.ts?raw').then(
            (module) => module.default,
          ),
        ),
      ],
    },
    ts: {
      label: 'JavaScript',
      command: 'pnpm --dir revogrid-demos/pro-advanced-pivot dev:ts',
      documentationUrl: '/pivot/',
      files: [
        sourceFile('pro-advanced-pivot/src/financial-demo.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/financial-demo.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/financial.pivot.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/financial.pivot.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/financial.analytics.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/financial.analytics.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/sales-transactions-v2.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/sales-transactions-v2.ts?raw').then(
            (module) => module.default,
          ),
        ),
      ],
    },
    react: {
      label: 'React',
      command: 'pnpm --dir revogrid-demos/pro-advanced-pivot dev:react',
      documentationUrl: '/pivot/',
      files: [
        sourceFile('pro-advanced-pivot/src/financial-demo.react.tsx', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/financial-demo.react.tsx?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/financial.pivot.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/financial.pivot.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/financial.analytics.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/financial.analytics.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/sales-transactions-v2.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/sales-transactions-v2.ts?raw').then(
            (module) => module.default,
          ),
        ),
      ],
    },
    angular: {
      label: 'Angular',
      command: 'pnpm --dir revogrid-demos/pro-advanced-pivot dev:angular',
      documentationUrl: '/pivot/',
      files: [
        sourceFile('pro-advanced-pivot/src/financial-demo.angular.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/financial-demo.angular.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/financial.pivot.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/financial.pivot.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/financial.analytics.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/financial.analytics.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/sales-transactions-v2.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/sales-transactions-v2.ts?raw').then(
            (module) => module.default,
          ),
        ),
      ],
    },
  },
  'pivot-operations': {
    vue: {
      label: 'Vue',
      command:
        'pnpm --dir revogrid-demos/pro-advanced-pivot/examples/operations dev',
      documentationUrl: '/pivot/',
      files: [
        sourceFile('pro-advanced-pivot/src/shared/theme.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/shared/theme.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/operations/src/OperationsDemo.vue',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/operations/src/OperationsDemo.vue?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/operations/src/OperationsPivot.vue',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/operations/src/OperationsPivot.vue?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/operations/src/operations-demo.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/operations/src/operations-demo.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile('pro-advanced-pivot/examples/operations/src/pivot.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/operations/src/pivot.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/operations/src/tickets.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/operations/src/tickets.ts?raw').then(
              (module) => module.default,
            ),
        ),
      ],
    },
    ts: {
      label: 'JavaScript',
      command:
        'pnpm --dir revogrid-demos/pro-advanced-pivot/examples/operations dev',
      documentationUrl: '/pivot/',
      files: [
        sourceFile('pro-advanced-pivot/src/shared/theme.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/shared/theme.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/operations/src/OperationsDemo.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/operations/src/OperationsDemo.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/operations/src/OperationsPivot.vue',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/operations/src/OperationsPivot.vue?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/operations/src/operations-demo.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/operations/src/operations-demo.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile('pro-advanced-pivot/examples/operations/src/pivot.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/operations/src/pivot.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/operations/src/tickets.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/operations/src/tickets.ts?raw').then(
              (module) => module.default,
            ),
        ),
      ],
    },
    react: {
      label: 'React',
      command:
        'pnpm --dir revogrid-demos/pro-advanced-pivot/examples/operations dev',
      documentationUrl: '/pivot/',
      files: [
        sourceFile('pro-advanced-pivot/src/shared/theme.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/shared/theme.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/operations/src/OperationsDemo.tsx',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/operations/src/OperationsDemo.tsx?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/operations/src/OperationsPivot.vue',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/operations/src/OperationsPivot.vue?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/operations/src/operations-demo.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/operations/src/operations-demo.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile('pro-advanced-pivot/examples/operations/src/pivot.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/operations/src/pivot.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/operations/src/tickets.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/operations/src/tickets.ts?raw').then(
              (module) => module.default,
            ),
        ),
      ],
    },
    angular: {
      label: 'Angular',
      command:
        'pnpm --dir revogrid-demos/pro-advanced-pivot/examples/operations dev',
      documentationUrl: '/pivot/',
      files: [
        sourceFile('pro-advanced-pivot/src/shared/theme.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/shared/theme.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/operations/src/OperationsDemoAngular.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/operations/src/OperationsDemoAngular.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/operations/src/OperationsPivot.vue',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/operations/src/OperationsPivot.vue?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/operations/src/operations-demo.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/operations/src/operations-demo.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile('pro-advanced-pivot/examples/operations/src/pivot.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/operations/src/pivot.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/operations/src/tickets.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/operations/src/tickets.ts?raw').then(
              (module) => module.default,
            ),
        ),
      ],
    },
  },
  'pivot-import': {
    vue: {
      label: 'Vue',
      command:
        'pnpm --dir revogrid-demos/pro-advanced-pivot/examples/import dev',
      documentationUrl: '/pivot/',
      files: [
        sourceFile(
          'pro-advanced-pivot/examples/import/src/ImportDemo.vue',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/ImportDemo.vue?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/import/src/ImportIcon.vue',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/ImportIcon.vue?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/import/src/ImportPivot.vue',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/ImportPivot.vue?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/import/src/import-demo.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/import-demo.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/import/src/import.types.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/import.types.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/import/src/import.model.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/import.model.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/import/src/import.worker.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/import.worker.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/src/csv.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/csv.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/src/style.scss', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/style.scss?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/import/src/standalone.scss',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/standalone.scss?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/src/main.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/main.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/package.json', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/package.json?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/vite.config.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/vite.config.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/tsconfig.json', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/tsconfig.json?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/README.md', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/README.md?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/index.html', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/index.html?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/shared/theme.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/shared/theme.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/financial.actions.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/financial.actions.ts?raw').then(
            (module) => module.default,
          ),
        ),
      ],
    },
    ts: {
      label: 'JavaScript',
      command:
        'pnpm --dir revogrid-demos/pro-advanced-pivot/examples/import dev',
      documentationUrl: '/pivot/',
      files: [
        sourceFile('pro-advanced-pivot/examples/import/src/ImportDemo.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/ImportDemo.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/import/src/ImportIcon.vue',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/ImportIcon.vue?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/import/src/ImportPivot.vue',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/ImportPivot.vue?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/import/src/import-demo.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/import-demo.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/import/src/import.types.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/import.types.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/import/src/import.model.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/import.model.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/import/src/import.worker.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/import.worker.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/src/csv.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/csv.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/src/style.scss', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/style.scss?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/import/src/standalone.scss',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/standalone.scss?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/src/main.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/main.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/package.json', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/package.json?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/vite.config.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/vite.config.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/tsconfig.json', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/tsconfig.json?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/README.md', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/README.md?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/index.html', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/index.html?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/shared/theme.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/shared/theme.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/financial.actions.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/financial.actions.ts?raw').then(
            (module) => module.default,
          ),
        ),
      ],
    },
    react: {
      label: 'React',
      command:
        'pnpm --dir revogrid-demos/pro-advanced-pivot/examples/import dev',
      documentationUrl: '/pivot/',
      files: [
        sourceFile(
          'pro-advanced-pivot/examples/import/src/ImportDemo.tsx',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/ImportDemo.tsx?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/import/src/ImportIcon.vue',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/ImportIcon.vue?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/import/src/ImportPivot.vue',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/ImportPivot.vue?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/import/src/import-demo.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/import-demo.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/import/src/import.types.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/import.types.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/import/src/import.model.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/import.model.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/import/src/import.worker.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/import.worker.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/src/csv.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/csv.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/src/style.scss', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/style.scss?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/import/src/standalone.scss',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/standalone.scss?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/src/main.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/main.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/package.json', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/package.json?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/vite.config.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/vite.config.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/tsconfig.json', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/tsconfig.json?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/README.md', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/README.md?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/index.html', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/index.html?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/shared/theme.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/shared/theme.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/financial.actions.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/financial.actions.ts?raw').then(
            (module) => module.default,
          ),
        ),
      ],
    },
    angular: {
      label: 'Angular',
      command:
        'pnpm --dir revogrid-demos/pro-advanced-pivot/examples/import dev',
      documentationUrl: '/pivot/',
      files: [
        sourceFile(
          'pro-advanced-pivot/examples/import/src/ImportDemoAngular.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/ImportDemoAngular.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/import/src/ImportIcon.vue',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/ImportIcon.vue?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/import/src/ImportPivot.vue',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/ImportPivot.vue?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/import/src/import-demo.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/import-demo.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/import/src/import.types.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/import.types.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/import/src/import.model.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/import.model.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/import/src/import.worker.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/import.worker.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/src/csv.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/csv.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/src/style.scss', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/style.scss?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/import/src/standalone.scss',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/standalone.scss?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/src/main.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/src/main.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/package.json', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/package.json?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/vite.config.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/vite.config.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/tsconfig.json', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/tsconfig.json?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/README.md', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/README.md?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/import/index.html', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/import/index.html?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/shared/theme.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/shared/theme.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/src/financial.actions.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/financial.actions.ts?raw').then(
            (module) => module.default,
          ),
        ),
      ],
    },
  },
  'pivot-scale': {
    vue: {
      label: 'Vue',
      command:
        'pnpm --dir revogrid-demos/pro-advanced-pivot/examples/scale dev',
      documentationUrl: '/pivot/',
      files: [
        sourceFile('pro-advanced-pivot/src/shared/theme.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/shared/theme.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/scale/src/ScaleDemo.vue', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/scale/src/ScaleDemo.vue?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/scale/src/scale-demo.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/scale/src/scale-demo.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/scale/src/data.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/scale/src/data.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/scale/src/pivot-config.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/scale/src/pivot-config.ts?raw').then(
              (module) => module.default,
            ),
        ),
      ],
    },
    ts: {
      label: 'JavaScript',
      command:
        'pnpm --dir revogrid-demos/pro-advanced-pivot/examples/scale dev',
      documentationUrl: '/pivot/',
      files: [
        sourceFile('pro-advanced-pivot/src/shared/theme.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/shared/theme.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/scale/src/ScaleDemo.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/scale/src/ScaleDemo.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/scale/src/scale-demo.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/scale/src/scale-demo.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/scale/src/data.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/scale/src/data.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/scale/src/pivot-config.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/scale/src/pivot-config.ts?raw').then(
              (module) => module.default,
            ),
        ),
      ],
    },
    react: {
      label: 'React',
      command:
        'pnpm --dir revogrid-demos/pro-advanced-pivot/examples/scale dev',
      documentationUrl: '/pivot/',
      files: [
        sourceFile('pro-advanced-pivot/src/shared/theme.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/shared/theme.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/scale/src/ScaleDemo.tsx', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/scale/src/ScaleDemo.tsx?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/scale/src/scale-demo.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/scale/src/scale-demo.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/scale/src/data.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/scale/src/data.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/scale/src/pivot-config.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/scale/src/pivot-config.ts?raw').then(
              (module) => module.default,
            ),
        ),
      ],
    },
    angular: {
      label: 'Angular',
      command:
        'pnpm --dir revogrid-demos/pro-advanced-pivot/examples/scale dev',
      documentationUrl: '/pivot/',
      files: [
        sourceFile('pro-advanced-pivot/src/shared/theme.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/src/shared/theme.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/scale/src/ScaleDemoAngular.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/scale/src/ScaleDemoAngular.ts?raw').then(
              (module) => module.default,
            ),
        ),
        sourceFile('pro-advanced-pivot/examples/scale/src/scale-demo.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/scale/src/scale-demo.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile('pro-advanced-pivot/examples/scale/src/data.ts', () =>
          import('../../revogrid-demos/pro-advanced-pivot/examples/scale/src/data.ts?raw').then(
            (module) => module.default,
          ),
        ),
        sourceFile(
          'pro-advanced-pivot/examples/scale/src/pivot-config.ts',
          () =>
            import('../../revogrid-demos/pro-advanced-pivot/examples/scale/src/pivot-config.ts?raw').then(
              (module) => module.default,
            ),
        ),
      ],
    },
  },
};

export const getDemoSources = <Id extends DemoId>(demoId: Id) =>
  DEMO_SOURCE_REGISTRY[demoId];
export const loadDemoSource = (source: DemoSourceFile): Promise<string> =>
  source.load();
export const getRegisteredDemoSourcePaths = () =>
  Object.values(DEMO_SOURCE_REGISTRY).flatMap((group) =>
    group
      ? Object.values(group).flatMap((entry) =>
          entry.files.map((item) => item.path),
        )
      : [],
  );
