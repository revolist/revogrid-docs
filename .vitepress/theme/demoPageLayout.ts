import {
  ADVANCED_GRID_SHOWCASES,
  type AdvancedGridShowcaseId,
} from '../../commercial/advancedGridShowcases.ts';
import {
  PRODUCT_CATALOG,
  type CatalogDemo,
  type DemoId,
  type PlanId,
} from '../../commercial/productCatalog';

export const DEMO_PAGE_LAYOUT_VERSION = 'demo-page-v3' as const;

export interface DemoFeatureBadge {
  label: string;
  source: string;
}

export interface DemoArticleLink {
  label: string;
  href: `/blog/${string}`;
}

export interface DemoPageContent {
  title: string;
  description: string;
  implementationUrl: string;
  featureBadges: readonly DemoFeatureBadge[];
  article?: DemoArticleLink;
}

export interface DemoPageConfig extends DemoPageContent {
  demo: CatalogDemo;
  planLabel: 'Free' | 'Pro Lite' | 'Pro Advanced';
  primaryCtaUrl: string;
  pricingUrl: string;
}

const advancedGridContent = Object.fromEntries(
  ADVANCED_GRID_SHOWCASES.map(
    ({ id, title, description, directory, source }) => [
      id,
      {
        title,
        description,
        implementationUrl:
          id === 'category-forecast'
            ? 'https://github.com/revolist/revogrid-demos/blob/main/pro-category-forecast/src/javascript/forecast.ts'
            : `https://github.com/revolist/revogrid-demos/blob/main/pro-advanced-grids/src/examples/${directory}/${['job-schedule', 'patient-cohorts', 'supplier-quality', 'reliability-index', 'campaign-performance', 'product-kpis', 'sales-to-target', 'brand-scorecard', 'scale-up-index'].includes(id) ? 'javascript/' : ''}${source}`,
        featureBadges: [
          {
            label: 'Interactive data grid',
            source: '@revolist/revogrid + @revolist/revogrid-pro',
          },
        ],
      },
    ],
  ),
) as Record<AdvancedGridShowcaseId, DemoPageContent>;

