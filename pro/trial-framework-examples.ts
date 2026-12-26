const trialImports = `import { TreeDataPlugin } from '@revolist/rv-pro-trial';
import '@revolist/rv-pro-trial/styles.css';`;

const gridOptions = `const options = {
  columns: [{ prop: 'name', name: 'Task', tree: true }],
  plugins: [TreeDataPlugin],
  tree: { expandedRowIds: new Set(['project']) },
  source: [
    { id: 'project', parentId: null, name: 'Project' },
    { id: 'review', parentId: 'project', name: 'Review' },
  ],
};`;

export const trialFrameworkExamples = [
  {
    id: 'React',
    label: 'React',
    lang: 'tsx',
    filename: 'TreeGrid.tsx',
    wrapper: '@revolist/react-datagrid',
    code: `import { RevoGrid } from '@revolist/react-datagrid';
${trialImports}

${gridOptions}

export default function TreeGrid() {
  return <RevoGrid {...options} style={{ height: '320px' }} />;
}`,
  },
  {
    id: 'Vue',
    label: 'Vue',
    lang: 'vue',
    filename: 'TreeGrid.vue',
    wrapper: '@revolist/vue3-datagrid',
    code: `<script setup>
import RevoGrid from '@revolist/vue3-datagrid';
${trialImports}

${gridOptions}
</script>

<template>
  <RevoGrid
    style="height: 320px"
    :columns="options.columns"
    :plugins="options.plugins"
    :tree.prop="options.tree"
    :source="options.source"
  />
</template>`,
  },
  {
    id: 'Angular',
    label: 'Angular',
    lang: 'ts',
    filename: 'tree-grid.component.ts',
    wrapper: '@revolist/angular-datagrid',
    code: `import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { RevoGrid } from '@revolist/angular-datagrid';
${trialImports}

${gridOptions}

@Component({
  selector: 'app-tree-grid',
  standalone: true,
  imports: [RevoGrid],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: \`
    <revo-grid
      style="height: 320px"
      [columns]="options.columns"
      [plugins]="options.plugins"
      [tree]="options.tree"
      [source]="options.source"
    />
  \`,
})
export class TreeGrid {
  readonly options = options;
}`,
  },
  {
    id: 'Svelte',
    label: 'Svelte',
    lang: 'svelte',
    filename: 'TreeGrid.svelte',
    wrapper: '@revolist/svelte-datagrid',
    code: `<script>
import { onMount } from 'svelte';
import { RevoGrid } from '@revolist/svelte-datagrid';
${trialImports}

${gridOptions}

let grid;
onMount(() => {
  grid.getWebComponent().tree = options.tree;
});
</script>

<div style="height: 320px">
  <RevoGrid
    bind:this={grid}
    columns={options.columns}
    plugins={options.plugins}
    source={options.source}
  />
</div>`,
  },
  {
    id: 'JavaScript',
    label: 'JavaScript',
    lang: 'js',
    filename: 'main.js',
    code: `import { defineCustomElements } from '@revolist/revogrid/loader';
${trialImports}

${gridOptions}

await defineCustomElements();
const grid = document.createElement('revo-grid');
grid.style.height = '320px';
grid.columns = options.columns;
grid.plugins = options.plugins;
grid.tree = options.tree;
grid.source = options.source;
document.body.append(grid);`,
  },
];
