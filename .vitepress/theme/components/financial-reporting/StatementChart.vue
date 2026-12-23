<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type {} from '@revolist/revogrid';
import type { GridChartProvider } from '@revolist/charts/grid';

const props = defineProps<{
  grid: HTMLRevoGridElement;
  series: { prop: string; label: string }[];
  dark: boolean;
}>();
const emit = defineEmits<{ close: [] }>();
const container = ref<HTMLDivElement>();
const status = ref('');
const type = ref<'groupedColumn' | 'line'>('groupedColumn');
let provider: GridChartProvider | undefined;
let revision = 0;
async function draw() {
  const id = ++revision;
  provider?.destroy();
  provider = undefined;
  if (!container.value || !props.series.length) return;
  status.value = 'Loading chart…';
  try {
    const [runtime, { createGridChartProvider }] = await Promise.all([
      import('@revolist/charts'),
      import('@revolist/charts/grid'),
    ]);
    if (revision !== id || !container.value) return;
    provider = createGridChartProvider(props.grid, { charts: runtime });
    await provider.connect({
      container: container.value,
      chartType: type.value,
      scope: 'selection',
      mapping: { category: { prop: 'label' }, series: props.series },
    });
    if (revision === id) status.value = '';
  } catch {
    if (revision === id)
      status.value = 'Chart could not load for this selection.';
  }
}
watch(() => [props.series, type.value, props.dark], draw);
onMounted(draw);
onBeforeUnmount(() => {
  revision++;
  provider?.destroy();
});
</script>

<template>
  <section class="fr-chart-panel" aria-label="Selection chart">
    <header class="fr-chart-header" @mouseup.prevent @touchend.prevent>
      <strong>Selected values</strong>
      <span>Drag across numeric cells to update the chart</span>
      <label class="fr-field"
        >Type
        <select v-model="type" aria-label="Chart type">
          <option value="groupedColumn">Columns</option>
          <option value="line">Line</option>
        </select></label
      >
      <button type="button" class="fr-text-button" @click="emit('close')">
        Close chart
      </button>
    </header>
    <p v-if="status" role="status">{{ status }}</p>
    <div ref="container" class="fr-chart-canvas" />
  </section>
</template>
