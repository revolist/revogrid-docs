function included(text: string, href?: string) {
  return { text, href, included: true };
}

function link(text: string, href: string) {
  return { text, href, included: false };
}

type Cell = string | ReturnType<typeof included>;
type Tool = [name: string, url: string];
type Comparison<T extends Tool[]> = {
  title: string;
  tools: T;
  rows: [feature: string, ...cells: { [K in keyof T]: Cell }][];
};

type Five = [Tool, Tool, Tool, Tool, Tool];

const analytics: Comparison<Five> = {
  title: 'Interactive reporting features',
  tools: [
    ['RevoGrid Pivot', '/pivot/javascript-pivot-table'],
    ['AG Grid', 'https://www.ag-grid.com/javascript-data-grid/pivoting/'],
    ['Flexmonster', 'https://www.flexmonster.com/user-interface/'],
    [
      'Syncfusion',
      'https://www.syncfusion.com/javascript-ui-controls/js-pivot-table',
    ],
    [
      'Metabase',
      'https://www.metabase.com/docs/latest/embedding/guest-embedding',
    ],
  ],
  rows: [
    [
      'Edition or mode',
      link('Pro Advanced', '/pro/feature-table'),
      link('Enterprise', 'https://www.ag-grid.com/license-pricing/'),
      link(
        'Commercial',
        'https://www.flexmonster.com/pivot-table-editions-and-pricing/',
      ),
      'EJ2 PivotView',
      'Guest embed',
    ],
    [
      'Rearrange fields',
      included('Field panel', '/demo/pivot-financial'),
      included('Tool panel'),
      included('Field List'),
      included('Field List'),
      link(
        'Author sets layout',
        'https://www.metabase.com/docs/latest/questions/visualizations/pivot-table',
      ),
    ],
    [
      'Filter a report',
      included('Field filters'),
      included('Grid filters'),
      included('Report filters'),
      included('Field filters'),
      included('Exposed filters'),
    ],
    [
      'Define a metric',
      included(
        'Measures',
        'https://pro.rv-grid.com/guides/pivot/concepts/calculations/',
      ),
      link(
        'Custom JS aggregate',
        'https://www.ag-grid.com/javascript-data-grid/aggregation-custom-functions/',
      ),
      included('Formula editor'),
      included('Calculated fields'),
      link(
        'Author writes expression',
        'https://www.metabase.com/docs/latest/questions/query-builder/expressions',
      ),
    ],
    [
      'Expand groups',
      included('Nested rows'),
      included('Row groups'),
      included('Drill down'),
      included('Drill down'),
      included(
        'Pivot groups',
        'https://www.metabase.com/docs/latest/questions/visualizations/pivot-table',
      ),
    ],
    [
      'Highlight exceptions',
      included(
        'Rule presets',
        'https://pro.rv-grid.com/guides/pivot/concepts/formatting-presets/',
      ),
      included(
        'Class rules',
        'https://www.ag-grid.com/javascript-data-grid/cell-styles/',
      ),
      included('Format menu'),
      included(
        'Rules dialog',
        'https://ej2.syncfusion.com/javascript/documentation/pivotview/conditional-formatting',
      ),
      'Author sets rules',
    ],
    [
      'See source rows',
      included(
        'Drill-through',
        'https://pro.rv-grid.com/guides/pivot/concepts/drill-through/',
      ),
      'App code¹',
      included('Double-click'),
      included(
        'Detail grid',
        'https://ej2.syncfusion.com/javascript/documentation/pivotview/drill-through',
      ),
      'No guest drill-through',
    ],
    [
      'Chart the result',
      included('Charts', '/blog/interactive-pivot-charts-javascript'),
      link(
        'Enterprise Bundle',
        'https://www.ag-grid.com/javascript-data-grid/integrated-charts-pivot-chart/',
      ),
      included('Chart view'),
      included('Pivot chart'),
      included('Saved charts'),
    ],
    [
      'Reopen a view',
      included(
        'Layouts',
        'https://pro.rv-grid.com/guides/pivot/concepts/report-persistence/',
      ),
      link(
        'Store grid state',
        'https://www.ag-grid.com/javascript-data-grid/grid-state/',
      ),
      included('Report JSON', 'https://www.flexmonster.com/api/report-object/'),
      included(
        'Save / load',
        'https://ej2.syncfusion.com/javascript/documentation/pivotview/tool-bar',
      ),
      'Published dashboard',
    ],
    [
      'Group on a server',
      link(
        'Remote provider',
        'https://pro.rv-grid.com/guides/pivot/server-side/server-side/',
      ),
      link(
        'Your backend',
        'https://www.ag-grid.com/javascript-data-grid/server-side-model-pivoting/',
      ),
      link(
        'Data source API',
        'https://www.flexmonster.com/doc/introduction-to-custom-data-source-api/',
      ),
      link(
        'Server engine',
        'https://ej2.syncfusion.com/javascript/documentation/pivotview/server-side-pivot-engine',
      ),
      'Database query',
    ],
  ],
};

