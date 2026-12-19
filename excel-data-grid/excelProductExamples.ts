const rowsAndColumns = `const columns = [{ prop: 'account', name: 'Account' },
  { prop: 'revenue', name: 'Revenue' }]

const rows = [
  { account: 'Aurora Capital', revenue: 284000 },
  { account: 'Delphi Trading', revenue: 201900 }
]`;

export const integrationExamples = {
  React: {
    pkg: '@revolist/react-datagrid',
    guide: '/guide/react/',
    filename: 'Workbook.tsx',
    language: 'tsx',
    code: `import { RevoGrid } from '@revolist/react-datagrid'

${rowsAndColumns}

export function Workbook() {
  return (
    <RevoGrid source={rows} columns={columns}
      range rowHeaders />
  )
}`,
  },
  Vue: {
    pkg: '@revolist/vue3-datagrid',
    guide: '/guide/vue3/',
    filename: 'Workbook.vue',
    language: 'vue',
    code: `<script setup>
import VGrid from '@revolist/vue3-datagrid'

${rowsAndColumns}
</script>

<template>
  <VGrid :source="rows" :columns="columns" range row-headers />
</template>`,
  },
  Angular: {
    pkg: '@revolist/angular-datagrid',
    guide: '/guide/angular/',
    filename: 'workbook.component.ts',
    language: 'ts',
    code: `import { Component } from '@angular/core'
import { RevoGrid } from '@revolist/angular-datagrid'

${rowsAndColumns}

@Component({
  selector: 'app-workbook',
  standalone: true,
  imports: [RevoGrid],
  template: \`<revo-grid [source]="rows" [columns]="columns"
    [range]="true" [rowHeaders]="true"></revo-grid>\`
})
export class WorkbookComponent {
  readonly rows = rows
  readonly columns = columns
}`,
  },
  Svelte: {
    pkg: '@revolist/svelte-datagrid',
    guide: '/guide/svelte/',
    filename: 'Workbook.svelte',
    language: 'svelte',
    code: `<script>
  import { RevoGrid } from '@revolist/svelte-datagrid'

  ${rowsAndColumns.replaceAll('\n', '\n  ')}
</script>

<RevoGrid source={rows} {columns} range rowHeaders />`,
  },
  JavaScript: {
    pkg: '@revolist/revogrid',
    guide: '/guide/',
    filename: 'workbook.js',
    language: 'js',
    code: `import { defineCustomElements } from '@revolist/revogrid/loader'

${rowsAndColumns}

// Add <revo-grid></revo-grid> to your HTML first.
defineCustomElements()
const grid = document.querySelector('revo-grid')
Object.assign(grid, { columns, source: rows, range: true, rowHeaders: true })`,
  },
  TypeScript: {
    pkg: '@revolist/revogrid',
    guide: '/guide/ts/',
    filename: 'workbook.ts',
    language: 'ts',
    code: `import type { ColumnRegular } from '@revolist/revogrid'
import { defineCustomElements } from '@revolist/revogrid/loader'

${rowsAndColumns.replace('const columns =', 'const columns: ColumnRegular[] =')}

defineCustomElements()
const grid = document.querySelector<HTMLRevoGridElement>('revo-grid')
if (grid) Object.assign(grid, { columns, source: rows, range: true, rowHeaders: true })`,
  },
} as const;

export const workflowExamples = [
  {
    id: 'copy-paste',
    icon: 'copy',
    title: 'Copy and paste from Excel',
    detail: 'Multi-cell ranges, both directions',
    docsLabel: 'Clipboard docs',
    guide: '/guide/clipboard',
    code: `// Enable cell ranges and use regular Ctrl/Cmd+C and Ctrl/Cmd+V.
grid.range = true
grid.addEventListener('beforepasteapply', (event) => {
  // Inspect event.detail and preventDefault() to reject the paste.
})`,
  },
  {
    id: 'filtering',
    icon: 'filter',
    title: 'Filtering and sorting',
    detail: 'Column filters and multi-sort',
    docsLabel: 'Filtering docs',
    guide: '/guide/filters',
    code: `grid.filter = true
grid.columns = [
  { prop: 'account', name: 'Account', sortable: true },
  { prop: 'region', name: 'Region', sortable: true }
]`,
  },
  {
    id: 'structure',
    icon: 'grid',
    title: 'Rows and columns',
    detail: 'Resize, reorder and pin',
    docsLabel: 'Column docs',
    guide: '/guide/column/order',
    code: `grid.resize = true
grid.canMoveColumns = true
grid.columns = [
  { prop: 'store', name: 'Store', pin: 'colPinStart' },
  { prop: 'orders', name: 'Orders' }
]`,
  },
  {
    id: 'grouping',
    icon: 'box',
    title: 'Grouping',
    detail: 'Collapsible groups with totals',
    docsLabel: 'Grouping docs',
    guide: '/guide/row/grouping',
    code: `grid.grouping = {
  props: ['region', 'department'],
  expandedAll: true
}`,
  },
  {
    id: 'tree',
    icon: 'tree',
    title: 'Tree data',
    detail: 'Parent references from your model',
    docsLabel: 'Tree data docs',
    guide: '/guide/tree-data',
    code: `import { TreeDataPlugin } from '@revolist/revogrid-pro'

grid.plugins = [TreeDataPlugin]
grid.tree = { idField: 'id', parentIdField: 'parentId', rootParentId: null }
grid.source = [
  { id: 'operations', parentId: null, name: 'Operations' },
  { id: 'planning', parentId: 'operations', name: 'Planning' }
]`,
  },
  {
    id: 'remote-data',
    icon: 'server',
    title: 'Remote data',
    detail: 'Server-side filtering, sorting and paging',
    docsLabel: 'Server data docs',
    guide: '/guide/server-side-data',
    code: `// Supply a page of records from your API to the grid.
async function updatePage(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Could not load the next page')
  grid.source = await response.json()
}`,
  },
  {
    id: 'editing',
    icon: 'edit',
    title: 'Editing',
    detail: 'Cell editors and keyboard controls',
    docsLabel: 'Editing docs',
    guide: '/guide/editing',
    code: `grid.readonly = false
grid.addEventListener('afteredit', (event) => {
  // Save the edit to your application store.
  console.log(event.detail)
})`,
  },
] as const;
