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
  <div class="blog-demo-card blog-demo-card--padded seat-plan">
    <p v-if="failed" role="alert">
      Could not load the seat plan. Reload to try again.
    </p>
    <div v-else ref="host"><p role="status">Loading the seat plan…</p></div>
  </div>
</template>

<style scoped>
.seat-plan {
  max-width: 35rem;
  margin: 24px auto;
  font-variant-numeric: tabular-nums;
}
.seat-plan :deep(.summary),
.seat-plan :deep(.controls) {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.seat-plan :deep(.summary) {
  justify-content: space-between;
  margin-bottom: 12px;
}
.seat-plan :deep(.controls) {
  margin-top: 12px;
}
.seat-plan :deep(button) {
  padding: 8px 12px;
  min-height: 42px;
  color: var(--vp-c-text-1);
  background: var(--vp-c-default-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  font: inherit;
  font-size: 14px;
  line-height: 1.4;
}
.seat-plan :deep(.controls button:first-child) {
  color: var(--vp-button-brand-text);
  background: var(--vp-button-brand-bg);
}
.seat-plan :deep(button:hover),
.seat-plan :deep(button:focus-visible) {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 1px;
}
.seat-plan :deep([role='alert']) {
  color: var(--vp-c-danger-1);
  margin: 8px 0 0;
}
.seat-plan :deep(small) {
  display: block;
  margin-top: 12px;
  color: var(--vp-c-text-2);
}
</style>
