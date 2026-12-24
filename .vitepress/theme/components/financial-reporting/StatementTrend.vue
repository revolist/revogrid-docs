<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { ChartRef } from '@revolist/charts';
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
let chart: ChartRef | undefined;
let revision = 0;

async function draw() {
  const id = ++revision;
  chart?.destroy();
  chart = undefined;
  error.value = false;
  try {
    const { createChart, createChartDataset } =
      await import('@revolist/charts');
    if (revision !== id || !host.value) return;
    const data = props.points.map(({ label, actual, comparison }) => ({
      label,
      actual: actual == null ? null : actual / 100,
      comparison: comparison == null ? null : comparison / 100,
    }));
    const instance = await createChart({
      container: host.value,
      chartType: 'line',
      theme: props.dark ? 'dark' : 'light',
      dataset: createChartDataset(data, {
        category: { field: 'label' },
        series: [
          { field: 'actual', label: props.actualLabel },
          { field: 'comparison', label: props.comparisonLabel },
        ],
      }),
    });
    if (id === revision) chart = instance;
    else instance.destroy();
  } catch {
    if (revision === id) error.value = true;
  }
}

watch(
  () => [props.points, props.dark, props.actualLabel, props.comparisonLabel],
  draw,
);
onMounted(draw);
onBeforeUnmount(() => {
  revision++;
  chart?.destroy();
});
</script>

<template>
  <section class="fr-detail-trend" aria-label="Monthly comparison trend">
    <h3>
      Monthly comparison <span>{{ unit }}</span>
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
