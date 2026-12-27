<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';

const host = ref<HTMLElement>();
let destroy: (() => void) | undefined;
let disposed = false;

onMounted(async () => {
  try {
    const { mount } = await import('./mount');
    if (!host.value || disposed) return;
    destroy = await mount(host.value);
    if (disposed) destroy();
  } catch (error) {
    if (host.value)
      host.value.textContent =
        'Could not load the stock editor. Reload to try again.';
    console.error(error);
  }
});

onBeforeUnmount(() => {
  disposed = true;
  destroy?.();
});
</script>

<template>
  <section
    class="blog-demo-card blog-demo-card--padded"
    aria-label="Stock threshold editor"
  >
    <div ref="host">Loading stock editor…</div>
  </section>
</template>