const DEMO_PAGE_CONTENT = {
  ...advancedGridContent,
  'grid-at-scale': {
    title: 'Grid at Scale Demo',
    description:
      'Explore fast editing, filtering, and sorting across a large virtualized dataset.',
    implementationUrl:
      'https://github.com/revolist/revogrid-demos/blob/main/core-free/src/hr.vue',
    featureBadges: [],
  },
  'ai-agent': {
    title: 'AI Agent Demo',
    description:
      'Ask questions about grid data and apply filters, sorting, and other actions from the assistant.',
    implementationUrl:
      'https://github.com/revolist/revogrid-demos/blob/v4/pro-ai-agent/src/AiAssistant.vue',
    featureBadges: [],
  },
  'project-portfolio': {
    title: 'Row Grouping Demo',
    description:
      'Delivery portfolio with two-level row grouping, progress indicators, sorting, and filtering.',
    implementationUrl:
      'https://github.com/revolist/revogrid-demos/blob/main/core-project-portfolio/src/project-portfolio.vue',
    featureBadges: [
      { label: 'Row grouping', source: 'RevoGrid Core grouping API' },
      { label: 'Custom cells', source: 'Core cellTemplate renderers' },
      { label: 'Filtering & sorting', source: 'RevoGrid Core APIs' },
    ],
  },
  'project-tracker': {
    title: 'Task Board',
    description:
      'Manage owners, priorities, statuses, and deadlines in an editable project workspace.',
    implementationUrl:
      'https://github.com/revolist/revogrid-demos/blob/main/pro-project-table/src/project-table.vue',
    featureBadges: [
      { label: 'Row selection', source: 'RowSelectPlugin' },
      { label: 'Excel filters', source: 'AdvanceFilterPlugin' },
      {
        label: 'Header filtering & selection',
        source: 'FilterHeaderPlugin + filterHeaderTemplate',
      },
      { label: 'Hide columns', source: 'ColumnHidePlugin' },
      {
        label: 'Grouping summaries',
        source: 'Core grouping API + groupLabelTemplate',
      },
      {
        label: 'Advanced column types',
        source:
          'Dropdown, multi-select, date, currency, integer, progress, timeline, avatar, and rating',
      },
      { label: 'Row reorder', source: 'RowOrderPlugin' },
      { label: 'Context menus', source: 'ContextMenuPlugin' },
    ],
  },
  'audit-history': {
    title: 'Audit History Demo',
    description:
      'Compare revisions, export records, and restore earlier values.',
    implementationUrl:
      'https://github.com/revolist/revogrid-demos/blob/main/pro-audit-history/src/audit-history.vue',
    featureBadges: [
      { label: 'Change log', source: 'AuditHistoryPlugin' },
      { label: 'Audit panel', source: 'defineAuditHistoryPanel' },
      {
        label: 'Compare revisions',
        source: 'AuditHistoryPanelOptions.allowCompare',
      },
      {
        label: 'Export audit records',
        source: 'AuditHistoryPanelOptions.allowExport',
      },
      {
        label: 'Restore changes',
        source: 'AuditHistoryPanelOptions.restoreActions',
      },
      { label: 'Change highlighting', source: 'CellFlashPlugin' },
    ],
  },
  'column-collapse': {
    title: 'Column Collapse Demo',
    description:
      'Collapsible groups, sealed summaries, filtering, selection & responsive columns.',
    implementationUrl:
      'https://github.com/revolist/revogrid-demos/blob/main/pro-column-collapse/src/column-collapse.vue',
    featureBadges: [
      { label: 'Column collapse', source: 'ColumnCollapsePlugin' },
      { label: 'Grouped headers', source: 'RevoGrid column groups' },
      { label: 'Advanced filters', source: 'AdvanceFilterPlugin' },
      { label: 'Header filtering', source: 'FilterHeaderPlugin' },
      { label: 'Row selection', source: 'RowSelectPlugin' },
      { label: 'Alternating rows', source: 'RowOddPlugin' },
    ],
  },
  'context-menu': {
    title: 'Grid Formatting Demo',
    description:
      'Selection-aware commands and rich formatting across cells, rows, columns, and headers.',
    implementationUrl:
      'https://github.com/revolist/revogrid-demos/blob/main/pro-data-grid-context-menu/src/data-grid-context-menu.vue',
    featureBadges: [
      { label: 'Context menu', source: 'DataGridContextMenuPlugin' },
      {
        label: 'Cell formats',
        source: 'DataGridContextMenuPlugin formatting runtime',
      },
      { label: 'Multi-range selection', source: 'MultiRangeSelectionPlugin' },
      { label: 'Context filters', source: 'AdvanceFilterPlugin' },
      { label: 'Excel export', source: 'ExportExcelPlugin' },
    ],
  },
  filtering: {
    title: 'Advanced Filtering Demo',
    article: {
      label: 'Advanced filtering guide',
      href: '/blog/advanced-data-grid-filtering-ecommerce-project-management',
    },
    description:
      'Presets, quick search, expression filters, selection cascades, date rules, and numeric sliders.',
    implementationUrl:
      'https://github.com/revolist/revogrid-demos/blob/main/pro-filtering/src/filtering.vue',
    featureBadges: [
      { label: 'Advanced filters', source: 'AdvanceFilterPlugin' },
      { label: 'Header filtering', source: 'FilterHeaderPlugin' },
      { label: 'Quick search', source: 'RevoGrid quickFilter property' },
      { label: 'Filter expressions', source: 'ColumnFilterConfig.expressions' },
      {
        label: 'Selection cascades',
        source: 'ColumnFilterConfig.selection.cascadeOptions',
      },
      { label: 'Range sliders', source: 'FIlTER_SLIDER' },
    ],
  },
  'infinity-scroll': {
    title: 'Infinity Scroll Demo',
    description:
      'Load remote rows in buffered chunks with server-side sorting and filtering.',
    implementationUrl:
      'https://github.com/revolist/revogrid-demos/blob/main/pro-infinity-scroll/src/infinity-scroll.vue',
    featureBadges: [
      { label: 'Remote chunk loading', source: 'InfinityScrollPlugin' },
      {
        label: 'Buffered preloading',
        source: 'InfinityScrollConfig.bufferSize + preloadThreshold',
      },
      {
        label: 'Server-side sorting',
        source: 'InfinityScrollConfig.loadData order argument',
      },
      {
        label: 'Server-side filtering',
        source: 'InfinityScrollConfig.loadData filter arguments',
      },
      {
        label: 'Pinned summaries',
        source: 'pinnedTopSource + pinnedBottomSource',
      },
    ],
  },
  'row-master': {
    title: 'Row Master Demo',
    description:
      'Rich master-detail panels with nested hierarchy, asynchronous details in virtualized grid.',
    implementationUrl:
      'https://github.com/revolist/revogrid-demos/blob/main/pro-row-master/src/row-master.vue',
    featureBadges: [
      { label: 'Master-detail rows', source: 'MasterRowPlugin' },
      { label: 'Custom detail templates', source: 'RowMasterConfig.template' },
      {
        label: 'Asynchronous details',
        source: 'RowMasterConfig template data loader',
      },
      { label: 'Tree hierarchy', source: 'TreeDataPlugin' },
      { label: 'Focus verification', source: 'CellColumnFocusVerifyPlugin' },
    ],
  },
  'tree-data': {
    title: 'Tree Data Demo',
    description:
      'Hierarchical rows with sticky parents, animation, reorder, selection, filtering & export.',
    implementationUrl:
      'https://github.com/revolist/revogrid-demos/blob/main/pro-tree-data/src/tree.vue',
    featureBadges: [
      { label: 'Hierarchical rows', source: 'TreeDataPlugin' },
      {
        label: 'Sticky parents',
        source: 'StickyCellsPlugin + TreeConfig.stickyParents',
      },
      { label: 'Animated expansion', source: 'DimensionAnimationPlugin' },
      { label: 'Reorder rows', source: 'RowOrderPlugin' },
      { label: 'Advanced filters', source: 'AdvanceFilterPlugin' },
      { label: 'Row selection', source: 'RowSelectPlugin' },
      { label: 'Excel export', source: 'ExportExcelPlugin' },
    ],
  },
  excel: {
    title: 'Collaboration Demo',
    description:
      'Edit cells and formulas, validate input, format data and export XLSX. Collaborator presence and remote edits are simulated (no multi-user server).',
    implementationUrl:
      'https://github.com/revolist/revogrid-demos/blob/main/pro-excel/src/excel.vue',
    featureBadges: [
      {
        label: 'Spreadsheet editing',
        source: 'RevoGrid Pro workbook configuration',
      },
      {
        label: 'Excel export',
        source: 'ExportExcelPlugin',
      },
      {
        label: 'Simulated presence',
        source: 'CollaborativePresencePlugin + local scenario',
      },
    ],
  },
  'excel-workbook': {
    title: 'Excel Workbook',
    description:
      'Edit Northstar’s linked budget and export the full workbook. Cell edits and saved notes reset when you leave this demo.',
    implementationUrl:
      'https://github.com/revolist/revogrid-demos/tree/main/pro-excel-workbook',
    featureBadges: [
      { label: 'Cross-sheet formulas', source: 'FormulaPlugin' },
      { label: 'Worksheet tabs', source: 'defineWorksheetTabs' },
      { label: 'Excel export', source: 'ExcelJS' },
    ],
  },
  pivot: {
    title: 'JavaScript Pivot Table Demo',
    description:
      'Explore Contoso retail sales. Rearrange fields, filter results, inspect transactions, and export the report.',
    implementationUrl: 'https://github.com/revolist/pivot',
    featureBadges: [
      { label: 'Pivot analytics', source: 'PivotPlugin' },
      { label: 'Field configuration', source: 'PivotConfig' },
      { label: 'Linked charts', source: 'PivotChartsPlugin' },
      { label: 'Saved reports', source: 'Browser-local report state' },
    ],
  },
  'pivot-charts': {
    title: 'Pivot Charts Dashboard Demo',
    article: {
      label: 'Pivot Charts tutorial',
      href: '/blog/interactive-pivot-charts-javascript',
    },
    description:
      'Filter a synthetic dataset of over 20,000 sales lines and explore three linked charts and a Pivot report.',
    implementationUrl:
      'https://github.com/revolist/pivot/blob/main/src/charts-dashboard.vue',
    featureBadges: [
      { label: 'Linked charts', source: 'PivotChartsPlugin.createChart' },
      { label: 'Shared filters', source: 'PivotConfig + filtered source rows' },
    ],
  },
  'financial-reporting': {
    title: 'Financial Reporting',
    description: 'Meridian Group reports.',
    implementationUrl:
      'https://github.com/revolist/revogrid-docs/tree/7202aa909b7414cf01a25c9af843f0f671015f0e/.vitepress/theme/components/financial-reporting',
    featureBadges: [
      {
        label: 'Financial statements',
        source: 'RevoGrid and the report model',
      },
      { label: 'Budget variance', source: 'Financial calculations' },
    ],
  },
  'pivot-financial': {
    title: 'Pivot Financial Analysis Demo',
    description:
      'Compare profit, contribution share, running totals, year-over-year change, and ranking.',
    implementationUrl:
      'https://github.com/revolist/pivot/blob/main/src/financial.pivot.ts',
    featureBadges: [
      { label: 'Calculations', source: 'PivotConfig value calculations' },
      { label: 'Cross-measure formulas', source: 'Pivot value formula API' },
      { label: 'Named reports', source: 'Browser-local serialized state' },
    ],
  },
  'pivot-operations': {
    title: 'Pivot Support Investigation Demo',
    description:
      'Investigate synthetic support tickets by team and priority, then inspect source records for a focused value cell.',
    implementationUrl:
      'https://github.com/revolist/pivot/tree/main/examples/operations',
    featureBadges: [
      { label: 'Counts and averages', source: 'PivotPlugin aggregators' },
      {
        label: 'Source drill-through',
        source: 'PivotPlugin.loadPivotDrilldown',
      },
    ],
  },
  'pivot-import': {
    title: 'Pivot Your Data',
    description:
      'Open an Excel or CSV file, review detected fields, and explore an interactive Pivot entirely in your browser.',
    implementationUrl:
      'https://github.com/revolist/pivot/tree/main/examples/import',
    featureBadges: [
      { label: 'Excel & CSV', source: 'Browser-local workbook parsing' },
      {
        label: 'Automatic fields',
        source: 'Detected types + PivotConfig dimensions',
      },
      {
        label: 'Build your report',
        source: 'PivotPlugin + native configurator',
      },
    ],
  },
  'pivot-scale': {
    title: 'Pivot at Scale Demo',
    description:
      'Choose 10K, 100K, or opt-in 1M synthetic rows and inspect browser-labelled timing.',
    implementationUrl:
      'https://github.com/revolist/pivot/tree/main/examples/scale',
    featureBadges: [
      {
        label: 'Workload timings',
        source: 'Browser performance API + Pivot model-change event',
      },
    ],
  },
  gantt: {
    title: 'JavaScript Gantt Chart Demo',
    description:
      'Plan tasks, dependencies, milestones, and schedules in an interactive timeline workspace.',
    implementationUrl: 'https://github.com/revolist/gantt',
    featureBadges: [
      { label: 'Gantt', source: 'GanttPlugin' },
      {
        label: 'Dependencies & critical path',
        source: 'GanttDependencyOverlayPlugin + GanttTaskBarsPlugin',
      },
      { label: 'Task hierarchy', source: 'TreeDataPlugin' },
      { label: 'Zoom', source: 'GanttTimelineHeaderPlugin + zoomPreset' },
      { label: 'Context menus', source: 'ContextMenuPlugin' },
      { label: 'Calendars', source: 'GanttPlugin + ganttCalendars' },
      { label: 'Undo / redo', source: 'HistoryPlugin' },
    ],
  },
  'gantt-erp': {
    title: PRODUCT_CATALOG.demos['gantt-erp'].title,
    description:
      'Track work orders, find scheduling conflicts, and review production commitments.',
    implementationUrl:
      'https://github.com/revolist/revogrid-demos/tree/main/pro-advanced-gantt/src/use-cases/erp',
    featureBadges: [
      { label: 'Gantt timeline', source: 'GanttPlugin' },
      { label: 'Schedule conflicts', source: 'ERP conflict diagnostics' },
    ],
  },
  'gantt-resource-planning': {
    title: PRODUCT_CATALOG.demos['gantt-resource-planning'].title,
    description:
      'Compare team workloads with capacity and try leveling resource assignments.',
    implementationUrl:
      'https://github.com/revolist/revogrid-demos/tree/main/pro-advanced-gantt/src/use-cases/resource-planning',
    featureBadges: [
      { label: 'Gantt timeline', source: 'GanttPlugin' },
      { label: 'Resource leveling', source: 'Resource planning workspace' },
    ],
  },
  'gantt-professional-services': {
    title: PRODUCT_CATALOG.demos['gantt-professional-services'].title,
    description:
      'Schedule client delivery, review consultant capacity, and investigate staffing conflicts.',
    implementationUrl:
      'https://github.com/revolist/revogrid-demos/tree/main/pro-advanced-gantt/src/use-cases/professional-services',
    featureBadges: [
      { label: 'Gantt timeline', source: 'GanttPlugin' },
      { label: 'Consultant capacity', source: 'Delivery capacity grid' },
    ],
  },
  'construction-operations': {
    title: 'Construction Operations',
    description:
      'Drill down from the company master schedule into project Gantt charts, two-week look-ahead plans, and crew schedules.',
    implementationUrl:
      'https://github.com/revolist/revogrid-demos/tree/main/pro-construction-operations',
    featureBadges: [
      { label: 'Project Gantt', source: 'GanttPlugin' },
      { label: 'Crew scheduling', source: 'EventSchedulerPlugin' },
    ],
  },
  'gantt-big-data': {
    title: 'Large Dataset Gantt Demo',
    description: '10,000 virtualized Gantt tasks and 19,796 dependencies.',
    implementationUrl: 'https://github.com/revolist/gantt',
    featureBadges: [
      { label: 'Gantt timeline', source: 'GanttPlugin' },
      { label: '10,000 tasks', source: 'createGanttBigDataSet task fixture' },
      {
        label: '19,796 dependencies',
        source: 'createGanttBigDataSet dependency graph',
      },
      { label: 'Row virtualization', source: 'RevoGrid virtual row rendering' },
      {
        label: 'Day and week scale',
        source: 'GanttPlugin zoomPreset: day-week',
      },
      { label: 'Calendar', source: 'GanttPlugin ganttCalendars' },
    ],
  },
  'gantt-horizontal-big-data': {
    title: '20Y-Timeline Gantt Demo',
    description:
      'Linked tasks across a twenty-year program with month-and-quarter scaling.',
    implementationUrl: 'https://github.com/revolist/gantt',
    featureBadges: [
      { label: 'Gantt timeline', source: 'GanttPlugin' },
      {
        label: '20-year range',
        source: '2026–2045 horizontal big-data fixture',
      },
      {
        label: '100 tasks',
        source: 'createGanttHorizontalBigDataSet task fixture',
      },
      {
        label: '194 dependencies',
        source: 'createGanttHorizontalBigDataSet dependency graph',
      },
      {
        label: 'Horizontal virtualization',
        source: 'RevoGrid virtual column rendering',
      },
      {
        label: 'Month and quarter scale',
        source: 'GanttPlugin zoomPreset: month-quarter',
      },
    ],
  },
  kanban: {
    title: 'Kanban Workflow Demo',
    description:
      'Cards across workflow columns and swimlanes with ordering, WIP limits, card rules & editing.',
    implementationUrl: 'https://github.com/revolist/kanban',
    featureBadges: [
      { label: 'Kanban board', source: 'KanbanPlugin' },
      {
        label: 'Card movement',
        source: 'KanbanPlugin source-backed drag and drop',
      },
      { label: 'Swimlanes', source: 'KanbanConfig swimlaneField + swimlanes' },
      {
        label: 'WIP limits',
        source: 'KanbanConfig column and swimlane WIP limits',
      },
      { label: 'Card rules', source: 'KanbanConfig cardRules' },
      {
        label: 'Custom cards',
        source: 'KanbanConfig customization.cardContent',
      },
    ],
  },
  'kanban-performance': {
    title: '50K-Task Kanban Performance Demo',
    article: {
      label: '50K-task Kanban tutorial',
      href: '/blog/virtualized-kanban-board-50000-tasks',
    },
    description:
      'Virtualize 50K tasks across ten workflow columns and two team swimlanes.',
    implementationUrl: 'https://github.com/revolist/kanban',
    featureBadges: [
      { label: 'Kanban board', source: 'KanbanPlugin' },
      {
        label: '50,000 tasks',
        source: 'createKanbanBoardRows performance fixture',
      },
      {
        label: 'Ten workflow columns',
        source: 'createKanbanBoardConfig columns',
      },
      {
        label: 'Team swimlanes',
        source: 'KanbanConfig swimlaneField + swimlanes',
      },
      { label: 'Row virtualization', source: 'RevoGrid virtual row rendering' },
      {
        label: 'Column virtualization',
        source: 'RevoGrid virtual column rendering',
      },
    ],
  },
  'kanban-server-loading': {
    title: '100K Kanban Server-Loading Demo',
    description:
      'Load a 100,000-card Kanban board from a remote offset stream in small, virtualized chunks.',
    implementationUrl: 'https://github.com/revolist/kanban',
    featureBadges: [
      { label: 'Kanban board', source: 'KanbanPlugin' },
      { label: '100,000 cards', source: 'KanbanConfig remote.total' },
      { label: 'Server loading', source: 'KanbanConfig remote.loadData' },
      { label: 'Chunked requests', source: 'KanbanConfig remote.chunkSize' },
      {
        label: 'Loading placeholders',
        source: 'KanbanConfig remote.placeholder',
      },
      { label: 'Remote status', source: 'KanbanPlugin getRemoteState' },
    ],
  },
  'studio-launch-planner': {
    title: 'Studio Launch Planner',
    description:
      'Plan a studio launch across a team timeline, filter assignments, and manage events.',
    implementationUrl:
      'https://github.com/revolist/scheduler/tree/main/src/examples/studio-launch-planner',
    featureBadges: [
      { label: 'Resource timeline', source: 'EventSchedulerPlugin' },
      { label: 'Day, week and month', source: 'Scheduler timeline views' },
      { label: 'Team filters', source: 'Scheduler resources' },
    ],
  },
  'property-booking': {
    title: 'Property Booking Demo',
    description:
      'Manage nightly stays with property availability, guest counts, and daily occupancy totals.',
    implementationUrl:
      'https://github.com/revolist/scheduler/tree/main/src/examples/property-booking',
    featureBadges: [
      {
        label: 'Nightly stays',
        source: 'Scheduler calendarDays duration mode',
      },
      {
        label: 'Conflict prevention',
        source: 'Scheduler overlap and blocked-time validation',
      },
      { label: 'Daily totals', source: 'Scheduler timelineSummary' },
      {
        label: 'Selected properties',
        source: 'Scheduler timelineSummary.resourceIds',
      },
    ],
  },
  'scheduler-basic': {
    title: 'Basic Scheduler Demo',
    description:
      'Create, move, and resize events on a simple team resource timeline.',
    implementationUrl:
      'https://github.com/revolist/scheduler/tree/main/src/examples/scheduler-basic',
    featureBadges: [
      { label: 'Resource timeline', source: 'EventSchedulerPlugin' },
      {
        label: 'Event editing',
        source:
          'EventSchedulerConfig allowCreate + allowMove + allowResize + allowDelete',
      },
    ],
  },
  calendar: {
    title: 'Calendar Demo',
    description:
      'Plan events with multiple assignees, calendar views, and team filters.',
    implementationUrl: 'https://github.com/revolist/scheduler',
    featureBadges: [
      { label: 'Calendar views', source: 'EventSchedulerPlugin' },
      { label: 'Event editing', source: 'EventSchedulerPlugin' },
      {
        label: 'Multiple assignees',
        source: 'EventSchedulerConfig allowMultiResourceAssignment',
      },
      { label: 'Team filters', source: 'Scheduler sidebar filters' },
    ],
  },
  'event-scheduler': {
    title: 'JavaScript Scheduler Demo',
    description:
      'Build resource schedules with events, movement, resizing, and calendar views.',
    implementationUrl: 'https://github.com/revolist/scheduler',
    featureBadges: [
      { label: 'Scheduler & Calendar', source: 'EventSchedulerPlugin' },
      {
        label: 'Event editing',
        source: 'EventSchedulerPlugin: create, move, resize, delete',
      },
      { label: 'Conflicts', source: 'EventSchedulerPlugin' },
      { label: 'Context menus', source: 'ContextMenuPlugin' },
      {
        label: 'Working calendars',
        source:
          'EventSchedulerPlugin calendars: weekday, open coverage, and training',
      },
      {
        label: 'Shifts & blocked time',
        source:
          'EventSchedulerPlugin: open shifts, locked events, and closed slots',
      },
    ],
  },
  planning: {
    title: 'Project workspace',
    description: 'Edit once. Explore the same data in every view.',
    implementationUrl:
      'https://github.com/revolist/revogrid-demos/tree/main/pro-advanced-planning#readme',
    featureBadges: [
      {
        label: 'Shared model',
        source: 'Reactive task state shared across every planning view',
      },
      {
        label: 'Data grid',
        source:
          'RevoGrid editing, filtering, sorting, ranges, and column moving',
      },
      { label: 'Gantt', source: 'GanttPlugin' },
      {
        label: 'Resource scheduling',
        source: 'EventSchedulerPlugin resourceTimeline view',
      },
      { label: 'Calendar', source: 'EventSchedulerPlugin day view' },
      {
        label: 'Resource assignments',
        source:
          'Gantt resources and assignments synchronized with scheduler events',
      },
    ],
  },
} as const satisfies Record<DemoId, DemoPageContent>;

