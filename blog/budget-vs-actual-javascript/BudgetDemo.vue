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
  <section aria-label="Budget variance">
    <p v-if="failed" role="alert">
      Could not load the budget report. Reload to try again.
    </p>
    <div v-else ref="host">Loading the budget report…</div>
  </section>
</template>
