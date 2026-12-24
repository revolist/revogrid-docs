<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { getDemoPageConfig } from '../../demoPageLayout';
import { closeIcon } from '@revolist/revogrid-pro';
import {
  Badge as UiBadge,
  Button as UiButton,
  IconButton as UiIconButton,
  SvgIcon as UiSvgIcon,
} from '@revolist/ui/vue';
import type { ReportId } from './report-state';

type WorkspaceGuide = {
  description: string;
  capabilities: readonly (readonly [string, string, string])[];
  example: string;
};

const statementGuide: WorkspaceGuide = {
  description:
    'RevoGrid renders the statement and cell selection. The finance model derives balances, movements, and drill-through from the ledger.',
  capabilities: [
    ['Hierarchy controls', 'renderGroupCell', 'RevoGrid Pro'],
    ['Selection charts', 'GridChartsPlugin', 'Charts'],
    ['Visible report XLSX', 'ExportExcelPlugin', 'RevoGrid Pro'],
    [
      'Period rules and reconciliation',
      'model.report / model.drill',
      'Application',
    ],
  ],
  example: [
    "import { ExportExcelPlugin } from '@revolist/revogrid-pro';",
    "import { GridChartsPlugin } from '@revolist/charts/grid';",
    '',
    'const plugins = [ExportExcelPlugin, GridChartsPlugin];',
  ].join('\n'),
};

const guides: Record<ReportId, WorkspaceGuide> = {
  'profit-loss': statementGuide,
  'balance-sheet': statementGuide,
  'cash-flow': statementGuide,
  'budget-forecast': {
    description:
      'The editable workspace validates a complete change before applying it to the scenario. Overrides are keyed by legal entity, account, and month.',
    capabilities: [
      ['Spreadsheet clipboard', 'ClipboardPlugin', 'RevoGrid Pro'],
      ['Named formula evaluation', 'evaluateRawValuesFormula', 'RevoGrid Pro'],
      [
        'Linked scenario updates and history',
        'changeConsolidatedPlan / historyFor',
        'Application',
      ],
    ],
    example: [
      "import { ClipboardPlugin } from '@revolist/revogrid-pro';",
      '',
      'const plugins = [ClipboardPlugin];',
    ].join('\n'),
  },
  'pivot-analysis': {
    description:
      'RevoGrid Pivot aggregates period-scoped facts. The linked chart follows changes to the pivot configuration.',
    capabilities: [
      ['Dimensions, measures, and fields', 'PivotPlugin', 'Pivot'],
      ['Linked charts', 'PivotChartsPlugin', 'Pivot'],
      ['Contributing monthly facts', 'loadPivotDrilldown', 'Pivot'],
    ],
    example: [
      "import { PivotPlugin, PivotChartsPlugin } from '@revolist/pivot';",
      '',
      'const plugins = [PivotPlugin, PivotChartsPlugin];',
    ].join('\n'),
  },
  'general-ledger': {
    description:
      'The reconciled ledger uses posted journal lines. The large-data workspace asks a browser provider for bounded windows from a deterministic projection.',
    capabilities: [
      ['Windowed transaction loading', 'InfinityScrollPlugin', 'RevoGrid Pro'],
      [
        'Book filters and column controls',
        'AdvanceFilterPlugin / ColumnDialogPlugin',
        'RevoGrid Pro',
      ],
      ['Saved Ledger layouts', 'GridStatePlugin', 'RevoGrid Pro'],
      ['Account scope and balancing', 'createLedgerProjection', 'Application'],
    ],
    example: [
      "import { GridStatePlugin, InfinityScrollPlugin } from '@revolist/revogrid-pro';",
      '',
      'const plugins = [InfinityScrollPlugin, GridStatePlugin];',
    ].join('\n'),
  },
  'period-close': {
    description:
      'The close table compresses the timeline to working days. The calendar uses Gantt for the same tasks on a continuous date axis.',
    capabilities: [
      ['Working-day task grid', 'RevoGrid', 'Core'],
      ['Calendar timeline', 'GanttPlugin', 'Gantt'],
      ['Checklist and milestones', 'PeriodCloseWorkspace', 'Application'],
    ],
    example: [
      "import { GanttPlugin } from '@revolist/gantt';",
      '',
      'const plugins = [GanttPlugin];',
    ].join('\n'),
  },
};

