<script setup lang="ts">
import { useData } from 'vitepress';
import { onMounted, ref, shallowRef } from 'vue';
import '@revolist/rv-pro-trial/styles.css';

const { isDark } = useData();
const grids = [
  { team: 'Design', rows: [{ task: 'Prototype', status: 'Draft' }] },
  { team: 'Engineering', rows: [{ task: 'Build', status: 'In progress' }] },
];
const columns = [
  { prop: 'task', name: 'Task', readonly: true },
  { prop: 'status', name: 'Status' },
];
const demo = shallowRef<{
  VGrid: typeof import('@revolist/vue3-datagrid').VGrid;
  Provider: typeof import('@revolist/rv-pro-trial/vue').GridControlsProvider;
  HistoryControls: typeof import('@revolist/rv-pro-trial/vue').HistoryControls;
  plugins: [typeof import('@revolist/rv-pro-trial').HistoryPlugin];
}>();
const loadFailed = ref(false);

onMounted(async () => {
  try {
    const [
      { VGrid },
      { GridControlsProvider, HistoryControls },
      { HistoryPlugin },
    ] = await Promise.all([
      import('@revolist/vue3-datagrid'),
      import('@revolist/rv-pro-trial/vue'),
      import('@revolist/rv-pro-trial'),
    ]);
    demo.value = {
      VGrid,
      Provider: GridControlsProvider,
      HistoryControls,
      plugins: [HistoryPlugin],
    };
  } catch {
    loadFailed.value = true;
  }
});
</script>

<template>
  <div v-if="demo" class="scoped-history-demo">
    <div
      v-for="{ team, rows } in grids"
      :key="team"
      role="group"
      :aria-label="team"
    >
      <strong>{{ team }}</strong>
      <component :is="demo.Provider">
        <component :is="demo.HistoryControls" />
        <component
          :is="demo.VGrid"
          class="scoped-history-grid"
          :aria-label="`${team} tasks`"
          :theme="isDark ? 'darkCompact' : 'compact'"
          :columns="columns"
          :plugins="demo.plugins"
          :source="rows"
        />
      </component>
    </div>
  </div>
  <p v-else-if="loadFailed" role="alert">The toolbar example could not load.</p>
  <p v-else>Loading the toolbar example…</p>
</template>

<style scoped>
.scoped-history-demo {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
  gap: 16px;
  margin-block: 16px 24px;
}

.scoped-history-demo > div {
  min-width: 0;
  padding: 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
}

.scoped-history-grid {
  height: 128px;
  min-height: 0;
}
</style>
