<script setup lang="ts">
import {
  Chip as UiChip,
  IconButton as UiIconButton,
  SegmentedControl as UiSegmentedControl,
  SvgIcon as UiSvgIcon,
} from '@revolist/ui/vue';
import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from 'vue';
import { closeIcon } from '@revolist/revogrid-pro';
import type { ChartDataset } from '@revolist/charts';
import type { ReportRow } from './finance';
import type {} from '@revolist/revogrid';
import {
  GridChartsPlugin,
  type GridChartsPluginConfig,
} from '@revolist/charts/grid';

import FinancialReportLoader from './FinancialReportLoader.vue';

const loadingLabel = 'Loading chart…';

const props = defineProps<{
  grid: HTMLRevoGridElement;
  series: { prop: string; label: string }[];
  rows: ReportRow[];
  dark: boolean;
}>();
const emit = defineEmits<{ close: [] }>();
const container = ref<HTMLDivElement>();
const dataset = shallowRef<ChartDataset>();
const accounts = computed(() => dataset.value?.categories ?? []);
const columns = computed(() =>
  accounts.value.length ? (dataset.value?.series ?? []) : [],
);
const monthlyPeriod = (prop: unknown) =>
  /^\d{4}-\d{2}(?=:)/.exec(String(prop))?.[0];
const monthFormat = new Intl.DateTimeFormat('en', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});
const monthLabel = (month: string) =>
  monthFormat.format(new Date(`${month}-01`));
const periodCaption = computed(() => {
  const months = columns.value.flatMap(({ prop }) => {
    const month = monthlyPeriod(prop);
    return month ? [month] : [];
  });
  if (!months.length) return '';
  const first = monthLabel(months[0]);
  const last = monthLabel(months.at(-1)!);
  return first === last ? first : `${first} to ${last}`;
});
const ratioLabels = computed(
  () =>
    new Set(
      props.rows
        .filter(({ kind }) => kind === 'ratio')
        .map(({ label }) => label),
    ),
);
const mixedUnits = computed(() => {
  const current = dataset.value;
  if (!current) return false;
  const units = new Set<string>();
  for (const [index, category] of current.categories.entries()) {
    const ratio = ratioLabels.value.has(category.label);
    for (const [seriesIndex, series] of current.series.entries()) {
      if (current.values[index]?.[seriesIndex] == null) continue;
      const measure = String(series.prop).split(':').at(-1);
      units.add(
        ratio && measure === 'variance'
          ? 'points'
          : ratio || measure === 'variancePercent'
            ? 'percent'
            : 'currency',
      );
      if (units.size > 1) return true;
    }
  }
  return false;
});
const summaryLimit = 3;
const status = ref('');
const type = ref<'groupedColumn' | 'line'>('groupedColumn');
const types = [
  { value: 'groupedColumn' as const, label: 'Columns' },
  { value: 'line' as const, label: 'Lines' },
];
let configuration: GridChartsPluginConfig | undefined;
let revision = 0;
function clearChart() {
  if (configuration && props.grid.gridCharts === configuration) {
    props.grid.gridCharts = undefined;
  }
  configuration = undefined;
}
async function draw() {
  const id = ++revision;
  clearChart();
  if (!container.value || !props.series.length) {
    dataset.value = undefined;
    status.value = 'Show a numeric column to chart its values.';
    return;
  }
  status.value = loadingLabel;
  try {
    const [runtime, plugins] = await Promise.all([
      import('@revolist/charts'),
      props.grid.getPlugins(),
    ]);
    if (revision !== id || !container.value) return;
    const plugin = plugins.find((item) => item instanceof GridChartsPlugin);
    if (!plugin) throw new Error('Grid charts plugin is unavailable.');
    configuration = {
      runtime: {
        createChart: runtime.createChart,
        createChartDataset(rows, mapping) {
          const selection = runtime.createChartDataset(rows, mapping);
          if (revision === id) dataset.value = selection;
          const months = selection.series.map(({ prop }) =>
            monthlyPeriod(prop),
          );
          if (
            !months.every(Boolean) ||
            new Set(months).size < 2 ||
            !selection.categories.length
          ) {
            return selection;
          }
          const oneMeasure =
            new Set(
              selection.series.map(({ prop }) =>
                String(prop).split(':').at(-1),
              ),
            ).size === 1;
          const records = selection.series.map((series, column) => ({
            key: series.id,
            label: oneMeasure ? monthLabel(months[column]!) : series.label,
            ...Object.fromEntries(
              selection.categories.map((_, account) => [
                `account${account}`,
                selection.values[account][column],
              ]),
            ),
          }));
          return runtime.createChartDataset(records, {
            category: { field: 'key', label: 'label' },
            series: selection.categories.map(({ label }, account) => ({
              field: `account${account}`,
              label,
            })),
          });
        },
      },
      charts: [
        {
          container: container.value,
          chartType: type.value,
          theme: props.dark ? 'dark' : 'light',
          scope: 'selection',
          mapping: { category: { prop: 'label' }, series: props.series },
        },
      ],
    };
    props.grid.gridCharts = configuration;
    await plugin.ready;
    if (revision === id) {
      status.value = '';
    }
  } catch {
    if (revision === id) {
      dataset.value = undefined;
      status.value = 'Chart could not load for this selection.';
    }
  }
}
watch(() => [props.series, type.value, props.dark], draw);
onMounted(draw);
onBeforeUnmount(() => {
  revision++;
  clearChart();
});
</script>

