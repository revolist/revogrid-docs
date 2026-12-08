<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useData } from 'vitepress';

const { isDark } = useData();
const host = ref<HTMLElement>();
const loadError = ref(false);
let reactRoot: { unmount(): void } | undefined;
let render: (() => void) | undefined;
let disposed = false;

onMounted(async () => {
  try {
    const [{ createElement }, { createRoot }, { BookingCalendar }] =
      await Promise.all([
        import('react'),
        import('react-dom/client'),
        import('./BookingCalendar'),
      ]);
    if (disposed || !host.value) return;
    const root = createRoot(host.value);
    reactRoot = root;
    render = () =>
      root.render(createElement(BookingCalendar, { dark: isDark.value }));
    render();
  } catch (error) {
    if (disposed) return;
    loadError.value = true;
    console.error('Booking calendar example could not load', error);
  }
});

watch(isDark, () => render?.());

onBeforeUnmount(() => {
  disposed = true;
  render = undefined;
  reactRoot?.unmount();
});
</script>

<template>
  <section
    class="booking-calendar-example"
    aria-label="Interactive room booking calendar"
  >
    <p v-if="loadError" role="alert">
      The booking example could not load. Reload the page to try again.
    </p>
    <div v-else ref="host">
      <p role="status">Loading the booking calendar…</p>
    </div>
  </section>
</template>

<style scoped>
.booking-calendar-example {
  padding: clamp(12px, 3vw, 24px);
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}
</style>
