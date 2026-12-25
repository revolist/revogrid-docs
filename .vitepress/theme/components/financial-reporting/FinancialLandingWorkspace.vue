<script setup lang="ts">
import { computed, defineAsyncComponent, ref, shallowRef } from 'vue';
import FinancialReportLoader from './FinancialReportLoader.vue';
import { useData } from 'vitepress';
import { useElementSize, useIntersectionObserver } from '@vueuse/core';
import type { ColumnRegular } from '@revolist/revogrid';
import type { CloseStatus } from './close-schedule';
import type { Currency, createFinancialModel } from './finance';
import { ENTITIES, formatValue, makePeriods } from './finance';
import FinancialSelect from './FinancialSelect.vue';
import FinancialLandingGrid from './FinancialLandingGrid.vue';
import {
  landingAmountColumn,
  landingRowClasses,
  landingVariance,
} from './landing-grid-columns';
import { createLedgerWorkspaceState } from './ledger/ledger-workspace-state';
import { makeStatementBridge } from './statement-bridge';

const Bridge = defineAsyncComponent(() => import('./StatementBridge.vue'));
const Pivot = defineAsyncComponent(() => import('./PivotWorkspace.vue'));
const Ledger = defineAsyncComponent(() => import('./LedgerWorkspace.vue'));
const PeriodClose = defineAsyncComponent(
  () => import('./PeriodCloseWorkspace.vue'),
);

const props = defineProps<{
  kind: 'bridge' | 'pivot' | 'ledger' | 'currency' | 'close';
  model: ReturnType<typeof createFinancialModel>;
}>();
const { isDark } = useData();
const root = ref<HTMLElement>();
const { width } = useElementSize(root);
const started = ref(false);
const { stop } = useIntersectionObserver(
  root,
  ([entry]) => {
    if (!entry?.isIntersecting) return;
    started.value = true;
    stop();
  },
  { rootMargin: '400px' },
);

const quarter = makePeriods('quarterly', 2026)[1];
const options = { currency: 'USD', comparison: 'budget' } as const;
const quarterChoice = ref('q2');
const quarterOptions = makePeriods('quarterly', 2026)
  .slice(0, 2)
  .map(({ id, label }) => ({ value: id, label }));
const [q1, q2] = makePeriods('quarterly', 2026);
const bridgePeriod = computed(() => (quarterChoice.value === 'q1' ? q1 : q2));
const bridgeData = computed(() => {
  const period = bridgePeriod.value;
  const rows = props.model.report('profit-loss', [period], options);
  return makeStatementBridge(rows, period.id, 'variance', 'Budget', 'ebitda');
});
const ledger = shallowRef<ReturnType<typeof createLedgerWorkspaceState>>({
  ...createLedgerWorkspaceState(),
  dataset: 1_000_000,
});
const entityIds = ENTITIES.map(({ id }) => id);
const closeOverrides = ref<Record<string, CloseStatus>>({});

const currency = ref<Currency>('USD');
const currencies: Currency[] = ['USD', 'EUR', 'GBP'];
const currencyOptions = currencies.map((value) => ({ value, label: value }));
const currencyColumns: ColumnRegular[] = [
  {
    prop: 'entity',
    name: 'Entity',
    size: 155,
    cellProperties: ({ model }) => ({ class: landingRowClasses(model.kind) }),
  },
  landingAmountColumn('actual', 'Actual', 114),
  landingAmountColumn('prior', 'Prior year', 114),
  landingAmountColumn('change', 'Change', 105),
];
const currencySource = computed(() => {
  const scopes: { name: string; entities: string[] }[] = ENTITIES.map(
    ({ id, name }) => ({ name, entities: [id] }),
  );
  scopes.push({ name: 'Group', entities: [] });
  return scopes.map(({ name, entities }) => {
    const rows = props.model.report('profit-loss', [quarter], {
      currency: currency.value,
      comparison: 'previous-year',
      entities,
    });
    const revenue = rows.find(({ id }) => id === 'revenue')!.cells[quarter.id];
    const format = (value: number | null) =>
      formatValue(value, { currency: currency.value, scale: 'thousands' });
    return {
      entity: name,
      kind: entities.length ? 'account' : 'calculated',
      actual: format(revenue.actual),
      prior: format(revenue.comparison),
      change: format(revenue.variance),
      ...landingVariance(revenue.favorable, revenue.variancePercent),
    };
  });
});

const links = {
  bridge: [
    'Investigate an EBITDA variance',
    'report=profit-loss&workflow=ebitda-bridge',
  ],
  pivot: ['Open Pivot analysis', 'report=pivot-analysis'],
  ledger: [
    'Look up a posting in the General Ledger',
    'report=general-ledger&workflow=million-ledger',
  ],
  currency: ['Compare reporting currencies', 'report=profit-loss'],
  close: ['Review period close', 'report=period-close'],
} as const;
</script>

