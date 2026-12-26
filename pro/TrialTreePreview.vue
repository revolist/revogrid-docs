<template>
  <figure class="trial-tree">
    <figcaption class="trial-tree-caption">
      <strong>Tree data</strong>
      <span>Sample project</span>
    </figcaption>
    <ClientOnly>
      <RevoGrid
        class="trial-tree-grid"
        aria-label="Sample project tasks"
        :theme="isDark ? 'darkMaterial' : 'material'"
        :columns="columns"
        :source="rows"
        :plugins="plugins"
        :tree.prop="tree"
        :row-size="40"
        :stretch="true"
        readonly
      />
      <template #fallback>
        <div class="trial-tree-grid" aria-hidden="true"></div>
      </template>
    </ClientOnly>
    <p>Collapse and expand a parent row to see its tasks.</p>
  </figure>
</template>

<script setup lang="ts">
import { useData } from 'vitepress';
import RevoGrid from '@revolist/vue3-datagrid';
import { TreeDataPlugin } from '@revolist/revogrid-pro';
import type { ColumnRegular } from '@revolist/revogrid';
import '@revolist/revogrid-pro/styles.css';

const { isDark } = useData();
const plugins = [TreeDataPlugin];
const tree = { expandedRowIds: new Set(['release', 'operations']) };
const columns: ColumnRegular[] = [
  { prop: 'name', name: 'Task', size: 194, tree: true },
  { prop: 'status', name: 'Status', size: 105 },
];
const rows = [
  {
    id: 'release',
    parentId: null,
    name: 'Release checklist',
    status: 'In progress',
  },
  {
    id: 'contracts',
    parentId: 'release',
    name: 'API contracts',
    status: 'Done',
  },
  {
    id: 'review',
    parentId: 'release',
    name: 'Integration review',
    status: 'In progress',
  },
  { id: 'operations', parentId: null, name: 'Operations', status: 'Planned' },
  {
    id: 'handoff',
    parentId: 'operations',
    name: 'Production handoff',
    status: 'Planned',
  },
];
</script>

<style scoped>
.trial-tree {
  min-width: 0;
  margin: 0;
  overflow: hidden;
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background: var(--vp-c-bg);
  box-shadow: 0 16px 40px rgb(16 19 18 / 10%);
}

.trial-tree-caption {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.3rem 1rem;
  padding: 0.85rem 1rem;
  border-bottom: 1px solid var(--vp-c-divider);
}

.trial-tree-caption span,
.trial-tree p {
  color: var(--vp-c-text-2);
  font-size: 0.82rem;
}

.trial-tree-grid {
  display: block;
  height: 245px;
  width: 100%;
}

.trial-tree p {
  margin: 0;
  border-top: 1px solid var(--vp-c-divider);
  padding: 0.65rem 1rem;
}
</style>
