import { defineCustomElement } from '@revolist/revogrid/standalone/revo-grid.js';
import { WorkbookEditingPlugin } from '@revolist/revogrid-pro';
import ExcelJS from 'exceljs';
import { host } from '../shared';
defineCustomElement();
const grid = document.createElement('revo-grid');
Object.assign(grid, {
  columns: [{ prop: 'original' }],
  source: [{ original: 'Before workbook' }],
  plugins: [WorkbookEditingPlugin],
  range: true,
});
grid.style.height = '100%';
host.append(grid);
window.openWorkbook = async (data) => {
  const plugin = await grid.getPlugin(WorkbookEditingPlugin);
  await plugin.open(
    Uint8Array.from(atob(data), (c) => c.charCodeAt(0)).buffer,
    { exceljs: ExcelJS },
  );
};
window.workbookPlugin = () => grid.getPlugin(WorkbookEditingPlugin);
