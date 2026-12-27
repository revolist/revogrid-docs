<script setup>
import { onMounted, ref, watch } from 'vue';
import { useData } from 'vitepress';

const { isDark } = useData();
const host = ref();
const failed = ref(false);
let grid;
function theme() {
  if (grid) grid.theme = isDark.value ? 'darkCompact' : 'compact';
}
watch(isDark, theme);
onMounted(async () => {
  try {
    const { mountReport } = await import('./view.mjs');
    if (!host.value) return;
    grid = await mountReport(host.value, isDark.value);
    theme();
  } catch {
    failed.value = true;
  }
});
</script>

<template>
  <section
    class="blog-demo-card blog-demo-card--padded budget"
    aria-label="Budget variance"
  >
    <p v-if="failed" role="alert">
      Could not load the budget report. Reload to try again.
    </p>
    <div v-else ref="host">Loading the budget report…</div>
  </section>
</template>

<style scoped>
.budget {
  margin: 24px auto;
  max-width: 35rem;
  font-variant-numeric: tabular-nums;
}
.budget :deep(label) {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.budget :deep(select) {
  appearance: auto;
  padding: 6px;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
}
.budget :deep(select:focus-visible) {
  outline: 2px solid var(--vp-c-brand-1);
}
.budget :deep([role='status']) {
  font-size: 1.15rem;
  font-weight: 600;
}
.budget :deep(small) {
  display: block;
  line-height: 1.5;
  margin-top: 8px;
}
</style>
