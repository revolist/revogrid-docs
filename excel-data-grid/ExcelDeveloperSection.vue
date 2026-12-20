<template>
  <section
    id="developers"
    class="integration"
    aria-labelledby="developers-title"
  >
    <div class="integration__inner">
      <div class="integration__layout">
        <div class="integration__copy">
          <span class="integration__eyebrow">Developer integration</span>
          <h2 id="developers-title">
            Add a spreadsheet to your app in five minutes
          </h2>
          <p>
            One grid core with typed wrappers for each framework. Start with
            rows and columns, add spreadsheet modules as the product grows.
          </p>
          <ClientOnly>
            <Stepper
              class="integration__steps"
              label="Getting started"
              orientation="vertical"
              :step="0"
              :steps="steps"
            >
              <template #stepDetails="{ index }">
                <div v-if="index === 0" class="integration__install-steps">
                  <div
                    v-for="command in installCommands"
                    :key="command.id"
                    class="integration__command-group"
                  >
                    <span class="integration__command-label">{{
                      command.label
                    }}</span>
                    <div class="integration__install">
                      <span class="integration__prompt" aria-hidden="true"
                        >$</span
                      >
                      <code
                        :class="
                          command.id === 'packages'
                            ? 'excel-install-line'
                            : 'excel-registry-line'
                        "
                        >{{ command.value }}</code
                      >
                      <button
                        type="button"
                        class="integration__copy-install"
                        :aria-label="
                          copied === command.id
                            ? 'Copied'
                            : `Copy ${command.label.toLowerCase()} command`
                        "
                        :title="
                          copied === command.id ? 'Copied' : 'Copy command'
                        "
                        @click="copyInstall(command.id, command.value)"
                      >
                        <FontAwesomeSvgIcon
                          :name="copied === command.id ? 'check' : 'copy'"
                        />
                      </button>
                    </div>
                  </div>
                  <a class="integration__trial-link" href="/trial"
                    >Trial setup details →</a
                  >
                  <span class="integration__copy-status" role="status">{{
                    copied ? 'Command copied' : ''
                  }}</span>
                </div>
              </template>
            </Stepper>
          </ClientOnly>
          <div class="integration__links">
            <ProDocButton :href="activeGuide" variant="secondary" arrow
              >Getting started guide</ProDocButton
            >
            <ProDocButton href="/guide/cell/formula" variant="secondary" arrow
              >Formula guide</ProDocButton
            >
          </div>
        </div>
        <SharedCodePanel
          v-model="activeFramework"
          class="excel-code-panel__sample"
          :tabs="tabs"
        />
      </div>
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
    </div>
  </section>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue';
