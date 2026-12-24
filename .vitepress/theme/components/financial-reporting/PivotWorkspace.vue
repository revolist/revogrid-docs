<script setup lang="ts">
import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from 'vue';
import RevoGrid from '@revolist/vue3-datagrid';
import {
  PivotPlugin,
  PivotChartsPlugin,
  type PivotChartRef,
  resolvePivotContextMenuContext,
  type PivotConfig,
  type PivotDrilldownCellRef,
  type PivotDrilldownResponse,
} from '@revolist/pivot';
import type { ColumnData, FocusAfterRenderEvent } from '@revolist/revogrid';
import {
  Button as UiButton,
  SegmentedControl as UiSegmentedControl,
} from '@revolist/ui/vue';
import '@revolist/pivot/styles.css';
import FinancialSelect from './FinancialSelect.vue';
import FinancialDock from './FinancialDock.vue';
import {
  makePeriods,
  reportingCurrency,
  type createFinancialModel,
} from './finance';
import type { ReportOptions } from './finance/types';
import { readLocal, writeLocal } from './report-state';
import {
  createPivotLayout,
  formatPivotLayout,
  pivotFields,
  pivotPresets,
  type PivotLayout,
  type PivotPreset,
} from './pivot-config';

const props = defineProps<{
  model: ReturnType<typeof createFinancialModel>;
  options: ReportOptions;
  fiscalYear: number;
  dark: boolean;
  compact: boolean;
}>();

const storageKey = 'meridian-pivot-layout-v1';
const periodKey = 'pivot-period';
const periodId = ref(readLocal(periodKey, 'ytd'));
const periods = computed(() => {
  const months = makePeriods('monthly', props.fiscalYear);
  const quarters = Array.from({ length: 4 }, (_, index) => ({
    id: `q${index + 1}`,
    label: `Q${index + 1} ${props.fiscalYear}`,
    start: months[index * 3].start,
    end: months[index * 3 + 2].end,
  }));
  return [
    makePeriods('ytd', props.fiscalYear).at(-1)!,
    ...quarters,
    makePeriods('annual', props.fiscalYear).at(-1)!,
    makePeriods('rolling', props.fiscalYear).at(-1)!,
  ];
});
const period = computed(() => {
  const id =
    periodId.value === 'fy' ? `fy-${props.fiscalYear}` : periodId.value;
  return (
    periods.value.find((candidate) => candidate.id === id) ?? periods.value[0]
  );
});
const periodChoices = computed(() =>
  periods.value.map(({ id, label }) => ({
    value: id === `fy-${props.fiscalYear}` ? 'fy' : id,
    label,
  })),
);
const periodSelection = computed({
  get: () =>
    period.value.id === `fy-${props.fiscalYear}` ? 'fy' : period.value.id,
  set: (value: string) => {
    periodId.value = value;
  },
});
watch(periodId, (value) => writeLocal(periodKey, value));
const preset = ref<PivotPreset>('Revenue by Region');
const presets = (Object.keys(pivotPresets) as PivotPreset[]).map((value) => ({
  value,
  label: value,
}));
const layout = shallowRef<PivotLayout>();
const activeLayout = shallowRef<PivotLayout>();
const grid = ref<{ $el: HTMLRevoGridElement }>();
const fieldsHost = ref<HTMLElement>();
const showingFields = ref(!props.compact);
const announcement = ref('');
const plugins = [PivotPlugin, PivotChartsPlugin];
const chartHost = ref<HTMLElement>();
const chartOpen = ref(!props.compact);
const dockHeight = ref(300);
const gridReady = ref(false);
const chartStatus = ref('');
const chartTypes = [
  { value: 'groupedColumn', label: 'Columns' },
  { value: 'line', label: 'Lines' },
];
const chartType = ref<'groupedColumn' | 'line'>('groupedColumn');
let linkedChart: PivotChartRef | undefined;
let chartRevision = 0;

