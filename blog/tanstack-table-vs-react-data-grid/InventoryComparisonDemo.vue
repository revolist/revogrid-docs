<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';

import { useData } from 'vitepress';

const { isDark } = useData();
let render: (() => void) | undefined;
const host = ref<HTMLElement>();
const loadError = ref(false);
let reactRoot: { unmount(): void } | undefined;
let disposed = false;

onMounted(async () => {
  try {
    const [{ createElement }, { createRoot }, { InventoryComparison }] =
      await Promise.all([
        import('react'),
        import('react-dom/client'),
        import('./InventoryComparison'),
      ]);
    if (disposed || !host.value) return;
    const root = createRoot(host.value);
    reactRoot = root;
    render = () =>
      root.render(createElement(InventoryComparison, { dark: isDark.value }));
    render();
  } catch (error) {
    if (disposed) return;
    loadError.value = true;
    console.error('Inventory comparison could not load', error);
  }
});

watch(isDark, () => render?.());

onBeforeUnmount(() => {
  disposed = true;
  reactRoot?.unmount();
});
</script>

<template>
  <section
    class="inventory-comparison-demo"
    aria-label="Editable inventory comparison"
  >
    <p v-if="loadError" role="alert">
      The inventory comparison could not load.
    </p>
    <div v-else ref="host">
      <p>Loading the inventory comparison…</p>
    </div>
  </section>
</template>