import { Stepper } from '@revolist/ui/vue';
import ProDocButton from '../pro/ProDocButton.vue';
import '@revolist/ui/styles.css';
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
import SharedCodePanel from '../.vitepress/theme/home-v2/SharedCodePanel.vue';
import FontAwesomeSvgIcon from '../.vitepress/theme/home-v2/FontAwesomeSvgIcon.vue';
import type { ExcelLandingContent } from './excelLandingContent';
defineProps<{ content: ExcelLandingContent['developer'] }>();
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
const active = computed(
  () => tabs.find((tab) => tab.id === activeFramework.value) ?? tabs[0],
);
const activePackage = computed(() => active.value.package);
const installCommands = computed(() => [
  {
    id: 'registry',
    label: '1. Set the trial registry',
    value:
      'npm config set @revolist:registry \\\n  https://trial.rv-grid.com \\\n  --location=project',
  },
  {
    id: 'packages',
    label: '2. Install the packages',
    value: `pnpm add \\\n  ${activePackage.value} \\\n  @revolist/rv-pro-trial`,
  },
]);
const copied = ref('');
async function copyInstall(id: string, value: string) {
  try {
    await navigator.clipboard.writeText(value);
    copied.value = id;
    window.setTimeout(() => {
      if (copied.value === id) copied.value = '';
    }, 1400);
  } catch {
    copied.value = '';
  }
}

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
const activeGuide = computed(() => active.value.guide);
</script>
<style scoped>
.integration {
  background: var(--xl-bg);
  color: var(--xl-text);
}
.integration__inner {
  max-width: 1200px;
  margin: auto;
  padding: 104px 40px;
}
.integration__layout {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 64px;
  align-items: start;
}
.integration__eyebrow {
  color: var(--xl-accent);
  font: 13px var(--vp-font-family-mono);
}
.integration h2 {
  margin: 10px 0 12px;
  font-size: 36px;
  line-height: 44px;
  letter-spacing: -0.7px;
  font-weight: 500;
}
.integration__copy > p {
  margin: 0 0 40px;
  font-size: 16px;
  line-height: 26px;
  color: var(--xl-muted);
}
/* Keep VitePress typography and list rules from changing the UI stepper. */
.integration__copy :deep(.rv-stepper) {
  --rv-ui-accent: var(--xl-accent-strong);
  --rv-ui-text: var(--xl-text);
  --rv-ui-text-muted: var(--xl-muted);
  --rv-ui-surface: var(--xl-surface);
  --rv-ui-border-strong: var(--xl-line);
  --rv-stepper-marker-size: 32px;
  --rv-stepper-inset: 0px;
}
.integration__copy
  :deep(.rv-stepper[data-orientation='vertical'] .rv-stepper-list > li > span) {
  align-items: flex-start;
  gap: 18px;
}
.integration__copy
  :deep(.rv-stepper-list > li[data-state='upcoming'] .rv-stepper-number) {
  background: var(--xl-surface);
  border-color: var(--xl-accent);
  color: var(--xl-accent);
}
.integration__copy :deep(.rv-stepper-list > li:not(:last-child)::after) {
  background: var(--xl-line);
}
.integration__copy :deep(.rv-stepper [data-part='title']) {
  color: var(--xl-text);
  font-size: 16px;
  font-weight: 600;
  line-height: 32px;
}
.integration__copy :deep(.rv-stepper [data-part='description']) {
  color: var(--xl-muted);
  font-size: 14px;
  line-height: 22px;
}
.integration__copy :deep(.rv-stepper-step-details) {
  padding-inline-start: 50px !important;
}

.integration__copy :deep(.rv-stepper-list) {
  list-style: none;
  margin: 0;
  padding: 0;
}
.integration__copy :deep(.rv-stepper-list > li) {
  list-style: none;
  margin: 0;
}
.integration__install-steps {
  margin-top: 12px;
  min-width: 0;
}
.integration__command-group + .integration__command-group {
  margin-top: 12px;
}
.integration__command-label {
  display: block;
  color: var(--xl-muted);
  font-size: 12px;
  font-weight: 500;
}
.integration__install {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  max-width: 100%;
  margin-top: 5px;
  padding: 8px 10px;
  border: 0;
  border-radius: 6px;
  background: var(--xl-soft);
  font: 12px/1.5 var(--vp-font-family-mono);
}
.integration__prompt {
  color: var(--xl-accent);
  font-weight: 600;
}
.integration__copy :deep(.excel-install-line),
.integration__copy :deep(.excel-registry-line) {
  min-width: 0;
  flex: 1 1 auto;
  white-space: pre;
  overflow-x: auto;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: var(--xl-text);
  overflow-wrap: anywhere;
  font: inherit;
}
.integration__trial-link {
  display: inline-block;
  margin-top: 10px;
  color: var(--xl-accent);
  font-size: 12px;
  text-decoration: underline;
}
.integration__copy-install {
  flex: none;
  display: inline-grid;
  place-items: center;
  padding: 2px;
  border: 0;
  background: transparent;
  color: var(--xl-muted);
  cursor: pointer;
}
.integration__copy-install:hover {
  color: var(--xl-accent);
}
.integration__copy-install:focus-visible {
  outline: 2px solid var(--xl-accent);
  outline-offset: 3px;
}
.integration__copy-install :deep(svg) {
  width: 14px;
  height: 14px;
}
.integration__copy-status {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.integration__links {
  display: flex;
  flex-wrap: wrap;
  gap: 22px;
  margin-top: 8px;
}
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
  .integration__layout {
    grid-template-columns: minmax(0, 1fr);
    gap: 40px;
  }
  .integration__extensions {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 600px) {
  .integration__inner {
    padding: 64px 16px;
  }
  .integration h2 {
    font-size: 30px;
    line-height: 38px;
  }
}
</style>
