export const financialIntegrationSteps = [
  {
    id: 'install',
    label: 'Install the packages',
    description:
      'Install your framework wrapper. The command also includes the Pro trial for the full application’s licensed features.',
  },
  {
    id: 'prepare',
    label: 'Prepare the reporting data',
    description:
      'Start with the generated sample journal. Adapt your own journal data and accounting rules for totals, currency translation, and period comparisons.',
  },
  {
    id: 'render',
    label: 'Render the income statement',
    description:
      'Render the prepared rows and columns as a read-only Core statement. Choose React, Vue, Angular, Svelte, or JavaScript.',
  },
];

export const financialIntegrationTabs = [
  {
    id: 'React',
    label: 'React',
    lang: 'tsx',
    filename: 'ProfitAndLoss.tsx',
    package: '@revolist/react-datagrid',
    guide: '/guide/react/',
    code: `import { RevoGrid } from '@revolist/react-datagrid';
import { columns, source } from './profit-loss';

export function ProfitAndLoss() {
  return (
    <RevoGrid
      style={{ height: '360px' }}
      columns={columns}
      source={source}
      readonly
    />
  );
}`,
  },
  {
    id: 'Vue',
    label: 'Vue',
    lang: 'vue',
    filename: 'ProfitAndLoss.vue',
    package: '@revolist/vue3-datagrid',
    guide: '/guide/vue3/',
    code: `<script setup lang="ts">
import RevoGrid from '@revolist/vue3-datagrid';
import { columns, source } from './profit-loss';
</script>

<template>
  <RevoGrid
    style="height: 360px"
    :columns="columns"
    :source="source"
    readonly
  />
</template>`,
  },
  {
    id: 'Angular',
    label: 'Angular',
    lang: 'ts',
    filename: 'profit-and-loss.component.ts',
    package: '@revolist/angular-datagrid',
    guide: '/guide/angular/',
    code: `import { Component } from '@angular/core';
import { RevoGrid } from '@revolist/angular-datagrid';
import { columns, source } from './profit-loss';

@Component({
  selector: 'app-profit-and-loss',
  standalone: true,
  imports: [RevoGrid],
  template: \`
    <revo-grid
      style="height: 360px"
      [columns]="columns"
      [source]="source"
      [readonly]="true"
    />
  \`,
})
export class ProfitAndLoss {
  readonly columns = columns;
  readonly source = source;
}`,
  },
  {
    id: 'Svelte',
    label: 'Svelte',
    lang: 'svelte',
    filename: 'ProfitAndLoss.svelte',
    package: '@revolist/svelte-datagrid',
    guide: '/guide/svelte/',
    code: `<script lang="ts">
  import { RevoGrid } from '@revolist/svelte-datagrid';
  import { columns, source } from './profit-loss';
</script>

<div style="height: 360px">
  <RevoGrid {columns} {source} readonly />
</div>`,
  },
  {
    id: 'JavaScript',
    label: 'JavaScript',
    lang: 'ts',
    filename: 'profit-and-loss.ts',
    package: '@revolist/revogrid',
    guide: '/guide/',
    code: `import { defineCustomElements } from '@revolist/revogrid/loader';
import { columns, source } from './profit-loss';

defineCustomElements();
await customElements.whenDefined('revo-grid');
const grid = document.createElement('revo-grid');
grid.style.height = '360px';
Object.assign(grid, { columns, source, readonly: true });
document.body.append(grid);`,
  },
];

const trialRegistryCommand =
  'npm config set "@revolist:registry=https://trial.rv-grid.com" --location=project';

export const financialTrialTabs = financialIntegrationTabs.map(
  ({ id, label, package: packageName }) => ({
    id,
    label,
    lang: 'sh',
    filename: 'Terminal',
    code: [
      trialRegistryCommand,
      `npm install ${packageName} @revolist/rv-pro-trial`,
    ].join('\n'),
  }),
);
