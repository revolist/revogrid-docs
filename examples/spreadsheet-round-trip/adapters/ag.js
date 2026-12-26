import { createGrid, ModuleRegistry } from 'ag-grid-community';
import { AllEnterpriseModule } from 'ag-grid-enterprise';
import { blank, fields, host, ready } from '../shared';
ModuleRegistry.registerModules([AllEnterpriseModule]);
const typed = location.search === '?typed';
const api = createGrid(host, {
  rowData: blank(),
  columnDefs: fields.map((field) => {
    const column = { field, editable: true, cellDataType: 'text' };
    if (typed && field === 'amount') {
      return { ...column, cellDataType: 'number' };
    }
    if (typed && field === 'date') {
      return { ...column, cellDataType: 'dateString', cellClass: 'excelDate' };
    }
    return column;
  }),
  excelStyles: typed
    ? [
        {
          id: 'excelDate',
          dataType: 'DateTime',
          numberFormat: { format: 'yyyy-mm-dd' },
        },
      ]
    : undefined,
  cellSelection: true,
});
ready(
  () =>
    Array.from({ length: 100 }, (_, i) => api.getDisplayedRowAtIndex(i).data),
  () => api.exportDataAsExcel(),
);
