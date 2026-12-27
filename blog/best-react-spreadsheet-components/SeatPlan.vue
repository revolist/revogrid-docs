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
  <div>
    <p v-if="failed" role="alert">
      Could not load the seat plan. Reload to try again.
    </p>
    <div v-else ref="host"><p role="status">Loading the seat plan…</p></div>
  </div>
</template>
