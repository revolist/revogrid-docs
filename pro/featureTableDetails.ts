type FeatureDetail = readonly [title: string, link?: string];

export const catalogFeatureDetails: Partial<
  Record<string, readonly FeatureDetail[]>
> = {
  'hierarchical-data-view': [
    [
      'Expandable parent and child rows, tree filtering, and tree-aware drag and drop',
      '/guide/tree-data#what-the-pro-plugin-adds',
    ],
    [
      'Sticky parent rows and descendant selection',
      '/guide/tree-data#pro-tree-data',
    ],
    ['On-demand loading of remote tree branches'],
  ],
  'audit-trail-history': [
    [
      'Audit history for the entire grid, a row, or a cell',
      '/demo/audit-history',
    ],
    ['Audit history panel and Excel audit export', '/demo/audit-history'],
  ],
  history: [['Undo and redo controls']],
  'excel-import-export': [
    [
      'Excel workbook import and styled XLSX export',
      '/guide/data-grid-export-excel',
    ],
    ['Multi-sheet XLSX editing and worksheet tabs', '/demo/excel'],
    ['Worksheet and row or column structure edits', '/demo/excel'],
    [
      'Excel table creation, expansion, column rename, and totals',
      '/demo/excel',
    ],
    ['Worksheet data validation and unsaved change tracking', '/demo/excel'],
    ['Read-only worksheet tabs and cached formula values', '/demo/excel'],
  ],
  formula: [
    ['Excel-style functions and cross-sheet formulas', '/guide/cell/formula'],
    ['Named ranges and structured Excel table references', '/demo/excel'],
    ['Formula bar and interactive cell reference picking', '/excel-data-grid'],
    ['Formula autocomplete and dependency highlighting', '/demo/excel'],
    [
      'Formula auditing and navigation to precedents and dependents',
      '/demo/excel',
    ],
  ],
  'grouping-aggregation': [
    ['Built-in and custom aggregations'],
    ['Group summaries and totals in headers or pinned rows'],
  ],
  'advanced-selection-filtering': [
    ['Value picker with counts, search, and select all', '/demo/filtering'],
    ['Column filter buttons and active filter badges', '/demo/filtering'],
    ['Boolean, array, and time filters', '/demo/filtering'],
    ['Quick search and structured filter builders', '/demo/filtering'],
  ],
  charts: [
    ['Progress lines with values, bars, rings, and completion indicators'],
    ['Sparklines, comparison sparklines, and metric trends'],
    ['In-cell bar, pie, bullet, and distribution charts'],
    ['Diverging, segmented, variance, and change bars'],
    ['Strip plots, scaled plots, and range comparisons'],
    ['Timeline cells, time-range columns, and trend summary headers'],
    ['Ratings, badges, change indicators, thumbs, and threshold markers'],
    ['Target versus actual, heat indicators, and capacity dots'],
    ['Summary percentages, aggregate badges, and grouped summaries'],
    ['Avatars, entity cells, metric stacks, and action cells'],
    ['Linked row and chart highlighting'],
  ],
  'multi-cell-formatting': [
    [
      'Number, currency, percent, date, and custom formats',
      '/demo/context-menu',
    ],
    ['Fonts, colors, borders, alignment, and wrapping', '/demo/context-menu'],
    [
      'Formatting panel, context menu, and cell inspector',
      '/demo/context-menu',
    ],
  ],
  'cell-validation': [
    ['Cell and range rules with validation feedback'],
    ['Paste validation with atomic or per-cell acceptance'],
  ],
  'collaborative-editing': [
    ['Simulated cursors, selections, and editing presence', '/demo/collaboration'],
    [
      'Shared edits and conflict handling',
      '/blog/build-collaborative-datagrid#conflict-resolution-strategies',
    ],
  ],
  pivot: [
    [
      'Headless Pivot engine and computed fields',
      '/blog/headless-pivot-nodejs',
    ],
    ['Import and explore your own dataset', '/demo/pivot-import'],
  ],
  kanban: [
    ['Virtualized server-loaded boards', '/demo/kanban-server-loading'],
    ['Switch between grid and board views', '/kanban'],
    ['Workflow columns and transitions', '/kanban/workflow-columns'],
  ],
  gantt: [
    [
      'Resource workload and leveling workflows',
      '/blog/javascript-gantt-resource-leveling',
    ],
    [
      'Microsoft Project XML and MPP import and XML export via the source adapter',
      '/blog/react-gantt-microsoft-project-import',
    ],
  ],
  'event-scheduler': [
    ['Calendar layouts', '/demo/calendar'],
    ['Undated backlog and assignment to time slots', '/demo/event-scheduler'],
    ['Multi-event move and resize', '/demo/event-scheduler'],
    ['Nightly bookings and daily capacity summaries', '/demo/property-booking'],
  ],
};

