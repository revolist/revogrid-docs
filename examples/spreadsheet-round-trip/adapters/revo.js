import { defineCustomElement } from '@revolist/revogrid/standalone/revo-grid.js';
import { ExportExcelPlugin } from '@revolist/revogrid-pro';
import { blank, fields, host, ready } from '../shared';
defineCustomElement();
const grid = document.createElement('revo-grid');
grid.hideAttribution = true;
Object.assign(grid, {
  columns: fields.map((prop) => ({ prop, name: prop })),
  source: blank(),
  range: true,
  plugins: [ExportExcelPlugin],
});
grid.style.height = '100%';
host.append(grid);
ready(
  () => grid.source,
  () =>
    grid.dispatchEvent(
      new CustomEvent('export-excel', {
        detail: { workbookName: 'revo.xlsx', sheetName: 'Data' },
      }),
    ),
);
