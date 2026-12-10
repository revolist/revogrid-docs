import { TabulatorFull as Tabulator } from 'tabulator-tables';
import 'tabulator-tables/dist/css/tabulator.min.css';
import * as XLSX from 'xlsx';
import { blank, fields, host, ready } from '../shared';
const grid = new Tabulator(host, {
  height: 500,
  data: blank(),
  dependencies: { XLSX },
  selectableRange: 1,
  clipboard: true,
  clipboardPasteParser: 'range',
  clipboardPasteAction: 'range',
  editTriggerEvent: 'dblclick',
  columns: fields.map((field) => ({
    field,
    title: field,
    editor: 'input',
    width: 140,
  })),
});
ready(
  () => grid.getData(),
  () => grid.download('xlsx', 'tabulator.xlsx'),
);