<template>
  <div ref="root" class="fr-landing-workspace vp-raw">
    <div
      class="fr-app workbook-typography fr-landing-workspace-body"
      :class="`fr-landing-workspace--${kind}`"
      :data-rv-color-scheme="isDark ? 'dark' : 'light'"
    >
      <div v-if="kind === 'bridge'" class="fr-landing-workspace-controls">
        <span>Reporting period</span>
        <FinancialSelect
          v-model="quarterChoice"
          label="Reporting period"
          :source="quarterOptions"
        />
      </div>
      <template v-if="kind === 'currency'">
        <div class="fr-landing-workspace-controls">
          <span>Q2 revenue · thousands</span>
          <FinancialSelect
            v-model="currency"
            label="Revenue currency"
            :source="currencyOptions"
          />
        </div>
        <FinancialLandingGrid
          label="Revenue by reporting currency"
          :columns="currencyColumns"
          :source="currencySource"
          :height="234"
          fit
        />
      </template>
      <Suspense v-else-if="started">
        <Bridge
          v-if="kind === 'bridge'"
          title="EBITDA variance bridge"
          :period="bridgePeriod.label"
          currency="USD"
          kind="variance"
          standalone
          :data="bridgeData"
          :dark="isDark"
        />
        <Pivot
          v-else-if="kind === 'pivot' && width > 0"
          :model="model"
          :options="options"
          :fiscal-year="2026"
          :dark="isDark"
          :compact="width < 700"
        />
        <Ledger
          v-else-if="kind === 'ledger'"
          v-model="ledger"
          :model="model"
          :options="options"
          :dark="isDark"
        />
        <PeriodClose
          v-else-if="kind === 'close'"
          v-model:overrides="closeOverrides"
          :entities="entityIds"
          :year="2026"
          :dark="isDark"
        />
        <template #fallback>
          <FinancialReportLoader label="Loading report…" />
        </template>
      </Suspense>
    </div>
    <footer>
      <a :href="`/demo/financial-reporting?${links[kind][1]}`">
        {{ links[kind][0] }}
      </a>
    </footer>
  </div>
</template>

<style scoped>
.fr-landing-workspace {
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--rg-border);
  border-radius: 14px;
  background: var(--rg-bg);
}
.fr-landing-workspace .fr-landing-workspace-body {
  height: 465px;
  min-height: 0;
  padding: 0;
  gap: 0;
  background: var(--fr-surface);
}
.fr-landing-workspace .fr-landing-workspace--bridge {
  height: 410px;
}
.fr-landing-workspace .fr-landing-workspace--pivot {
  height: 505px;
}
.fr-landing-workspace--pivot :deep(.workspace-controls),
.fr-landing-workspace--pivot :deep(.fr-chart-header) {
  padding-block: 12px;
}
.fr-landing-workspace--pivot :deep(.pivot-scope) {
  padding-block: 9px;
}
.fr-landing-workspace--pivot
  :deep(.workspace-controls :is(.rv-btn, .fr-select .dropdown-trigger)) {
  border-color: transparent;
}
.fr-landing-workspace--pivot
  :deep(.workspace-controls .fr-select .dropdown-trigger) {
  background-color: transparent;
}
.fr-landing-workspace--pivot :deep(.pivot-grid revogr-header .rgHeaderCell) {
  border-inline-end: 1px solid var(--revo-grid-header-border);
}
.fr-landing-workspace .fr-landing-workspace--currency {
  height: 100%;
  min-height: 285px;
}
.fr-landing-workspace--bridge :deep(.fr-chart-panel) {
  flex: 1;
  border-top: 0;
  background: var(--fr-surface);
}
.fr-landing-workspace--bridge :deep(.fr-chart-header) {
  padding-block: 14px;
}
.fr-landing-workspace--close
  :deep(.fr-close-workspace > :is(.fr-close-summary, footer)) {
  display: none;
}
.fr-landing-workspace-controls,
.fr-landing-workspace > footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  min-height: 44px;
  padding: 8px 14px;
  font-size: 13px;
}
.fr-landing-workspace-controls {
  justify-content: flex-start;
  gap: 8px;
  border-bottom: 1px solid var(--rg-border);
  background: var(--fr-surface);
}
.fr-landing-workspace--bridge .fr-landing-workspace-controls {
  padding-block: 20px 12px;
}
.fr-landing-workspace-controls :deep(.fr-select) {
  inline-size: 15ch;
  max-inline-size: 100%;
  --rv-ui-surface-sunken: var(--fr-surface);
  --rv-ui-border: var(--rg-border);
}
.fr-landing-workspace--currency
  .fr-landing-workspace-controls
  :deep(.fr-select) {
  inline-size: 9ch;
}
.fr-landing-workspace > footer {
  justify-content: flex-end;
  border-top: 1px solid var(--rg-border);
}
</style>
