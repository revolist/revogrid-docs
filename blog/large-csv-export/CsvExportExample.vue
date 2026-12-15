<script setup lang="ts">
import { onMounted, ref, shallowRef, watch } from 'vue';
import { useData } from 'vitepress';
import { Button as UiButton } from '@revolist/ui/vue';
import type { ExportCsvWorkerPlugin } from '@revolist/revogrid-pro';
import '@revolist/ui/styles.css';

const { isDark } = useData();
const host = ref<HTMLDivElement>();
const exporter = shallowRef<ExportCsvWorkerPlugin>();
const busy = ref(false);
const error = ref('');
let grid: HTMLRevoGridElement | undefined;

watch(isDark, (dark) => {
  if (grid) grid.theme = dark ? 'darkCompact' : 'compact';
});

onMounted(async () => {
  try {
    const [{ defineCustomElements }, { ExportCsvWorkerPlugin }] =
      await Promise.all([
        import('@revolist/revogrid/loader'),
        import('@revolist/revogrid-pro'),
      ]);
    if (!host.value) {
      return;
    }

    defineCustomElements();
    await customElements.whenDefined('revo-grid');
    if (!host.value) {
      return;
    }

    grid = document.createElement('revo-grid');
    grid.setAttribute('aria-label', 'Sample orders for CSV export');
    grid.style.height = '240px';
    grid.theme = isDark.value ? 'darkCompact' : 'compact';
    grid.readonly = true;
    grid.filter = true;
    grid.columns = [
      { prop: 'id', name: 'Order ID', size: 120, sortable: true },
      { prop: 'customer', name: 'Customer', size: 160, sortable: true },
      { prop: 'amount', name: 'Amount', size: 120, sortable: true },
    ];
    grid.plugins = [ExportCsvWorkerPlugin];
    host.value.append(grid);
    grid.source = Array.from({ length: 10_000 }, (_, index) => ({
      id: index + 1,
      customer: ['Alpine, Inc.', 'North "Star"', 'Élan'][index % 3],
      amount: ((index * 17) % 20_000) / 100,
    }));
    const plugins = await grid.getPlugins();
    exporter.value = plugins.find(
      (plugin) => plugin instanceof ExportCsvWorkerPlugin,
    );
    if (!exporter.value) {
      error.value = 'CSV export could not start.';
    }
  } catch {
    error.value = 'The sample grid could not load.';
  }
});

async function download() {
  if (!exporter.value || busy.value) {
    return;
  }
  busy.value = true;
  error.value = '';
  try {
    await exporter.value.exportFile({ filename: 'sample-orders', bom: true });
  } catch {
    error.value = 'Could not download the CSV. Try again.';
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <div
    class="blog-demo-card csv-export-example"
    :data-theme="isDark ? 'dark' : 'light'"
  >
    <div class="csv-export-action">
      <UiButton
        type="button"
        size="compact"
        :disabled="!exporter"
        :busy="busy"
        :on-click="download"
      >
        {{ busy ? 'Preparing CSV…' : 'Download CSV' }}
      </UiButton>
    </div>
    <p v-if="error" role="alert">{{ error }}</p>
    <div ref="host" :aria-busy="busy" />
  </div>
</template>

<style scoped>
.csv-export-example {
  margin-block: 16px 24px;
  padding: 12px;
  min-width: 0;
}

.csv-export-action {
  margin-bottom: 12px;
}
</style>
