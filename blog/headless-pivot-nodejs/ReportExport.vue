<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue';
import {
  report,
  source,
} from '../../examples/pivot-workflows/headless-report.mjs';

const formats = {
  csv: { name: 'sales.csv', mime: 'text/csv', build: (c) => c.exportCsv() },
  xlsx: {
    name: 'sales.xlsx',
    mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    build: (c) => c.exportXlsx(),
  },
  html: {
    name: 'sales.html',
    mime: 'text/html',
    build: (c) => c.buildPrintTable(),
  },
  json: {
    name: 'report.json',
    mime: 'application/json',
    build: (c) => c.exportReportJson(),
  },
};
const format = ref('csv');
const region = ref('All regions');
const rows = ref([]);
const count = ref(0);
const loading = ref(true);
const error = ref('');
let controller;
let disposed = false;

async function refresh() {
  loading.value = true;
  error.value = '';
  try {
    const records = source.filter(
      (row) => region.value === 'All regions' || row.region === region.value,
    );
    const outcome = await controller.replaceSource(records);
    if (disposed) return;
    if (outcome.status !== 'committed') throw new Error('Refresh failed');
    const model = controller.getSnapshot().view.model;
    const columns = model.columns.flatMap(
      (column) => column.children ?? [column],
    );
    const sales = columns.find((column) => column.name === 'Sales').prop;
    const average = columns.find(
      (column) => column.name === 'Average order',
    ).prop;
    rows.value = [...model.source, ...model.pinnedBottomSource].map(
      (row, i) => ({
        name: i < model.source.length ? row.region : 'Grand total',
        sales: row[sales].toFixed(2),
        average: row[average].toFixed(2),
      }),
    );
    count.value = records.length;
  } catch {
    error.value = 'The report could not run. Reload the page to try again.';
  } finally {
    loading.value = false;
  }
}

onMounted(async () => {
  try {
    const { createPivotController } = await import('@revolist/pivot/headless');
    if (disposed) return;
    controller = createPivotController({ report, source: [] });
    await refresh();
  } catch {
    error.value =
      'The reporting engine could not load. Reload the page to try again.';
    loading.value = false;
  }
});
onBeforeUnmount(() => {
  disposed = true;
  controller?.dispose();
});

function download() {
  const file = formats[format.value];
  try {
    const url = URL.createObjectURL(
      new Blob([file.build(controller)], { type: file.mime }),
    );
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = file.name;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    error.value = 'The file could not be exported. Run the report again.';
  }
}
</script>

<template>
  <section class="export-job" aria-label="Interactive sales export">
    <div class="report-paper">
      <header>
        <strong>Regional sales report</strong>
        <span>{{ count }} source {{ count === 1 ? 'order' : 'orders' }}</span>
      </header>
      <table>
        <thead>
          <tr>
            <th scope="col">Region</th>
            <th scope="col">Sales</th>
            <th scope="col">Average order</th>
          </tr>
        </thead>
        <tbody v-if="rows.length">
          <tr v-for="row in rows" :key="row.name">
            <th scope="row">{{ row.name }}</th>
            <td>{{ row.sales }}</td>
            <td>{{ row.average }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="export-controls">
      <label
        >Source orders<select
          v-model="region"
          :disabled="loading || !controller"
          @change="refresh"
        >
          <option
            v-for="value in ['All regions', 'North', 'South']"
            :key="value"
          >
            {{ value }}
          </option>
        </select></label
      >
      <label
        >File format<select v-model="format">
          <option v-for="(file, key) in formats" :key="key" :value="key">
            {{ key.toUpperCase() }}
          </option>
        </select></label
      >
      <button type="button" :disabled="loading || !!error" @click="download">
        Download {{ formats[format].name }}
      </button>
    </div>
    <p v-if="loading || error" role="status">
      {{ error || 'Running report…' }}
    </p>
  </section>
</template>
<style scoped>
.export-job {
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  overflow: hidden;
  background: var(--vp-c-bg);
}
.report-paper {
  padding: clamp(16px, 4vw, 36px);
}
.report-paper header {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 20px;
  justify-content: space-between;
  margin-bottom: 22px;
}
.report-paper header strong {
  font:
    600 clamp(20px, 3vw, 26px)/1.2 Georgia,
    serif;
  color: var(--vp-c-text-1);
}
.report-paper header span {
  color: var(--vp-c-text-2);
  font-size: 13px;
}
.export-job table {
  display: table;
  width: 100%;
  margin: 0;
  border-collapse: collapse;
  font-variant-numeric: tabular-nums;
}
.export-job th,
.export-job td {
  background: transparent;
  color: var(--vp-c-text-1);
  padding: 12px 8px;
  border: 0;
  text-align: right;
}
.export-job tr {
  border: 0;
  border-bottom: 1px solid var(--vp-c-divider);
  background: transparent;
}
.export-job th:first-child {
  text-align: left;
}
.export-job thead th {
  font-size: 12px;
  color: var(--vp-c-text-2);
}
.export-job tbody th {
  font-weight: 500;
}
.export-job tbody tr:last-child {
  background: var(--vp-c-brand-soft);
}
.export-job tbody tr:last-child > * {
  font-weight: 700;
}
.export-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  gap: 12px;
  padding: 16px clamp(16px, 4vw, 36px);
  border-top: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
}
.export-controls label {
  display: grid;
  gap: 4px;
  font-size: 12px;
  font-weight: 600;
}
.export-controls select,
.export-controls button {
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  min-height: 36px;
  padding: 5px 12px;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  font-size: 14px;
}
.export-controls button {
  color: white;
  background: #087451;
  cursor: pointer;
}
.export-controls button:disabled {
  opacity: 0.55;
}
.export-job p {
  padding: 0 16px;
}
</style>
