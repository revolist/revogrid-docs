<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';

import { useData } from 'vitepress';

const { isDark } = useData();
let render: (() => void) | undefined;
const host = ref<HTMLElement>();
const loadError = ref(false);
let reactRoot: { unmount(): void } | undefined;
let disposed = false;

onMounted(async () => {
  try {
    const [{ createElement }, { createRoot }, { SalesDashboard }] =
      await Promise.all([
        import('react'),
        import('react-dom/client'),
        import('./SalesDashboard'),
      ]);
    if (disposed || !host.value) return;
    const root = createRoot(host.value);
    reactRoot = root;
    render = () =>
      root.render(createElement(SalesDashboard, { dark: isDark.value }));
    render();
  } catch (error) {
    if (disposed) return;
    loadError.value = true;
    console.error('Editable dashboard example could not load', error);
  }
});

watch(isDark, () => render?.());

onBeforeUnmount(() => {
  disposed = true;
  reactRoot?.unmount();
});
</script>

<template>
  <section
    class="editable-dashboard-demo"
    aria-label="Interactive sales dashboard"
  >
    <p v-if="loadError" role="alert">The dashboard example could not load.</p>
    <div v-else ref="host">
      <p>Loading the dashboard example…</p>
    </div>
  </section>
</template>

<style scoped>
.editable-dashboard-demo {
  padding: clamp(10px, 2vw, 18px);
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg);
}
.editable-dashboard-demo :deep(.dashboard-total) {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  margin: 0 0 12px;
  font-size: 0.88rem;
  color: var(--vp-c-text-2);
}
.editable-dashboard-demo :deep(.dashboard-total strong) {
  font-size: 1.35rem;
  color: var(--vp-c-text-1);
  font-variant-numeric: tabular-nums;
}
.editable-dashboard-demo :deep(revo-grid) {
  margin-top: 12px;
  --revo-grid-cell-padding: 0 7px;
  --revo-grid-header-padding: 0 7px;
  --revo-grid-header-height: 36px;
  --rv-target-actual-muted-text: var(--vp-c-text-2);
  font-variant-numeric: tabular-nums;
}
.editable-dashboard-demo :deep(.rv-target-actual) {
  text-align: left;
  font-size: 13px;
  line-height: 18px;
}
.editable-dashboard-demo :deep(.rv-target-actual__card) {
  border: 0;
  border-radius: 0;
}
.editable-dashboard-demo :deep(.rv-target-actual__target) {
  display: none;
}
.editable-dashboard-demo :deep(.rv-target-actual__actual) {
  display: inline-block;
  border: 0;
  border-radius: 4px;
  padding: 1px 5px;
  font-weight: 600;
}
.editable-dashboard-demo :deep(.rv-target-actual__detail) {
  margin: 1px 0 0;
}
.editable-dashboard-demo :deep(revo-grid[theme='darkCompact']) {
  --rv-target-actual-positive-text: #98e3c2;
  --rv-target-actual-positive-bg: #1d4437;
  --rv-target-actual-warning-text: #ffd297;
  --rv-target-actual-warning-bg: #493622;
}
@media (max-width: 480px) {
  .editable-dashboard-demo {
    margin-inline: -12px;
  }
  .editable-dashboard-demo :deep(revo-grid) {
    --revo-grid-header-padding: 0 4px;
  }
}
</style>
