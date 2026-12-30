<script setup lang="ts">
import RevoGrid from '@revolist/vue3-datagrid';
// Pro preserves supported cell formatting when copying to and from Excel.
import { DataGridFormattingPlugin } from '@revolist/revogrid-pro';
import '@revolist/revogrid-pro/styles.css';

const columns = [
  { name: 'Product', prop: 'product', size: 180 },
  { name: 'Channel', prop: 'channel', size: 120 },
  { name: 'Units', prop: 'units', size: 100 },
];
const rows = [
  { product: 'Aurora 120', channel: 'Direct', units: 12 },
  { product: 'Helios Pro', channel: 'Partner', units: 10 },
];
const plugins = [DataGridFormattingPlugin];
</script>

<template>
  <!-- Select a range, then use Copy/Paste to exchange cells with Excel. -->
  <RevoGrid
    :source="rows"
    :columns="columns"
    :plugins="plugins"
    range
    style="height: 300px"
  />
</template>
