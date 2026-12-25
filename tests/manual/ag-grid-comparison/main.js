import { defineCustomElements } from '@revolist/revogrid/loader';
import {
  createGrid,
  ModuleRegistry,
  AllCommunityModule,
} from 'ag-grid-community';
const initial = [
  { id: 'o1', name: 'Alpha', amount: 10 },
  { id: 'o2', name: 'Beta', amount: 20 },
  { id: 'o3', name: 'Gamma', amount: 30 },
];
ModuleRegistry.registerModules([AllCommunityModule]);
const ag = createGrid(document.querySelector('#ag'), {
  rowData: structuredClone(initial),
  getRowId: ({ data }) => data.id,
  columnDefs: [
    { field: 'name', editable: true, sortable: true },
    { field: 'amount', editable: true, sortable: true },
  ],
  undoRedoCellEditing: true,
});
await defineCustomElements();
const revo = document.querySelector('#revo');
await revo.componentOnReady();
revo.columns = [
  { prop: 'name', name: 'name', size: 150 },
  { prop: 'amount', name: 'amount', size: 150 },
];
revo.source = structuredClone(initial);
revo.range = true;
window.grids = { revo, ag };