const selected = shallowRef<{
  cell: PivotDrilldownCellRef;
  label: string;
  measure: string;
}>();
const contributors = shallowRef<PivotDrilldownResponse>();
const contributorsOpen = ref(false);
const contributorsStatus = ref('');
const contributorOffset = ref(0);
const contributorPageSize = 100;
let contributorRequest: AbortController | undefined;
const contributorDimensions = [
  'month',
  'entity',
  'department',
  'account',
  'product',
  'revenue',
  'expenses',
  'budget',
  'forecast',
  'grossProfit',
];
const contributorColumns = computed<ColumnData>(() => {
  const keys = [
    ...new Set([...contributorDimensions, selected.value?.measure ?? 'actual']),
  ];
  return keys.map((prop) => ({
    prop,
    name: pivotFields.find((field) => field.prop === prop)?.name ?? prop,
    size: prop === 'entity' || prop === 'account' ? 170 : 115,
    pin: prop === 'month' ? 'colPinStart' : undefined,
    readonly: true,
  }));
});
const source = computed(() => props.model.pivot(props.options, period.value));
const currency = computed(() => reportingCurrency(props.options));
watch(currency, () => {
  layout.value = activeLayout.value ?? layout.value;
});

const pivot = computed<PivotConfig>(() => ({
  ...formatPivotLayout(
    layout.value ?? createPivotLayout(preset.value, currency.value),
    currency.value,
  ),
  dimensions: pivotFields,
  aggregationSemantics: 'local',
  collapsed: true,
  groupAggregations: true,
  totals: { grandTotal: true, subtotals: true },
  hasConfigurator: showingFields.value && !!fieldsHost.value,
  mountTo: showingFields.value ? fieldsHost.value : undefined,
}));

const chartUnits = ref<'amount' | 'ratio'>('amount');
const unitChoices = [
  { value: 'amount', label: 'Amounts' },
  { value: 'ratio', label: 'Ratios' },
];
const chartValues = computed(
  () =>
    formatPivotLayout(activeLayout.value ?? pivot.value, currency.value).values,
);
const isRatio = (value: (typeof chartValues.value)[number]) =>
  value.format?.preset === 'percent';
const mixedUnits = computed(
  () =>
    chartValues.value.some(isRatio) &&
    chartValues.value.some((value) => !isRatio(value)),
);
const measureSlice = computed(() =>
  mixedUnits.value
    ? chartValues.value
        .filter((value) => isRatio(value) === (chartUnits.value === 'ratio'))
        .map(({ prop, id, aggregator }) => ({ prop, id, aggregator }))
    : undefined,
);
const ratioAxis = computed(() =>
  mixedUnits.value
    ? chartUnits.value === 'ratio'
    : chartValues.value.length > 0 && chartValues.value.every(isRatio),
);
const formatPercent = new Intl.NumberFormat('en-US', {
  style: 'percent',
  maximumFractionDigits: 2,
});
const chartOptions = computed(() => ({
  theme: props.dark ? 'dark' : 'light',
  chartType: chartType.value,
  query: measureSlice.value ? { slice: { measures: measureSlice.value } } : {},
  presentation: {
    title: 'Financial performance by Pivot layout',
    yAxisTitle: ratioAxis.value ? 'Percentage' : currency.value,
  },
}));

let focusRevision = 0;
async function focusValue(event: CustomEvent<FocusAfterRenderEvent>) {
  const request = ++focusRevision;
  const element = grid.value?.$el;
  const { model, column, rowIndex, colIndex, rowType, colType } = event.detail;
  if (!element || !model || !column) return invalidateContributors();
  const [instances, providers] = await Promise.all([
    element.getPlugins(),
    element.getProviders(),
  ]);
  if (request !== focusRevision) return;
  const plugin = instances.find((item) => item instanceof PivotPlugin);
  const snapshot = plugin?.getRuntimeSnapshot();
  const context =
    snapshot &&
    providers &&
    resolvePivotContextMenuContext(
      {
        target: 'row',
        revogrid: element,
        triggerElement: element,
        providers,
        cell: {
          prop: column.prop,
          model,
          column,
          rowIndex,
          colIndex,
          type: rowType,
          colType,
          value: model[column.prop],
        },
      },
      snapshot,
    );
  if (!context?.rowMeta || !context.columnMeta || !context.measure)
    return invalidateContributors();
  const { rowMeta: row, columnMeta, measure } = context;

  selected.value = {
    cell: {
      rowPath: [...row.path],
      columnPath: [...columnMeta.path],
      dataIndex: context.valueIndex,
    },
    label: [...row.labels, ...columnMeta.labels, measure.label].join(' · '),
    measure: String(measure.prop),
  };
  if (contributorsOpen.value) void loadContributors();
}

