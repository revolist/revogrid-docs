<script setup lang="ts">
import RevoGrid from '@revolist/vue3-datagrid';
// ColumnDropdown is a Pro editor; other columns use the built-in editor.
import { ColumnDropdown } from '@revolist/revogrid-pro';
import '@revolist/revogrid-pro/styles.css';

const rows = [
  { supplier: 'Meridian Alloys', quantity: 860, status: 'Confirmed' },
  { supplier: 'Kesselring', quantity: 5200, status: 'Pending' },
];
const columns = [
  { name: 'Supplier', prop: 'supplier', size: 180 },
  { name: 'Quantity', prop: 'quantity', size: 110 },
  {
    name: 'Status',
    prop: 'status',
    size: 130,
    columnType: 'status',
    source: ['Confirmed', 'Pending', 'Delayed'],
  },
];
const columnTypes = { status: ColumnDropdown };
</script>

<template>
  <!-- Double-click a cell or start typing; status uses a dropdown. -->
  <RevoGrid
    :source="rows"
    :columns="columns"
    :column-types="columnTypes"
    :row-headers="true"
    range
    resize
    style="height: 300px"
  />
</template>
