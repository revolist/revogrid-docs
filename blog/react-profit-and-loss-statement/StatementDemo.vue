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
  <div class="pnl">
    <p v-if="failed" role="alert">
      Could not load the statement. Reload to try again.
    </p>
    <div v-else ref="host"><p role="status">Loading April's statement…</p></div>
  </div>
</template>

<style scoped>
.pnl {
  margin: 24px auto;
}
.pnl :deep(.rgCell) {
  padding-inline: 8px;
}
</style>
