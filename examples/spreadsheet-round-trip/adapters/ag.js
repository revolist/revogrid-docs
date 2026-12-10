import { createGrid, ModuleRegistry } from 'ag-grid-community';
import { AllEnterpriseModule } from 'ag-grid-enterprise';
import { blank, fields, host, ready } from '../shared';
ModuleRegistry.registerModules([AllEnterpriseModule]);
const api = createGrid(host, {
  rowData: blank(),
  columnDefs: fields.map((field) => ({
    field,
    editable: true,
    cellDataType: 'text',
  })),
  cellSelection: true,
});
ready(
  () =>
    Array.from({ length: 100 }, (_, i) => api.getDisplayedRowAtIndex(i).data),
  () => api.exportDataAsExcel(),
);
