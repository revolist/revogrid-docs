<template>
  <DeveloperIntegration
    id="developers"
    v-model="activeFramework"
    title="Add a spreadsheet to your app in five minutes"
    description="One grid core with typed wrappers for each framework. Start with rows and columns, add spreadsheet modules as the product grows."
    :steps="steps"
    :tabs="tabs"
    :secondary-link="{ href: '/guide/cell/formula', label: 'Formula guide' }"
  >
    <template #after>
      <div class="integration__extensions">
        <a
          v-for="extension in content.extensions"
          :key="extension.title"
          :href="extensionLink(extension.href)"
        >
          <FontAwesomeSvgIcon :name="extension.icon" /><strong>{{
            extension.title
          }}</strong>
          <p>{{ extension.detail }}</p>
        </a>
      </div>
    </template>
  </DeveloperIntegration>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import DeveloperIntegration from '../.vitepress/theme/home-v2/DeveloperIntegration.vue';
import FontAwesomeSvgIcon from '../.vitepress/theme/home-v2/FontAwesomeSvgIcon.vue';
import type { ExcelLandingContent } from './excelLandingContent';

defineProps<{ content: ExcelLandingContent['developer'] }>();

const steps = [
  {
    id: 'install',
    label: 'Install the package',
    description: 'Install your framework package and the Pro trial.',
  },
  {
    id: 'render',
    label: 'Render the grid',
    description:
      'Pass your rows and columns. Editing, selection and clipboard work at once.',
  },
  {
    id: 'modules',
    label: 'Add Pro modules',
    description:
      'Add formulas and history to your grid. No license key is required during the trial.',
  },
];
const tabs = [
  {
    id: 'React',
    label: 'React',
    lang: 'tsx',
    filename: 'Workbook.tsx',
    package: '@revolist/react-datagrid',
    guide: '/guide/react/',
    code: `import { RevoGrid } from '@revolist/react-datagrid'
import { FormulaPlugin, HistoryPlugin } from '@revolist/rv-pro-trial'
import '@revolist/rv-pro-trial/styles.css'

const plugins = [FormulaPlugin, HistoryPlugin]

export function Workbook({ rows, columns }) {
  return (
    <RevoGrid
      source={rows}
      columns={columns}
      plugins={plugins}
      range
      rowHeaders
    />
  )
}`,
  },
  {
    id: 'Vue',
    label: 'Vue',
    lang: 'vue',
    filename: 'Workbook.vue',
    package: '@revolist/vue3-datagrid',
    guide: '/guide/vue3/',
    code: `<script setup>
import VGrid from '@revolist/vue3-datagrid'
import { FormulaPlugin, HistoryPlugin } from '@revolist/rv-pro-trial'
import '@revolist/rv-pro-trial/styles.css'

defineProps(['rows', 'columns'])
const plugins = [FormulaPlugin, HistoryPlugin]
<\/script>

<template>
  <VGrid :source="rows" :columns="columns"
    :plugins="plugins" range row-headers />
</template>`,
  },
  {
    id: 'Angular',
    label: 'Angular',
    lang: 'ts',
    filename: 'workbook.component.ts',
    package: '@revolist/angular-datagrid',
    guide: '/guide/angular/',
    code: `import { Component, Input } from '@angular/core'
import { RevoGrid } from '@revolist/angular-datagrid'
import { FormulaPlugin, HistoryPlugin } from '@revolist/rv-pro-trial'
import '@revolist/rv-pro-trial/styles.css'

@Component({
  selector: 'app-workbook', standalone: true,
  imports: [RevoGrid],
  template: \`<revo-grid [source]="rows" [columns]="columns"
    [plugins]="plugins" [range]="true" [rowHeaders]="true" />\`
})
export class WorkbookComponent {
  @Input() rows = []
  @Input() columns = []
  plugins = [FormulaPlugin, HistoryPlugin]
}`,
  },
  {
    id: 'Svelte',
    label: 'Svelte',
    lang: 'svelte',
    filename: 'Workbook.svelte',
    package: '@revolist/svelte-datagrid',
    guide: '/guide/svelte/',
    code: `<script>
  import { RevoGrid } from '@revolist/svelte-datagrid'
  import { FormulaPlugin, HistoryPlugin } from '@revolist/rv-pro-trial'
import '@revolist/rv-pro-trial/styles.css'

  let { rows, columns } = $props()
  const plugins = [FormulaPlugin, HistoryPlugin]
<\/script>

<RevoGrid source={rows} {columns} {plugins} range rowHeaders />`,
  },
  {
    id: 'JavaScript',
    label: 'JavaScript',
    lang: 'js',
    filename: 'workbook.js',
    package: '@revolist/revogrid',
    guide: '/guide/',
    code: `import { defineCustomElements } from '@revolist/revogrid/loader'
import { FormulaPlugin, HistoryPlugin } from '@revolist/rv-pro-trial'
import '@revolist/rv-pro-trial/styles.css'

defineCustomElements()
const grid = document.querySelector('revo-grid')
grid.source = rows
grid.columns = columns
grid.plugins = [FormulaPlugin, HistoryPlugin]
grid.range = true
grid.rowHeaders = true`,
  },
];
const activeFramework = ref('React');
const frameworkGuidePaths: Record<string, string> = {
  React: 'react',
  Vue: 'vue3',
  Angular: 'angular',
  Svelte: 'svelte',
};
function extensionLink(href: string) {
  const framework = frameworkGuidePaths[activeFramework.value];
  if (!framework) return href;
  if (href === '/guide/column/cell.template')
    return `/guide/${framework}/renderer`;
  if (href === '/guide/cell/editor') return `/guide/${framework}/editor`;
  if (href === '/guide/events-guide' && framework !== 'svelte')
    return `/guide/${framework}/#event-handling`;
  return href;
}
</script>

<style scoped>
.integration__extensions {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin-top: 64px;
  border: 1px solid var(--xl-line);
  border-radius: 16px;
  overflow: hidden;
  background: var(--xl-surface);
}
.integration__extensions a {
  padding: 24px;
  border-right: 1px solid var(--xl-line);
}
.integration__extensions a:last-child {
  border-right: 0;
}
.integration__extensions a:hover {
  background: var(--xl-soft);
}
.integration__extensions a:focus-visible {
  outline: 2px solid var(--xl-accent);
  outline-offset: -3px;
}
.integration__extensions :deep(svg) {
  width: 20px;
  height: 20px;
  color: var(--xl-accent);
}
.integration__extensions strong {
  display: block;
  margin-top: 14px;
  font-size: 15px;
}
.integration__extensions p {
  margin: 4px 0 0;
  color: var(--xl-muted);
  font-size: 14px;
  line-height: 22px;
}
@media (max-width: 900px) {
  .integration__extensions {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
