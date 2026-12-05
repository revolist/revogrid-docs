<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';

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
    reactRoot = createRoot(host.value);
    reactRoot.render(createElement(SalesDashboard));
  } catch (error) {
    if (disposed) return;
    loadError.value = true;
    console.error('Editable dashboard example could not load', error);
  }
});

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
  padding: clamp(12px, 3vw, 24px);
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}

.editable-dashboard-demo :deep(p:first-child) {
  margin-top: 0;
}
</style>