watch(source, invalidateContributors);

function closeContributors() {
  contributorRequest?.abort();
  contributorsOpen.value = false;
  contributors.value = undefined;
}

function invalidateContributors() {
  focusRevision++;
  selected.value = undefined;
  closeContributors();
}

async function loadContributors(offset = 0) {
  const target = selected.value;
  if (!target) return;
  if (chartOpen.value) closeLinkedChart();
  contributorRequest?.abort();
  const controller = new AbortController();
  contributorRequest = controller;
  contributorsOpen.value = true;
  contributors.value = undefined;
  contributorsStatus.value = 'Loading contributors…';
  try {
    const instances = await grid.value?.$el.getPlugins();
    const plugin = instances?.find((item) => item instanceof PivotPlugin);
    if (!plugin || controller.signal.aborted) return;
    const result = await plugin.loadPivotDrilldown({
      cell: target.cell,
      offset,
      limit: contributorPageSize,
      signal: controller.signal,
    });
    if (controller.signal.aborted) return;
    contributorOffset.value = offset;
    contributors.value = result;
    contributorsStatus.value = result.totalCount
      ? ''
      : 'No source facts match this value.';
  } catch {
    if (!controller.signal.aborted)
      contributorsStatus.value =
        'Contributors could not be loaded for this value.';
  }
}

function closeLinkedChart() {
  chartRevision++;
  linkedChart?.destroy();
  linkedChart = undefined;
  chartOpen.value = false;
  chartStatus.value = '';
}
function toggleChart() {
  if (chartOpen.value) closeLinkedChart();
  else {
    closeContributors();
    chartOpen.value = true;
  }
}

async function drawLinkedChart(host: HTMLElement | undefined) {
  const request = ++chartRevision;
  if (!host || !gridReady.value) return;
  const element = grid.value?.$el;
  if (!element) return;
  chartStatus.value = 'Loading Pivot chart…';
  try {
    const [instances, { createPivotChartsRenderer }] = await Promise.all([
      element.getPlugins(),
      import('@revolist/pivot/charts'),
    ]);
    if (request !== chartRevision) return;
    const plugin = instances.find((item) => item instanceof PivotChartsPlugin);
    if (!plugin) throw new Error('Pivot Charts unavailable');
    element.pivotCharts = {
      renderer: createPivotChartsRenderer({
        labels: {
          formatter: ({ kind, axis, value, defaultText }) => {
            if (!ratioAxis.value || kind !== 'axisTick' || axis !== 'y') return;
            // Grouped columns can supply only the default en-US tick text.
            const numeric = value ?? Number(defaultText.replaceAll(',', ''));
            if (Number.isFinite(numeric)) return formatPercent.format(numeric);
          },
        },
      }),
    };
    const chart = await plugin.createChart({
      container: host,
      linked: true,
      ...chartOptions.value,
    });
    if (request !== chartRevision) chart.destroy();
    else {
      linkedChart = chart;
      chartStatus.value = '';
    }
  } catch {
    if (request === chartRevision)
      chartStatus.value = 'This Pivot layout could not be charted.';
  }
}
watch([chartHost, gridReady], ([host]) => drawLinkedChart(host), {
  flush: 'post',
});
watch(
  chartOptions,
  (options) => {
    const chart = linkedChart;
    if (!chart) return;
    void chart.update(options).then(
      () => {
        if (chart === linkedChart && options === chartOptions.value)
          chartStatus.value = '';
      },
      () => {
        if (chart === linkedChart && options === chartOptions.value)
          chartStatus.value = 'This Pivot layout could not be charted.';
      },
    );
  },
  { flush: 'post' },
);
onBeforeUnmount(() => {
  invalidateContributors();
  closeLinkedChart();
});

function applyPreset(value: PivotPreset) {
  preset.value = value;
  layout.value = undefined;
  activeLayout.value = undefined;
  announcement.value = '';
}