export const chartFeatureDetails = {
  standalone: [
    {
      title: 'Interactive charts from application data or a saved chart model',
    },
    { title: 'Chart-to-chart synchronization for zoom, axes, and crosshairs' },
  ],
  grid: [
    { title: 'Charts update after grid edits and source changes' },
    { title: 'Charts follow the grid’s sort order and filters' },
    {
      title:
        'Chart all loaded rows, the filtered view, or selected cell ranges',
    },
    {
      title: 'Open the matching grid cell editor from a chart mark',
      link: 'https://pro.rv-grid.com/guides/charts/edit-grid-records/',
    },
  ],
  pivot: [
    {
      title: 'Charts follow Pivot measures, filters, and drill-down',
      link: '/demo/pivot-charts',
    },
    {
      title: 'Cross-filter the Pivot report and highlight related chart marks',
      link: 'https://pro.rv-grid.com/guides/pivot-charts/interactions/filtering-and-selection/',
    },
    {
      title: 'Chart configurator for fields, measures, and appearance',
      link: 'https://pro.rv-grid.com/guides/pivot-charts/configurator/',
    },
    {
      title: 'Chart-local filters, totals, and measures',
      link: 'https://pro.rv-grid.com/guides/pivot-charts/data/choosing-data/',
    },
    { title: 'Unlink a chart to preserve a snapshot of the Pivot data' },
    {
      title: 'Server-side chart data and viewport loading',
      link: 'https://pro.rv-grid.com/guides/pivot-charts/server-side/',
    },
    {
      title: 'Save and restore chart settings',
      link: 'https://pro.rv-grid.com/guides/pivot-charts/saving-and-restoring/',
    },
    {
      title: 'Export chart graphics and chart data',
      link: 'https://pro.rv-grid.com/guides/pivot-charts/exporting/',
    },
  ],
};

interface ProFeatureFamily {
  group: string;
  name: string;
  link?: string;
  details: readonly FeatureDetail[];
}

// These capabilities ship in the same grid package as the Pro Lite features.
export const proFeatureFamilies: ProFeatureFamily[] = [
  {
    group: 'Grid Structure',
    name: 'Column and header tools',
    details: [
      ['Column header menus, column chooser, and add-column dialog'],
      ['Multi-row and automatically wrapped headers'],
      ['Multi-column cells and date-range column generation'],
      ['Column group panel and synchronized group headers'],
      ['Column and row dimension animations'],
    ],
  },
  {
    group: 'Performance & Data Loading',
    name: 'Remote data and integrations',
    link: '/guide/server-side-data',
    details: [
      [
        'Server-side sort and filter queries',
        '/guide/server-side-data#remote-sorting',
      ],
      [
        'Request cancellation, caching, and shared query context',
        '/guide/server-side-data#cancellation-races-and-cache-keys',
      ],
      ['REST adapter and Supabase table connector'],
      [
        'Loading and error states',
        '/guide/server-side-data#loading-and-error-states',
      ],
      ['Live row updates and remote row selection', '/guide/realtime-updates'],
      ['Server-side CSV and XLSX export'],
    ],
  },
  {
    group: 'Data Management',
    name: 'Data editing and cleanup',
    details: [
      ['Find and replace'],
      [
        'Batch editing, staged changes, and conflict resolution',
        '/blog/data-grid-batch-editing-conflict-resolution',
      ],
      ['Data cleanup and value normalization'],
      ['Grid notes'],
      [
        'Grid state capture and restoration',
        '/guide/state-persistence#pro-and-advanced-state',
      ],
    ],
  },
  {
    group: 'Data Management',
    name: 'CSV and PDF export',
    details: [
      ['Web Worker CSV export for large datasets', '/guide/export.plugin'],
      ['Styled PDF export with configurable layout', '/guide/pdf-export'],
    ],
  },
  {
    group: 'Data Entry & Automation',
    name: 'Additional cell editors',
    details: [
      ['Dropdown and lookup editors'],
      ['Number and masked input editors'],
      ['Date, time, duration, and calendar editors'],
      ['Assignee and resource pickers'],
      ['Multiline text and rich text editors'],
      ['Image and structured value editors'],
      ['Numeric array and timeline array editors'],
      ['Popup editors and composite editor layouts'],
    ],
  },
  {
    group: 'Data Visualization',
    name: 'Additional column types and renderers',
    details: [
      ['Boolean, switch, checkbox, and status columns'],
      ['Progress and rating columns'],
      ['Arrays, choice chips, and avatars'],
      ['Cell links, action buttons, and row status indicators'],
    ],
  },
  {
    group: 'User Interaction',
    name: 'Selection and focus tools',
    details: [
      ['Multiple disjoint cell ranges and selection limits'],
      ['Row selection by stable ID across data updates'],
      ['Selection statistics and grid status bar'],
      [
        'Cell focus styling and accessible focus announcements',
        '/guide/wcag.next-focus.pro',
      ],
    ],
  },
  {
    group: 'User Interaction',
    name: 'Configurable views and panels',
    details: [
      ['Grid configurator and appearance settings'],
      ['Switchable grid views and configurable fields'],
      ['Expandable rows and custom row detail content'],
      ['Information panels, smart panels, and resizable panes'],
      ['Grid popovers, dialogs, and inline feedback'],
    ],
  },
  {
    group: 'Development & Integration',
    name: 'In-grid AI assistant',
    link: '/demo/ai-agent',
    details: [
      ['Natural-language filtering, sorting, and data exploration'],
      ['Structured grid actions with preview and approval'],
      ['Host-provided local or remote AI adapters'],
    ],
  },
];

export const additionalCoreFeatures: readonly FeatureDetail[] = [
  ['Cell editing and custom editors', '/guide/editing'],
  ['Custom cell renderers', '/guide/cell/renderer'],
  ['Clipboard copy and paste', '/guide/clipboard'],
  ['Client-side filtering and custom filters', '/guide/filters'],
  ['Multi-column sorting', '/guide/sorting'],
  ['Collapsible row grouping', '/guide/row/grouping'],
  ['Row pinning, resizing, and reordering', '/guide/row/'],
  ['CSV export', '/guide/export.plugin'],
];
