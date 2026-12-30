<script setup lang="ts">
import RevoGrid from '@revolist/vue3-datagrid';

const rows = [
  { region: 'EMEA', department: 'Operations', project: 'Warehouse automation' },
  { region: 'EMEA', department: 'Finance', project: 'Treasury reporting' },
  {
    region: 'AMER',
    department: 'Operations',
    project: 'Distribution planning',
  },
];
const columns = [
  { name: 'Region', prop: 'region', size: 120 },
  { name: 'Department', prop: 'department', size: 150 },
  { name: 'Project', prop: 'project', size: 220 },
];
// Core groups flat rows by these fields. Click a group to collapse it.
const grouping = { props: ['region', 'department'], expandedAll: true };
</script>

<template>
  <RevoGrid
    :source="rows"
    :columns="columns"
    :grouping="grouping"
    range
    resize
    style="height: 300px"
  />
</template>
