<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type {
  ChartPatch,
  ChartRef,
  createChartDataset,
} from '@revolist/charts';
import type { FinancialModel } from './finance';

const props = defineProps<{
  points: ReturnType<FinancialModel['statementTrend']>;
  actualLabel: string;
  comparisonLabel: string;
  unit: string;
  dark: boolean;
}>();
const host = ref<HTMLDivElement>();
const error = ref(false);
const periodCaption = computed(() => {
  const first = props.points[0]?.label;
  const last = props.points.at(-1)?.label;
  return first && last ? `${first} to ${last}` : 'Monthly comparison';
});
let chart: ChartRef | undefined;
const lifetime = new AbortController();
let updating = false;
let pending = false;

function trendPatch(
  container: HTMLElement,
  makeDataset: typeof createChartDataset,
): ChartPatch {
  const data = props.points.map(({ label, actual, comparison }) => ({
    label,
    actual: actual == null ? null : actual / 100,
    comparison: comparison == null ? null : comparison / 100,
  }));
  const dataset = makeDataset(data, {
    category: { field: 'label' },
    series: [
      { field: 'actual', label: props.actualLabel },
      { field: 'comparison', label: props.comparisonLabel },
    ],
  });
  const colors = getComputedStyle(container);
  return {
    theme: props.dark ? 'dark' : 'light',
    dataset,
    presentation: { legendPosition: 'top' },
    axes: {
      y: {
        tickFormat: { notation: props.unit === '%' ? 'standard' : 'compact' },
      },
    },
    seriesOverrides: {
      actual: {
        type: 'column',
        color: colors.getPropertyValue('--fr-accent').trim(),
      },
      comparison: {
        type: 'line',
        color: colors.getPropertyValue('--fr-muted').trim(),
        lineDash: 'dash',
        markers: false,
      },
    },
  };
}

async function draw() {
  pending = true;
  const container = host.value;
  if (updating || !container) return;
  updating = true;
  const { signal } = lifetime;
  try {
    const { createChart, createChartDataset } =
      await import('@revolist/charts');
    // Keep only the latest slider value while the chart is catching up.
    while (pending && !signal.aborted) {
      pending = false;
      error.value = false;
      const patch = trendPatch(container, createChartDataset);
      if (chart) {
        await chart.update(patch);
      } else {
        chart = await createChart({
          ...patch,
          container,
          chartType: 'columnLine',
          signal,
        });
      }
    }
  } catch {
    if (!signal.aborted) error.value = !chart;
  } finally {
    updating = false;
  }
}

watch(
  () => [
    props.points,
    props.dark,
    props.actualLabel,
    props.comparisonLabel,
    props.unit,
  ],
  draw,
);
onMounted(draw);
onBeforeUnmount(() => lifetime.abort());
</script>

<template>
  <section class="fr-detail-trend" aria-label="Monthly comparison trend">
    <h3>
      {{ periodCaption }} <span>{{ unit }}</span>
    </h3>
    <p v-if="error">The trend could not be displayed.</p>
    <div v-show="!error" ref="host" class="fr-detail-trend-canvas" />
  </section>
</template>

<style scoped>
.fr-detail-trend {
  min-width: 0;
  padding: 8px 12px;
  border-inline-start: 1px solid var(--fr-line);
}
.fr-detail-trend h3 {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
  font-weight: 500;
}
.fr-detail-trend h3 span {
  color: var(--fr-muted);
  font-size: 11px;
  font-weight: 400;
}
.fr-detail-trend-canvas {
  height: 190px;
}
@media (max-width: 760px) {
  .fr-detail-trend {
    border-inline-start: 0;
    border-block-start: 1px solid var(--fr-line);
  }
}
</style>
