<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, watch } from 'vue';

import { useData } from 'vitepress';

const { isDark } = useData();
const host = ref<HTMLElement>();
const failed = ref(false);
const ready = ref(false);
let render: (() => void) | undefined;
let restart: (() => void) | undefined;
let root: { unmount(): void } | undefined;
let disposed = false;

onMounted(async () => {
  try {
    const [{ createRoot }, { createElement }, { Calendars }] =
      await Promise.all([
        import('react-dom/client'),
        import('react'),
        import('../../examples/gantt-workflows/src/Calendars'),
        import('@revolist/revogrid-pro/styles.css'),
        import('@revolist/gantt/styles.css'),
      ]);
    if (disposed || !host.value) return;
    const reactRoot = createRoot(host.value);
    root = reactRoot;
    let version = 0;
    render = () =>
      reactRoot.render(
        createElement(Calendars, {
          key: version,
          theme: isDark.value ? 'darkCompact' : 'compact',
          embedded: true,
        }),
      );
    restart = () => {
      version++;
      render?.();
    };
    restart();
    ready.value = true;
  } catch {
    failed.value = true;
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
    class="work-calendar"
    aria-label="Interactive Gantt working calendar"
  >
    <p v-if="failed" role="alert">
      The calendar could not load. The React example below also runs locally.
    </p>
    <div v-else ref="host">
      <p role="status">Loading the project calendar…</p>
    </div>
    <button v-if="ready" class="reset" type="button" @click="restart">
      Restore original calendar
    </button>
  </section>
</template>

<style scoped>
.work-calendar {
  margin-block: 20px;
  padding: clamp(12px, 3vw, 22px);
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}
.work-calendar :deep(h3) {
  margin: 0;
  border: 0;
  padding: 0;
  font-size: 1.15rem;
}
.work-calendar :deep(.controls) {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.work-calendar :deep(button:not(revo-grid button)) {
  padding: 5px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  cursor: pointer;
}
.work-calendar :deep(.controls button:last-child) {
  background: var(--vp-c-brand-3);
  color: #10251c;
  font-weight: 600;
}
.work-calendar :deep(.calendar-finish) {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 12px;
  margin: 18px 0 8px;
  font-size: 0.9rem;
}
.work-calendar :deep(.calendar-finish span) {
  color: var(--vp-c-text-2);
}
.work-calendar :deep(.calendar-finish small) {
  flex-basis: 100%;
}

.work-calendar :deep(.calendar-project-view) {
  overflow-x: auto;
}
.work-calendar :deep(revo-grid) {
  height: 116px !important;
  min-height: 0 !important;
  min-width: 0;
  background: var(--vp-c-bg);
}
.work-calendar .reset {
  margin-top: 12px;
}
</style>
