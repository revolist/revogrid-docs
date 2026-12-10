import ExcelJS from 'exceljs';
import Handsontable from 'handsontable';
import 'handsontable/styles/handsontable.min.css';
import 'handsontable/styles/ht-theme-main.min.css';
import { blank, fields, host, ready } from '../shared';
const grid = new Handsontable(host, {
  data: blank(),
  columns: fields.map((data) => ({ data, type: 'text' })),
  colHeaders: fields,
  rowHeaders: false,
  height: 500,
  width: 700,
  copyPaste: true,
  themeName: 'ht-theme-main',
  licenseKey: 'non-commercial-and-evaluation',
  exportFile: { engines: { xlsx: ExcelJS } },
});
ready(
  () => grid.getSourceData(),
  () =>
    grid
      .getPlugin('exportFile')
      .downloadFileAsync('xlsx', {
        filename: 'handsontable',
        columnHeaders: true,
      }),
);

window.gridTest.focusFirst = () => {
  grid.selectCell(0, 0);
  grid.listen();
};
