<script setup lang="ts">
import RevoGrid from '@revolist/vue3-datagrid';
// Pro enables dragging rows with a row-header handle.
import {
  RowHeaderPlugin,
  RowOrderPlugin,
  rowHeaders,
} from '@revolist/revogrid-pro';
import '@revolist/revogrid-pro/styles.css';

const rows = [
  { store: 'Oslo Storgata', format: 'Flagship', sales: 4210 },
  { store: 'Bergen Torget', format: 'Standard', sales: 2180 },
];
const columns = [
  { name: 'Store', prop: 'store', size: 180, pin: 'colPinStart' },
  { name: 'Format', prop: 'format', size: 120 },
  { name: 'Sales', prop: 'sales', size: 100 },
];
const plugins = [RowHeaderPlugin, RowOrderPlugin];
const headers = rowHeaders({ rowDrag: true });
const rowOrder = { prop: 'store', preview: 'compact' };
</script>

<template>
  <!-- Drag column headers to reorder; resize them by dragging their edges. -->
  <RevoGrid
    :source="rows"
    :columns="columns"
    :plugins="plugins"
    :row-headers="headers"
    :row-order.prop="rowOrder"
    :can-move-columns="true"
    range
    resize
    style="height: 300px"
  />
</template>