const props = defineProps<{ report: ReportId; title: string }>();
const emit = defineEmits<{ close: []; sales: [] }>();
const panel = ref<HTMLElement>();
const guide = computed(() => guides[props.report]);
const trialInstall = [
  'npm config set "@revolist:registry=https://trial.rv-grid.com" --location=project',
  'npm install @revolist/vue3-datagrid @revolist/rv-pro-trial',
].join('\n');
onMounted(() => panel.value?.focus());
</script>

<template>
  <section
    ref="panel"
    class="fr-built"
    aria-label="How it’s built"
    tabindex="-1"
    @keydown.esc.prevent.stop="emit('close')"
  >
    <header class="fr-built-header">
      <strong>{{ title }}</strong>
      <UiIconButton
        size="compact"
        variant="ghost"
        label="Close implementation details"
        title="Close implementation details"
        @click="emit('close')"
        ><UiSvgIcon :svg="closeIcon" :size="14"
      /></UiIconButton>
    </header>
    <p>{{ guide.description }}</p>
    <dl class="fr-workspace-capabilities">
      <div
        v-for="[workflow, api, edition] in guide.capabilities"
        :key="workflow"
      >
        <dt>{{ workflow }}</dt>
        <dd>
          <code>{{ api }}</code>
        </dd>
        <dd>
          <UiBadge variant="neutral" shape="rounded">{{ edition }}</UiBadge>
        </dd>
      </div>
      <div>
        <dt>Shared report navigation</dt>
        <dd><code>defineWorksheetTabs</code></dd>
        <dd>
          <UiBadge variant="neutral" shape="rounded">RevoGrid Pro</UiBadge>
        </dd>
      </div>
    </dl>
    <strong>Install the trial</strong>
    <pre
      class="fr-workspace-example fr-trial-command"
    ><code>{{ trialInstall }}</code></pre>
    <strong>Showcase plugin configuration</strong>
    <pre class="fr-workspace-example"><code>{{ guide.example }}</code></pre>
    <footer class="fr-built-links">
      <UiButton
        class="fr-trial-cta"
        size="compact"
        variant="primary"
        href="/trial"
        >Start free trial</UiButton
      >
      <a href="/financial-reporting">Implementation guide</a>
      <a :href="getDemoPageConfig('financial-reporting').implementationUrl"
        >View source</a
      >
      <a href="/guide/">View documentation</a>
      <a
        href="mailto:contact@revolist.eu?subject=RevoGrid%20enterprise%20review"
        @click="emit('sales')"
        >Contact sales</a
      >
    </footer>
  </section>
</template>

<style scoped>
.fr-workspace-capabilities {
  display: grid;
  margin: 0;
  gap: 6px;
}
.fr-workspace-capabilities > div {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 2px 6px;
  padding-bottom: 6px;
  border-bottom: 1px solid var(--fr-line);
}
.fr-workspace-capabilities dt {
  grid-column: 1 / -1;
}
.fr-workspace-capabilities dd {
  margin: 0;
  min-width: 0;
  overflow-wrap: anywhere;
}
.fr-workspace-example {
  margin: 0;
  overflow: auto;
  flex: none;
  padding: 8px;
  background: var(--fr-sheet);
  font-size: 11px;
}
.fr-trial-command {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.fr-built-links {
  align-items: center;
  flex: none;
}
.fr-built-links :deep(.fr-trial-cta) {
  color: var(--rv-ui-accent-fg);
  text-decoration: none;
}
</style>
