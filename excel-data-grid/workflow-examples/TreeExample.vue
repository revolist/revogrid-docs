<script setup lang="ts">
import RevoGrid from '@revolist/vue3-datagrid';
// TreeDataPlugin is a Pro feature.
import { TreeDataPlugin } from '@revolist/revogrid-pro';
import '@revolist/revogrid-pro/styles.css';

const rows = [
  { id: 'atlas', parentId: null, task: 'Atlas migration', owner: 'H. Ibarra' },
  {
    id: 'data',
    parentId: 'atlas',
    task: 'Data migration',
    owner: 'C. Whitfield',
  },
  {
    id: 'schema',
    parentId: 'data',
    task: 'Schema mapping',
    owner: 'C. Whitfield',
  },
];
const columns = [
  { name: 'Project', prop: 'task', size: 220, tree: true },
  { name: 'Owner', prop: 'owner', size: 150 },
];
const plugins = [TreeDataPlugin];
const tree = {
  idField: 'id',
  parentIdField: 'parentId',
  rootParentId: null,
  expandedRowIds: new Set(['atlas', 'data']),
};
</script>

<template>
  <RevoGrid
    :source="rows"
    :columns="columns"
    :plugins="plugins"
    :tree.prop="tree"
    range
    resize
    style="height: 300px"
  />
</template>
