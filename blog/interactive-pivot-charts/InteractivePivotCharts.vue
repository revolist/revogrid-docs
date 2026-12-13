<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import { useData } from 'vitepress';
import { Button, Switch } from '@revolist/ui/vue';
import '@revolist/ui/styles.css';

const props = defineProps<{
  label: string;
  initialRegion?: string;
  initialFebruary?: boolean;
}>();
const { isDark } = useData();
const host = ref<HTMLElement>();
const ready = ref(false);
const busy = ref(false);
const error = ref('');
const path = ref<string[]>([]);
const february = ref(props.initialFebruary ?? false);
const example =
  shallowRef<Awaited<ReturnType<typeof import('./mount').mountSalesExample>>>();
let observer: IntersectionObserver | undefined;
let disposed = false;
async function act(action: () => Promise<unknown> | undefined) {
  busy.value = true;
  error.value = '';
  try {
    await action();
  } catch (cause) {
    error.value = String(cause);
  } finally {
    busy.value = false;
  }
}
function filterFebruary(checked: boolean) {
  february.value = checked;
  return act(() => example.value?.showFebruary(checked));
}
async function load(container: HTMLElement) {
  try {
    const { mountSalesExample } = await import('./mount');
    if (disposed) return;
    container.addEventListener('sales-chart-change', (event) => {
      path.value = (event as CustomEvent).detail.path.map(String);
      ready.value = true;
    });
    container.addEventListener('sales-chart-error', (event) => {
      error.value = (event as CustomEvent).detail;
    });
    const mounted = await mountSalesExample(container, {
      initialRegion: props.initialRegion,
      initialFebruary: props.initialFebruary,
      theme: isDark.value ? 'dark' : 'light',
    });
    if (disposed) mounted.destroy();
    else example.value = mounted;
  } catch (cause) {
    error.value = String(cause);
  }
}
onMounted(() => {
  const container = host.value;
  if (!container) return;
  observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer?.disconnect();
      void load(container);
    },
    { rootMargin: '200px 0px' },
  );
  observer.observe(container);
});
watch([isDark, ready, example], async ([dark, loaded, mounted]) => {
  if (!loaded || !mounted) return;
  try {
    await mounted.setTheme(dark ? 'dark' : 'light');
  } catch (cause) {
    error.value = String(cause);
  }
});
onBeforeUnmount(() => {
  disposed = true;
  observer?.disconnect();
  example.value?.destroy();
});
</script>

<template>
  <section
    class="sales-example blog-demo-card blog-demo-card--padded"
    :aria-label="label"
    :data-theme="isDark ? 'dark' : 'light'"
  >
    <div class="sales-actions">
      <Button
        type="button"
        size="compact"
        :disabled="!ready || busy || !path.length"
        :on-click="() => act(() => example?.reset())"
      >
        All regions
      </Button>
      <Button
        type="button"
        size="compact"
        :disabled="!ready || busy || path[0] === 'Europe'"
        :on-click="() => act(() => example?.exploreEurope())"
      >
        Explore Europe
      </Button>
      <Switch
        class-name="rv-switch-sm"
        label="February only"
        label-position="after"
        :checked="february"
        :disabled="!ready || busy"
        :on-change="filterFebruary"
      />
      <Button
        type="button"
        size="compact"
        :disabled="!ready || busy"
        :on-click="() => act(() => example?.exportCsv())"
      >
        Export chart CSV
      </Button>
    </div>
    <p class="sales-breadcrumb" aria-live="polite">
      {{
        ready
          ? `All regions${path.length ? ' / ' + path.join(' / ') : ''}`
          : error
            ? 'Preview unavailable'
            : 'Loading Pivot Charts…'
      }}
    </p>
    <p v-if="error" role="alert">{{ error }}</p>
    <div
      ref="host"
      class="sales-render-host"
      :aria-busy="(!ready && !error) || busy"
    />
  </section>
</template>

<style>
.sales-example {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  margin: 24px 0;
}
.sales-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}
.sales-breadcrumb {
  color: var(--vp-c-text-2);
  font-size: 12px;
  margin: 12px 0 4px !important;
}
.sales-render-host {
  min-width: 0;
  min-height: 598px;
}
.article-pivot-chart {
  height: 355px;
  position: relative;
}
.article-pivot-table {
  margin-top: 18px;
  --sales-total-fill: color-mix(
    in srgb,
    var(--vp-c-brand-1) 7%,
    var(--vp-c-bg)
  );
  --sales-total-emphasis: color-mix(
    in srgb,
    var(--vp-c-brand-1) 12%,
    var(--vp-c-bg)
  );
  --sales-total-rule: color-mix(
    in srgb,
    var(--vp-c-brand-1) 30%,
    var(--vp-c-divider)
  );
}
.article-pivot-table revo-grid {
  width: 100%;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}
.article-pivot-table revogr-header .rgHeaderCell.sales-grand-total-header {
  --revo-grid-header-bg: var(--sales-total-emphasis);
  background-color: var(--sales-total-emphasis);
  box-shadow:
    inset 1px 0 var(--sales-total-rule),
    inset -1px 0 var(--sales-total-rule),
    inset 0 -1px var(--sales-total-rule);
  font-weight: 650;
}
.article-pivot-table .pivot-group-cell.pivot-total-cell {
  background: var(--sales-total-fill);
  box-shadow:
    inset 1px 0 var(--sales-total-rule),
    inset -1px 0 var(--sales-total-rule),
    inset 0 -1px var(--vp-c-divider);
  font-weight: 600;
}
.article-pivot-table .rgCell.pivot-total-cell {
  background: var(--sales-total-emphasis);
  box-shadow: inset 0 1px var(--sales-total-rule);
  font-weight: 650;
  /* The grand-total label aligns with the row header, outside the hierarchy. */
  text-indent: 0 !important;
}
.sales-example [data-chart-underlying-records],
.sales-example [data-chart-underlying-records-dialog] button {
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  padding: 6px 10px;
  margin: 4px 8px 4px 0;
  font-size: 12px;
  background: var(--vp-c-bg);
  cursor: pointer;
}
.sales-example [data-chart-underlying-records]:disabled,
.sales-example [data-chart-underlying-records-dialog] button:disabled {
  opacity: 0.5;
  cursor: default;
}
.sales-example [data-chart-underlying-records-dialog] h2 {
  border: 0;
  padding: 0;
  font-size: 16px;
  font-weight: 600;
}
.sales-example [data-chart-underlying-records-dialog] table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}
.sales-example [data-chart-underlying-records-dialog] th,
.sales-example [data-chart-underlying-records-dialog] td {
  padding: 10px 14px;
  border-bottom: 1px solid var(--vp-c-divider);
  text-align: left;
}
@media (max-width: 600px) {
  .article-pivot-chart {
    height: 370px;
  }
  .sales-render-host {
    min-height: 613px;
  }
}
</style>
