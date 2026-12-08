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
    const [{ createElement }, { createRoot }, { Leveling }] = await Promise.all(
      [
        import('react'),
        import('react-dom/client'),
        import('../../examples/gantt-workflows/src/Leveling'),
        import('@revolist/revogrid-pro/styles.css'),
        import('@revolist/gantt/styles.css'),
      ],
    );
    if (disposed || !host.value) return;
    const reactRoot = createRoot(host.value);
    root = reactRoot;
    render = () =>
      reactRoot.render(
        createElement(Leveling, {
          theme: isDark.value ? 'darkCompact' : 'compact',
          headingLevel: 3,
        }),
      );
    render();
  } catch (error) {
    if (disposed) return;
    failed.value = true;
    console.error('Resource leveling example could not load', error);
  }
});

watch(isDark, () => render?.());

onBeforeUnmount(() => {
  disposed = true;
  render = undefined;
  root?.unmount();
});
</script>

<template>
  <section
    class="resource-leveling-demo"
    aria-label="Interactive Gantt resource leveling example"
  >
    <p v-if="failed" role="alert">
      The resource leveling example could not load. You can still run the React
      companion below.
    </p>
    <div v-else ref="host"><p>Loading resource leveling…</p></div>
  </section>
</template>

<style scoped>
.resource-leveling-demo {
  max-width: 100%;
  margin: 24px 0;
  padding: clamp(12px, 3vw, 24px);
  overflow-x: auto;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}

.resource-leveling-demo :deep(h3:first-child) {
  margin-top: 0;
}

.resource-leveling-demo :deep(.controls) {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 20px;
  margin: 18px 0;
}

.resource-leveling-demo :deep(label) {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}

.resource-leveling-demo :deep(input[type='checkbox']) {
  accent-color: var(--vp-c-brand-1);
}

.resource-leveling-demo :deep(input:focus-visible) {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 3px;
}

.resource-leveling-demo :deep(revo-grid) {
  min-width: 600px;
  width: 100%;
  background: var(--vp-c-bg);
}

.resource-leveling-demo :deep(table) {
  font-size: 13px;
}
</style>
