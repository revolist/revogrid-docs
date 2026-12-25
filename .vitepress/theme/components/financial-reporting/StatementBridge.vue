<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { ChartRef } from '@revolist/charts';
import { closeIcon } from '@revolist/revogrid-pro';
import {
  IconButton as UiIconButton,
  MetricPanel as UiMetricPanel,
  SvgIcon as UiSvgIcon,
} from '@revolist/ui/vue';
import { formatValue, type Currency } from './finance';
import type { BridgeData, BridgeKind } from './statement-bridge';

const props = defineProps<{
  title: string;
  period: string;
  currency: Currency;
  dark: boolean;
  data?: BridgeData;
  kind: BridgeKind;
  standalone?: boolean;
}>();
const emit = defineEmits<{ close: [] }>();
const compactAmount = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
});
const host = ref<HTMLDivElement>();
const error = ref(false);
const metrics = computed(() =>
  props.data?.summary.map(({ label, cents }) => ({
    label,
    value: formatValue(cents, { currency: props.currency, decimals: 2 }),
    valueTone: 'neutral' as const,
  })),
);
let chart: ChartRef | undefined;
let revision = 0;

async function draw() {
  const id = ++revision;
  chart?.destroy();
  chart = undefined;
  error.value = false;
  const steps = props.data?.steps;
  if (!host.value || !steps?.length) return;
  try {
    const { createChart, createChartDataset } =
      await import('@revolist/charts');
    if (revision !== id || !host.value) return;
    const data = steps.map(({ label, cents }) => ({
      label,
      amount: cents / 100,
    }));
    const dataset = createChartDataset(data, {
      category: { field: 'label' },
      series: [{ field: 'amount', label: props.currency }],
    });
    const closing = dataset.categories.at(-1);
    if (closing) closing.kind = 'grandTotal';
    delete dataset.analyticalFrame;
    const colors = getComputedStyle(host.value);
    const favorable = colors.getPropertyValue('--fr-up').trim();
    const unfavorable = colors.getPropertyValue('--fr-down').trim();
    const total = colors.getPropertyValue('--fr-muted').trim();
    const instance = await createChart({
      container: host.value,
      chartType: 'waterfall',
      theme: props.dark ? 'dark' : 'light',
      presentation: { legendPosition: 'none' },
      rendererOptions: {
        labels: {
          formatter: ({ kind, axis, value }) =>
            kind === 'axisTick' && axis === 'y' && value != null
              ? compactAmount.format(value)
              : undefined,
        },
        elements: {
          formatter: ({ kind, categoryIndex }) => {
            if (kind !== 'mark' || categoryIndex === undefined) return;
            const step = steps[categoryIndex];
            if (!step) return;
            return {
              fill:
                step.favorable === undefined
                  ? total
                  : step.favorable
                    ? favorable
                    : unfavorable,
            };
          },
        },
      },
      dataset,
    });
    if (revision === id) chart = instance;
    else instance.destroy();
  } catch {
    if (revision === id) error.value = true;
  }
}
watch(() => [props.data, props.currency, props.dark], draw);
onMounted(draw);
onBeforeUnmount(() => {
  revision++;
  chart?.destroy();
});
</script>

<template>
  <section class="fr-chart-panel fr-bridge" :aria-label="title">
    <header class="fr-chart-header">
      <strong>{{ title }}</strong>
      <span
        >{{ data?.account ? `${data.account} · ` : '' }}{{ period }} ·
        {{ currency }}</span
      >
      <UiIconButton
        v-if="!standalone"
        size="compact"
        variant="ghost"
        label="Close bridge"
        title="Close bridge"
        @click="emit('close')"
        ><UiSvgIcon :svg="closeIcon" :size="14"
      /></UiIconButton>
    </header>
    <p v-if="error" role="status">Could not render the bridge chart.</p>
    <p v-else-if="!data" role="status">
      No reconciled bridge is available for this comparison.
    </p>
    <div v-show="data && !error" class="fr-bridge-body">
      <aside class="fr-bridge-rail" aria-label="Bridge totals">
        <UiMetricPanel :items="metrics" label="Bridge values" />
        <p v-if="kind === 'variance' && !standalone">
          Select a subtotal such as EBITDA and a period. The bars show which
          accounts drove the difference.
        </p>
        <p v-else-if="kind === 'cash'">
          Select a period to see how operating, investing, financing and
          exchange rate movements changed cash.
        </p>
      </aside>
      <div ref="host" class="fr-chart-canvas" />
    </div>
  </section>
</template>

<style scoped>
.fr-bridge-body {
  display: flex;
  flex: 1;
  min-height: 0;
}
.fr-bridge .fr-chart-header strong {
  font-weight: 500;
}
.fr-bridge-rail {
  flex: 0 0 230px;
  padding: 8px 14px;
  overflow: auto;
  border-inline-end: 1px solid var(--fr-line);
  --rv-metric-panel-border: transparent;
  --rv-metric-panel-radius: 0;
  --rv-metric-tile-height: 0px;
  --rv-metric-tile-background: transparent;
}
.fr-bridge-rail :deep(.rv-metric-panel) {
  display: flex;
  flex-direction: column;
}
.fr-bridge-rail :deep(.rv-metric-tile) {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
  min-width: 0;
  padding: 5px 0;
  border-bottom: 1px solid var(--fr-line);
}
.fr-bridge-rail :deep(.rv-metric-tile__value) {
  font-size: inherit;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}
.fr-bridge-rail p {
  margin: 8px 0 0;
  color: var(--fr-muted);
  font-size: 11px;
  line-height: 1.4;
}
.fr-bridge-body .fr-chart-canvas {
  min-width: 0;
}
@media (max-width: 700px) {
  .fr-bridge-body {
    flex-direction: column;
  }
  .fr-bridge-rail {
    padding: 4px 12px;
    flex: none;
    border-inline-end: 0;
    border-bottom: 1px solid var(--fr-line);
  }
  .fr-bridge-rail :deep(.rv-metric-panel) {
    flex-direction: row;
    justify-content: space-between;
  }
  .fr-bridge-rail :deep(.rv-metric-tile) {
    border: 0;
    align-items: flex-start;
    flex-direction: column;
    gap: 2px;
  }
  .fr-bridge-rail p {
    display: none;
  }
}
</style>