const PLAN_LABELS = {
  'open-source': 'Free',
  'pro-lite': 'Pro Lite',
  'pro-advanced': 'Pro Advanced',
} as const satisfies Partial<Record<PlanId, DemoPageConfig['planLabel']>>;

const PUBLIC_SITE_ORIGIN = 'https://rv-grid.com';

const withDemoAttribution = (
  href: string,
  demoId: DemoId,
  preserveAbsolute = false,
): string => {
  const url = new URL(href, PUBLIC_SITE_ORIGIN);
  url.searchParams.set('source', 'demo-page');
  url.searchParams.set('demo', demoId);
  url.searchParams.set('demo_id', demoId);
  return url.origin === PUBLIC_SITE_ORIGIN && !preserveAbsolute
    ? `${url.pathname}${url.search}${url.hash}`
    : url.toString();
};

export const getDemoPageConfig = (demoId: DemoId): DemoPageConfig => {
  const demo = PRODUCT_CATALOG.demos[demoId];
  const planLabel = PLAN_LABELS[demo.planId];
  if (!planLabel)
    throw new Error(`Demo page layout does not support plan "${demo.planId}"`);

  return {
    ...DEMO_PAGE_CONTENT[demoId],
    demo,
    planLabel,
    primaryCtaUrl:
      demo.planId === 'open-source'
        ? withDemoAttribution('/guide/', demoId)
        : withDemoAttribution(PRODUCT_CATALOG.urls.trialRequest, demoId, true),
    implementationUrl: withDemoAttribution(
      DEMO_PAGE_CONTENT[demoId].implementationUrl,
      demoId,
    ),
    pricingUrl: withDemoAttribution(PRODUCT_CATALOG.urls.pricing, demoId),
  };
};

export type DemoPageAnalyticsEventName =
  | 'demo_view'
  | 'demo_ready'
  | 'demo_action'
  | 'demo_trial_click'
  | 'demo_implementation_open';

export const createDemoPageAnalyticsEvent = (
  event: DemoPageAnalyticsEventName,
  demoId: DemoId,
  details: Record<string, unknown> = {},
) => {
  const demo = PRODUCT_CATALOG.demos[demoId];
  return {
    ...details,
    event,
    demo_id: demo.id,
    demo_name: demo.title,
    demo_slug: demo.id,
    demo_tier: demo.planId,
    demo_layout_version: DEMO_PAGE_LAYOUT_VERSION,
  };
};

export const getAllDemoPageConfigs = (): DemoPageConfig[] =>
  (Object.keys(PRODUCT_CATALOG.demos) as DemoId[]).map(getDemoPageConfig);
