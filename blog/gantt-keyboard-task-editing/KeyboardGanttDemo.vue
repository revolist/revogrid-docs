<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';

const host = ref<HTMLElement>();
const failed = ref(false);
let root: { unmount(): void } | undefined;

onMounted(async () => {
  try {
    const [{ createElement }, { createRoot }, { KeyboardGantt }] =
      await Promise.all([
        import('react'),
        import('react-dom/client'),
        import('./KeyboardGantt'),
      ]);
    if (!host.value) return;

    root = createRoot(host.value);
    root.render(createElement(KeyboardGantt));
  } catch {
    if (host.value) failed.value = true;
  }
});

onBeforeUnmount(() => root?.unmount());
</script>

<template>
  <section
    class="keyboard-gantt-demo"
    aria-label="Interactive Gantt task editing example"
    tabindex="0"
  >
    <p v-if="failed" role="alert">The Gantt example could not load.</p>
    <div v-else ref="host">
      <p>Loading the Gantt example…</p>
    </div>
  </section>
</template>

<style scoped>
.keyboard-gantt-demo {
  max-width: 100%;
  overflow-x: auto;
}

.keyboard-gantt-demo :deep(revo-grid) {
  min-width: 640px;
}
</style>
