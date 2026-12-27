<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useData } from 'vitepress';

const { isDark } = useData();
const host = ref<HTMLElement>();
const failed = ref(false);
let root: { unmount(): void } | undefined;
let render: (() => void) | undefined;

onMounted(async () => {
  try {
    const [{ createElement }, { createRoot }, { default: App }] =
      await Promise.all([
        import('react'),
        import('react-dom/client'),
        import('./App'),
      ]);
    if (!host.value) return;
    const mounted = createRoot(host.value);
    root = mounted;
    render = () => mounted.render(createElement(App, { dark: isDark.value }));
    render();
  } catch {
    failed.value = true;
  }
});
watch(isDark, () => render?.());
onBeforeUnmount(() => {
  render = undefined;
  root?.unmount();
});
</script>

<template>
  <div class="blog-demo-card blog-demo-card--padded pnl">
    <p v-if="failed" role="alert">
      Could not load the statement. Reload to try again.
    </p>
    <div v-else ref="host"><p role="status">Loading April's statement…</p></div>
  </div>
</template>

<style scoped>
.pnl {
  margin: 24px auto;
  max-width: 32rem;
  font-variant-numeric: tabular-nums;
}
.pnl :deep(label) {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  justify-content: space-between;
}
.pnl :deep(select) {
  appearance: auto;
  font: inherit;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  padding: 0.3rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
}
.pnl :deep(select:focus-visible) {
  outline: 2px solid var(--vp-c-brand-1);
}
.pnl :deep([role='status']) {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.25rem 1rem;
  font-weight: 600;
}
.pnl :deep([role='alert']) {
  color: var(--vp-c-danger-1);
}
</style>
