import { defineCustomElement } from '@revolist/revogrid/standalone/revo-grid.js';
import { ExportExcelPlugin } from '@revolist/revogrid-pro';
import { blank, fields, host, ready } from '../shared';
defineCustomElement();
const typed = location.search === '?typed';
const columns = fields.map((prop) => {
  const column = { prop, name: prop };
  if (typed && prop === 'date') {
    column.excelExport = {
      cellProperties: () => ({ format: 'yyyy-mm-dd' }),
    };
  }
  return column;
});
const rows = blank();
if (typed) {
  for (const row of rows) {
    row.amount = null;
    row.date = null;
  }
}
const grid = document.createElement('revo-grid');
grid.hideAttribution = true;
Object.assign(grid, {
  columns,
  source: rows,
  range: true,
  plugins: [ExportExcelPlugin],
});
if (typed) {
  grid.addEventListener('beforerangeedit', ({ detail }) => {
    for (const cells of Object.values(detail.data)) {
      if ('amount' in cells) cells.amount = Number(cells.amount);
      if ('date' in cells) cells.date = new Date(cells.date + 'T00:00:00Z');
    }
  });
}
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
