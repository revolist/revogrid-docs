<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useData } from 'vitepress';

const { isDark } = useData();
const host = ref<HTMLElement>();
const loadError = ref(false);
let reactRoot: { unmount(): void } | undefined;
let render: (() => void) | undefined;
let disposed = false;

onMounted(async () => {
  try {
    const [{ createElement }, { createRoot }, { ReportBuilder }] =
      await Promise.all([
        import('react'),
        import('react-dom/client'),
        import('./ReportBuilder'),
      ]);
    if (disposed || !host.value) return;
    const root = createRoot(host.value);
    reactRoot = root;
    render = () =>
      root.render(createElement(ReportBuilder, { dark: isDark.value }));
    render();
  } catch (error) {
    if (disposed) return;
    loadError.value = true;
    console.error('Report builder could not load', error);
  }
});

watch(isDark, () => render?.());

onBeforeUnmount(() => {
  disposed = true;
  render = undefined;
  reactRoot?.unmount();
});
</script>

<template>
  <section
    class="blog-demo-card blog-demo-card--padded report-builder-example"
    aria-label="Self-service ticket report"
  >
    <p v-if="loadError" role="alert">
      The report builder could not load. Reload the page to try again.
    </p>
    <div v-else ref="host">
      <p role="status">Loading the report builder…</p>
    </div>
  </section>
</template>