function updateLayout(event: CustomEvent<PivotConfig>) {
  const { rows, columns, values, filters, filterSelections, expanded } =
    event.detail;
  activeLayout.value = {
    rows,
    columns,
    values,
    filters,
    filterSelections,
    expanded,
  };
}

function toggleFields() {
  layout.value = activeLayout.value ?? layout.value;
  showingFields.value = !showingFields.value;
}

function saveLayout() {
  try {
    const { rows, columns, values, filters, filterSelections, expanded } =
      activeLayout.value ?? pivot.value;
    localStorage.setItem(
      storageKey,
      JSON.stringify({
        preset: preset.value,
        layout: { rows, columns, values, filters, filterSelections, expanded },
      }),
    );
    announcement.value = 'Pivot layout saved on this browser.';
  } catch {
    announcement.value = 'The browser could not save this layout.';
  }
}

async function exportPivot() {
  try {
    const plugins = await grid.value?.$el.getPlugins();
    const plugin = plugins?.find((item) => item instanceof PivotPlugin);
    if (!plugin) throw new Error('Pivot unavailable');
    const result = Uint8Array.from(plugin.exportXlsx());
    const url = URL.createObjectURL(
      new Blob([result], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      }),
    );
    const anchor = Object.assign(document.createElement('a'), {
      href: url,
      download: 'meridian-pivot.xlsx',
    });
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    announcement.value = 'The current Pivot view could not be exported.';
  }
}

onMounted(() => {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    if (!saved || !Object.hasOwn(pivotPresets, saved.preset)) return;
    if (
      !Array.isArray(saved.layout?.rows) ||
      !Array.isArray(saved.layout?.values)
    )
      return;
    preset.value = saved.preset;
    const { rows, columns, values, filters, filterSelections, expanded } =
      saved.layout;
    layout.value = {
      rows,
      columns,
      values,
      filters,
      filterSelections,
      expanded,
    };
  } catch {
    announcement.value = 'The saved layout could not be loaded.';
  }
});
</script>

