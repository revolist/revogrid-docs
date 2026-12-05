<script setup lang="ts">
import { onMounted, ref, shallowRef } from 'vue';
import type { ExportCsvWorkerPlugin } from '@revolist/rv-pro-trial';

const host = ref<HTMLDivElement>();
const exporter = shallowRef<ExportCsvWorkerPlugin>();
const busy = ref(false);
const error = ref('');

onMounted(async () => {
  try {
    const [{ defineCustomElements }, { ExportCsvWorkerPlugin }] =
      await Promise.all([
        import('@revolist/revogrid/loader'),
        import('@revolist/rv-pro-trial'),
      ]);
    if (!host.value) {
      return;
    }

    defineCustomElements();
    await customElements.whenDefined('revo-grid');
    if (!host.value) {
      return;
    }

    const grid = document.createElement('revo-grid');
    grid.setAttribute('aria-label', 'Sample orders for CSV export');
    grid.style.height = '240px';
    grid.readonly = true;
    grid.filter = true;
    grid.columns = [
      { prop: 'id', name: 'Order ID', sortable: true },
      { prop: 'customer', name: 'Customer', sortable: true },
      { prop: 'amount', name: 'Amount', sortable: true },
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
  <div class="csv-export-example">
    <button
      type="button"
      class="csv-export-action"
      :disabled="!exporter || busy"
      @click="download"
    >
      {{ busy ? 'Preparing CSV…' : 'Download CSV' }}
    </button>
    <p v-if="error" role="alert">{{ error }}</p>
    <div ref="host" :aria-busy="busy" />
  </div>
</template>

<style scoped>
.csv-export-example {
  margin-block: 16px 24px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  padding: 12px;
  min-width: 0;
}

.csv-export-action {
  margin-bottom: 12px;
  padding: 5px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  font-weight: 600;
}

.csv-export-action:hover:not(:disabled) {
  background: var(--vp-c-default-soft);
}

.csv-export-action:disabled {
  opacity: 0.6;
}
</style>
