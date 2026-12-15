---
title: Vue 3 Tree Data Grid
description: Explore the free RevoGrid Vue 3 core tree pattern first, then see how RevoGrid Pro TreeDataPlugin adds expand and collapse controls, sticky parents, and hierarchy-aware behavior.
head:
  - - meta
    - name: keywords
      content: Vue 3 tree data grid, Vue tree table, free Vue tree grid, RevoGrid Vue tree, RevoGrid Vue TreeDataPlugin, expandable rows Vue grid
---

# Vue 3 - Tree Data Grid

<script setup lang="ts">
import { defineAsyncComponent } from 'vue';
import { useData } from 'vitepress';

const { isDark } = useData();
const CoreTreeDemo = defineAsyncComponent(
  () => import('@/demo/vue/vue.core-tree.vue'),
);
const ProTreeDemo = defineAsyncComponent(
  () => import('@revogrid-demos/pro-tree-data/src/tree.vue'),
);
</script>

Start with the free/core tree pattern: flatten parent-child rows into display order, add a `level` field, and render indentation in a Vue cell template.

<div class="example-container" role="region" aria-label="Vue Core Tree demo">
  <ClientOnly>
    <CoreTreeDemo />
  </ClientOnly>
</div>

## Pro Tree Data

RevoGrid Pro adds `TreeDataPlugin` when you need built-in expand and collapse controls, hierarchy-aware row visibility, sticky parent rows, row selection integration, row drag integration, filtering, sorting, and virtualization over advanced tree structures.

<div
  class="example-container vue-pro-tree"
  role="region"
  aria-label="Vue Pro Tree Data demo"
  :data-rv-color-scheme="isDark ? 'dark' : 'light'"
>
  <ClientOnly>
    <ProTreeDemo />
  </ClientOnly>
</div>

Use the full [Vue 3 Tree Data guide](/guide/vue3/tree) for both approaches and the [Advanced Tree Data guide](/guide/tree-data) for the complete Pro tree model.

<style scoped>
.vue-pro-tree {
  height: 560px;
}

.vue-pro-tree :deep(.tree-toolbar) {
  border-bottom: 0;
}
</style>