<template>
  <section
    class="fr-chart-panel fr-selection-chart"
    aria-label="Selection chart"
    data-fr-keep-grid-range
  >
    <header class="fr-chart-header">
      <div class="fr-selection-chart-title">
        <strong>Chart of the selection</strong>
        <span v-if="periodCaption">{{ periodCaption }}</span>
      </div>
      <UiSegmentedControl
        :value="type"
        :options="types"
        ariaLabel="Chart type"
        role="radiogroup"
        @change="type = $event === 'line' ? 'line' : 'groupedColumn'"
      />
      <UiIconButton
        size="compact"
        variant="ghost"
        label="Close chart"
        title="Close chart"
        @click="emit('close')"
        ><UiSvgIcon :svg="closeIcon" :size="14"
      /></UiIconButton>
    </header>
    <FinancialReportLoader
      v-if="status === loadingLabel"
      :label="loadingLabel"
    />
    <p v-else-if="status" role="status">{{ status }}</p>
    <div class="fr-selection-chart-body">
      <aside class="fr-selection-chart-rail" aria-label="Chart selection">
        <template v-if="accounts.length">
          <div class="fr-selection-chart-accounts">
            <UiChip
              v-for="account in accounts.slice(0, summaryLimit)"
              :key="account.id"
              >{{ account.label }}</UiChip
            >
            <span v-if="accounts.length > summaryLimit"
              >+{{ accounts.length - summaryLimit }} accounts</span
            >
          </div>
          <ul aria-label="Charted columns">
            <li
              v-for="column in columns.slice(0, summaryLimit)"
              :key="column.id"
            >
              {{ column.label }}
            </li>
            <li v-if="columns.length > summaryLimit">
              +{{ columns.length - summaryLimit }} columns
            </li>
          </ul>
        </template>
        <p>Drag across numeric cells to update the chart.</p>
      </aside>
      <p v-if="mixedUnits" class="fr-chart-unit-note" role="status">
        Select one unit to chart: currency, percentages, or percentage-point
        changes.
      </p>
      <div
        ref="container"
        class="fr-chart-canvas"
        :class="{ 'fr-chart-canvas--mixed': mixedUnits }"
        :aria-hidden="mixedUnits || undefined"
      />
    </div>
  </section>
</template>

<style scoped>
.fr-selection-chart-title {
  display: flex;
  align-items: baseline;
  gap: 8px;
  flex: 1;
}
.fr-selection-chart-title strong {
  font-weight: 500;
}
.fr-selection-chart-title span {
  color: var(--fr-muted);
  font-size: 11px;
}
.fr-selection-chart-body {
  display: flex;
  position: relative;
  flex: 1;
  min-height: 0;
}
.fr-selection-chart-rail {
  flex: 0 0 218px;
  min-width: 0;
  padding: 10px 14px;
  border-inline-end: 1px solid var(--fr-line);
  overflow: auto;
}
.fr-selection-chart-accounts {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
}
.fr-selection-chart-rail ul {
  margin: 8px 0 0;
  padding: 0;
  list-style: none;
}
.fr-selection-chart-rail li + li {
  margin-top: 0;
}
.fr-selection-chart-rail p {
  margin: 8px 0 0;
  color: var(--fr-muted);
  font-size: 11px;
}
.fr-selection-chart-body .fr-chart-canvas {
  min-width: 0;
}
.fr-chart-canvas--mixed {
  visibility: hidden;
}
.fr-chart-unit-note {
  position: absolute;
  z-index: 1;
  inset-inline: min(230px, 30%) 12px;
  top: 42%;
  text-align: center;
  padding: 8px;
  color: var(--fr-muted);
}
@media (max-width: 700px) {
  .fr-chart-unit-note {
    inset-inline: 8px;
  }
  .fr-selection-chart-body {
    flex-direction: column;
  }
  .fr-selection-chart-rail {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 4px 12px;
    flex: none;
    border-inline-end: 0;
    border-bottom: 1px solid var(--fr-line);
  }
  .fr-selection-chart-accounts,
  .fr-selection-chart-rail ul {
    flex: 0 0 auto;
    white-space: nowrap;
  }
  .fr-selection-chart-rail ul {
    display: flex;
    gap: 8px;
    margin: 0;
  }
  .fr-selection-chart-rail p {
    display: none;
  }
}
</style>
