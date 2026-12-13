<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useData } from 'vitepress';

const { isDark } = useData();
const props = defineProps<{ standalone?: boolean }>();
const title = props.standalone
  ? 'standalone React chart'
  : 'React Pivot Charts';
const host = ref<HTMLElement>();
const failed = ref(false);
let root: import('react-dom/client').Root | undefined;
let render: (() => void) | undefined;
watch(isDark, () => render?.());
onMounted(async () => {
  try {
    const [{ createElement }, { createRoot }, Example] = await Promise.all([
      import('react'),
      import('react-dom/client'),
      props.standalone
        ? import('./StandaloneRevenueChart').then((m) => m.default)
        : import('./SalesPivotChart').then((m) => m.SalesPivotChart),
    ]);
    if (!host.value) return;
    root = createRoot(host.value);
    render = () => root?.render(createElement(Example, { dark: isDark.value }));
    render();
  } catch {
    failed.value = true;
  }
});
onBeforeUnmount(() => root?.unmount());
</script>

<template>
  <p v-if="failed" role="alert">The {{ title }} example could not load.</p>
  <div v-else ref="host" class="blog-demo-card blog-demo-card--padded">
    <p role="status">Loading {{ title }}…</p>
  </div>
</template>

<style>
.react-pivot-example {
  margin: 1.5rem 0;
}
.react-pivot-example .pivot-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}
.react-pivot-example button {
  padding: 0.25rem 0.65rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
}
.react-pivot-example button:disabled {
  opacity: 0.5;
}
.react-pivot-example .pivot-plot {
  min-height: 320px;
}
.react-pivot-example .pivot-plot > div > div {
  height: 320px;
}
.react-pivot-example revo-grid {
  background: var(--vp-c-bg);
}
</style>