<template>
  <section class="financial-pivot-workspace" aria-label="Pivot analysis">
    <div class="workspace-controls">
      <div class="fr-field">
        Layout
        <FinancialSelect
          :model-value="preset"
          label="Layout"
          :source="presets"
          @update:model-value="applyPreset"
        />
      </div>
      <div class="fr-field">
        Period
        <FinancialSelect
          v-model="periodSelection"
          label="Pivot period"
          :source="periodChoices"
        />
      </div>
      <UiButton
        size="compact"
        type="button"
        :aria-expanded="showingFields"
        @click="toggleFields"
      >
        Pivot fields
      </UiButton>
      <UiButton size="compact" type="button" @click="saveLayout">
        Save layout
      </UiButton>
      <UiButton size="compact" type="button" @click="exportPivot">
        Export pivot XLSX
      </UiButton>
      <UiButton
        size="compact"
        :disabled="!selected"
        :aria-expanded="contributorsOpen"
        @click="loadContributors()"
      >
        Inspect contributors
      </UiButton>
      <UiButton size="compact" :aria-expanded="chartOpen" @click="toggleChart">
        {{ chartOpen ? 'Close Pivot chart' : 'Chart Pivot' }}
      </UiButton>
      <span v-if="announcement" role="status">{{ announcement }}</span>
    </div>
    <p class="pivot-scope">
      Actuals through June 2026. Budget and forecast cover the selected period.
    </p>
    <div class="pivot-body">
      <RevoGrid
        ref="grid"
        class="pivot-grid"
        :theme="dark ? 'darkCompact' : 'compact'"
        :source="source"
        :plugins="plugins"
        :pivot.prop="pivot"
        :row-size="24"
        :col-size="132"
        hide-attribution
        readonly
        range
        resize
        @aftergridinit="gridReady = true"
        @afterfocus="focusValue"
        @pivot-model-changed="invalidateContributors"
        @pivot-config-update="updateLayout"
      />
      <aside
        v-show="showingFields"
        ref="fieldsHost"
        class="pivot-fields"
        aria-label="Configure pivot fields"
      />
    </div>
    <FinancialDock
      v-if="chartOpen || contributorsOpen"
      v-model="dockHeight"
      :label="chartOpen ? 'Resize Pivot chart' : 'Resize Pivot contributors'"
      :report-space="245"
    >
      <section
        v-if="chartOpen"
        class="fr-chart-panel"
        aria-label="Linked Pivot chart"
      >
        <header class="fr-chart-header">
          <strong>Pivot chart</strong>
          <span>Follows the active layout</span>
          <UiSegmentedControl
            v-if="mixedUnits"
            :value="chartUnits"
            :options="unitChoices"
            ariaLabel="Pivot chart units"
            role="radiogroup"
            @change="chartUnits = $event === 'ratio' ? 'ratio' : 'amount'"
          />
          <UiSegmentedControl
            :value="chartType"
            :options="chartTypes"
            ariaLabel="Pivot chart type"
            role="radiogroup"
            @change="chartType = $event === 'line' ? 'line' : 'groupedColumn'"
          />
        </header>
        <p v-if="chartStatus" role="status">{{ chartStatus }}</p>
        <div ref="chartHost" class="fr-chart-canvas" />
      </section>
      <section
        v-else
        class="pivot-contributors"
        aria-label="Pivot contributors"
      >
        <header class="fr-chart-header">
          <strong>{{ selected?.label }}</strong>
          <span v-if="contributors?.totalCount"
            >{{ contributors.totalCount.toLocaleString('en-US') }} monthly
            source facts · {{ currency }}</span
          >
          <UiButton size="compact" @click="closeContributors"
            >Close contributors</UiButton
          >
        </header>
        <p v-if="contributorsStatus" role="status">{{ contributorsStatus }}</p>
        <RevoGrid
          v-if="contributors?.data.length"
          aria-label="Contributing financial facts"
          class="contributors-grid"
          :theme="dark ? 'darkCompact' : 'compact'"
          :source="contributors.data"
          :columns="contributorColumns"
          :row-size="24"
          hide-attribution
          readonly
        />
        <footer
          v-if="contributors && contributors.totalCount > contributorPageSize"
          class="fr-chart-header"
        >
          <UiButton
            size="compact"
            :disabled="contributorOffset === 0"
            @click="loadContributors(contributorOffset - contributorPageSize)"
            >Previous facts</UiButton
          >
          <span
            >{{ contributorOffset + 1 }}–{{
              contributorOffset + contributors.data.length
            }}</span
          >
          <UiButton
            size="compact"
            :disabled="
              contributorOffset + contributors.data.length >=
              contributors.totalCount
            "
            @click="loadContributors(contributorOffset + contributorPageSize)"
            >Next facts</UiButton
          >
        </footer>
      </section>
    </FinancialDock>
  </section>
</template>

<style scoped>
@media (max-width: 700px) {
  .fr-chart-panel .fr-chart-header {
    flex-wrap: wrap;
  }
  .fr-chart-panel .fr-chart-header > span {
    display: none;
  }
}

.financial-pivot-workspace {
  display: flex;
  flex-direction: column;
  min-height: 390px;
  height: 100%;
}
.workspace-controls {
  display: flex;
  gap: 8px;
  align-items: center;
  padding: 8px;
  flex-wrap: wrap;
}
.workspace-controls [role='status'] {
  font-size: 12px;
}
.pivot-scope {
  color: var(--fr-muted);
  font-size: 11px;
  padding: 0 8px 5px !important;
}
.pivot-grid {
  --revo-grid-cell-padding: 0 8px;
  --revo-grid-header-padding: 0 8px;
}
.pivot-contributors {
  display: flex;
  flex-direction: column;
  border-top: 1px solid var(--fr-line);
}
.contributors-grid {
  flex: 1 1 0;
  min-height: 0;
}
.pivot-body {
  display: flex;
  flex: 1;
  min-height: 160px;
}
.pivot-grid {
  flex: 1;
  min-width: 0;
  min-height: 0;
}
.pivot-fields {
  flex: 0 0 min(300px, 42%);
  max-height: 60vh;
  overflow: auto;
  border-inline-start: 1px solid var(--fr-line);
}
@media (max-width: 600px) {
  .pivot-body {
    flex-direction: column;
  }
  .pivot-fields {
    flex: 0 0 auto;
    max-height: 18rem;
  }
}
</style>
