<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';

import { useData } from 'vitepress';

const { isDark } = useData();
const host = ref<HTMLElement>();
const failed = ref(false);
let root: { unmount(): void } | undefined;

let render: (() => void) | undefined;
let disposed = false;

onMounted(async () => {
  try {
    const [{ createElement }, { createRoot }, { KeyboardGantt }] =
      await Promise.all([
        import('react'),
        import('react-dom/client'),
        import('./KeyboardGantt'),
      ]);
    if (disposed || !host.value) return;

    const reactRoot = createRoot(host.value);
    root = reactRoot;
    render = () =>
      reactRoot.render(createElement(KeyboardGantt, { dark: isDark.value }));
    render();
  } catch {
    if (host.value) failed.value = true;
  }
});

watch(isDark, () => render?.());

onBeforeUnmount(() => {
  disposed = true;
  root?.unmount();
});
</script>

<template>
  <section
    class="keyboard-gantt-demo"
    :data-theme="isDark ? 'dark' : 'light'"
    aria-label="Interactive Gantt task editing example"
  >
    <p v-if="failed" role="alert">The Gantt example could not load.</p>
    <div v-else ref="host">
      <p>Loading the Gantt example…</p>
    </div>
  </section>
</template>

<style scoped>
.keyboard-gantt-demo {
  margin: 1.5rem 0;
  padding: 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg);
  max-width: 100%;
  overflow-x: auto;
}

.keyboard-gantt-demo :deep(revo-grid) {
  width: 100%;
  min-width: 0;
  min-height: 0;
}
@media (max-width: 600px) {
  .keyboard-gantt-demo :deep(.gantt-header-cell--top .gantt-header-cell__label) {
    align-self: flex-start;
  }
}
</style>