const designers: Comparison<[...Five, Tool, Tool]> = {
  title: 'Visual report designer features',
  tools: [
    ['ActiveReportsJS', 'https://developer.mescius.com/activereportsjs'],
    ['Stimulsoft', 'https://www.stimulsoft.com/en/products/reports-js'],
    [
      'Bold Reports',
      'https://help.boldreports.com/embedded-reporting/javascript-reporting/report-designer/designer-guide/report-items/',
    ],
    [
      'Telerik',
      'https://www.telerik.com/products/reporting/documentation/report-items/overview',
    ],
    [
      'DevExpress',
      'https://docs.devexpress.com/eud/eud-for-devexpress-reports/reporting-for-web/report-designer/report-designer-tools/toolbox',
    ],
    ['FastReport', 'https://www.fast-report.com/products/online-designer'],
    ['ReportBro', 'https://www.reportbro.com/doc/userguide'],
  ],
  rows: [
    [
      'Render a report',
      'Browser',
      'Browser or Node.js',
      'API or server',
      'ASP.NET service',
      '.NET backend',
      '.NET or VCL',
      'Python',
    ],
    [
      'Template format',
      link(
        'RDLX-JSON',
        'https://developer.mescius.com/activereportsjs/docs/DeveloperGuide/api/working-with-report-templates',
      ),
      link(
        'MRT',
        'https://www.stimulsoft.com/en/samples/reports-js/javascript/registering-a-json-data-for-the-report-template',
      ),
      link(
        'RDL',
        'https://help.boldreports.com/embedded-reporting/javascript-reporting/report-designer/designer-guide/',
      ),
      link(
        'TRDP, TRDX',
        'https://www.telerik.com/products/reporting/documentation/designing-reports/report-designer-tools/report-file-formats',
      ),
      link(
        'REPX',
        'https://docs.devexpress.com/XtraReports/14989/get-started-with-devexpress-reporting/create-a-report/create-a-report-in-visual-studio',
      ),
      link(
        'FRX (.NET)',
        'https://www.fast-report.com/blogs/editor-frx-designer-net',
      ),
      link(
        'JSON',
        'https://www.reportbro.com/doc/tutorial/2/create-pdf-with-python-part2',
      ),
    ],
    [
      'Lay out the page',
      included('Fixed or continuous'),
      included('Bands'),
      included('RDL items'),
      included('Sections'),
      included('Bands'),
      included('Bands'),
      included('Sections'),
    ],
    [
      'Pass a parameter',
      included('Viewer input'),
      included('Report variable'),
      included('Report parameter'),
      included('Report parameter'),
      included(
        'Report parameter',
        'https://docs.devexpress.com/eud/eud-for-devexpress-reports/reporting-for-web/report-designer/use-report-parameters/reference-report-parameters',
      ),
      included('Parameter'),
      'App supplies data',
    ],
    [
      'Group by row and column',
      included('Tablix'),
      included('Cross-tab'),
      included('Matrix'),
      included('Crosstab'),
      included('Cross Tab'),
      included('Matrix (.NET)'),
      'Unverified',
    ],
    [
      'Add a chart',
      included('Chart'),
      included('Chart module'),
      included('Chart'),
      included(
        'Graph',
        'https://www.telerik.com/products/reporting/documentation/report-items/graph/overview',
      ),
      included('Chart'),
      included('Charts (.NET)'),
      'Supply image',
    ],
    [
      'Nest a report',
      included('Subreport'),
      included(
        'SubReport',
        'https://www.stimulsoft.com/en/changes/reports-js/2025.2.3',
      ),
      included('Subreport'),
      included(
        'SubReport',
        'https://www.telerik.com/products/reporting/documentation/report-items/subreport',
      ),
      included('Subreport'),
      included('Subreports'),
      'Unverified',
    ],
    [
      'Print a barcode',
      included('Barcode'),
      included('Barcode'),
      'Custom item',
      included('Barcode'),
      included('Barcode'),
      included('Barcode'),
      included('Code 128'),
    ],
  ],
};

const generators: Comparison<Five> = {
  title: 'Code-based reporting features',
  tools: [
    [
      'pdfmake',
      'https://pdfmake.github.io/docs/0.3/document-definition-object/tables/',
    ],
    ['AutoTable', 'https://github.com/simonbengtsson/jsPDF-AutoTable'],
    ['Puppeteer', 'https://pptr.dev/api/puppeteer.pdfoptions'],
    ['jsreport', 'https://jsreport.net/learn/get-started'],
    ['ExcelJS', 'https://github.com/exceljs/exceljs'],
  ],
  rows: [
    [
      'Template',
      'JS document',
      'jsPDF table',
      'HTML + CSS',
      'Studio templates',
      'Worksheet API',
    ],
    [
      'Runtime',
      'Browser or Node.js',
      'Browser or Node.js',
      'Node.js + browser',
      'Node.js service',
      'Browser or Node.js',
    ],
    [
      'Group and sum',
      'Your JS',
      'Your JS',
      'Your page',
      'Template helpers',
      included('Cell formulas'),
    ],
    [
      'Repeat headings',
      included('Header rows'),
      included('Table head'),
      'Print CSS',
      link('Chrome recipe + CSS', 'https://jsreport.net/learn/chrome-pdf'),
      included('Print titles'),
    ],
    [
      'Fit wide tables',
      'Set widths',
      included('Split columns'),
      'Print CSS',
      'Recipe settings',
      included('Fit to page'),
    ],
    [
      'Add a logo',
      included('Image node'),
      'Draw in hook',
      'HTML image',
      included('Assets'),
      included('Sheet image'),
    ],
    [
      'Build a workbook',
      'Pair with XLSX writer',
      'Pair with XLSX writer',
      'Pair with XLSX writer',
      included('XLSX recipe', 'https://jsreport.net/learn/xlsx'),
      included('Multiple sheets'),
    ],
    [
      'Schedule runs',
      'App job',
      'App job',
      'App job',
      included('Scheduler', 'https://jsreport.net/learn/scheduling'),
      'App job',
    ],
  ],
};

export const comparisons = { analytics, designers, generators };
