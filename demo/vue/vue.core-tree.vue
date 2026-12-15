<script setup lang="ts">
import { VGrid, type ColumnRegular } from '@revolist/vue3-datagrid';
import { useData } from 'vitepress';

interface TreeNode {
  name: string;
  children?: TreeNode[];
}

interface TreeRow {
  name: string;
  level: number;
}

const { isDark } = useData();
const teams: TreeNode[] = [
  { name: 'Marketing', children: [{ name: 'Campaigns' }, { name: 'Events' }] },
  {
    name: 'Engineering',
    children: [
      { name: 'Platform', children: [{ name: 'Infrastructure' }] },
      { name: 'Applications' },
    ],
  },
];

function flattenTree(nodes: TreeNode[], level = 0): TreeRow[] {
  return nodes.flatMap(({ name, children }) => [
    { name, level },
    ...flattenTree(children ?? [], level + 1),
  ]);
}

const rows = flattenTree(teams);
const columns: ColumnRegular[] = [
  {
    prop: 'name',
    name: 'Team',
    size: 210,
    cellTemplate: (h, { model, value }) =>
      h(
        'span',
        { style: { paddingInlineStart: `${model.level * 20}px` } },
        value,
      ),
  },
  { prop: 'level', name: 'Level', size: 80 },
];
</script>

<template>
  <VGrid
    :columns="columns"
    :source="rows"
    :theme="isDark ? 'darkCompact' : 'compact'"
    readonly
    hide-attribution
    style="height: 320px"
  />
</template>
