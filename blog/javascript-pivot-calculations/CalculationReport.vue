<script setup>
import { onMounted, ref, watch } from 'vue';
import {
  periods,
  prepare,
  report,
  source,
} from '../../examples/pivot-workflows/calculation-report.mjs';

const quantity = ref(2);
const view = ref('region');
const result = ref(null);
const problem = ref('');
const money = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});
const percent = new Intl.NumberFormat('en-US', {
  style: 'percent',
  maximumFractionDigits: 2,
});

onMounted(() => {
  watch(
    [quantity, view],
    async ([units, dimension], _, onCleanup) => {
      let cancelled = false;
      onCleanup(() => {
        cancelled = true;
      });
      let controller;
      problem.value = '';
      try {
        const { createPivotController } =
          await import('@revolist/pivot/headless');
        if (cancelled) return;
        const records = source.map((order) =>
          order.quarter === '2026-Q2'
            ? { ...order, quantity: units, revenue: order.price * units }
            : order,
        );
        controller = createPivotController({
          report: dimension === 'region' ? report : periods,
          source: prepare(records),
        });
        const outcome = await controller.refresh();
        if (cancelled) return;
        if (outcome.status !== 'committed') throw new Error('Refresh failed');
        const model = controller.getSnapshot().view.model;
        const fields = model.columns.flatMap(
          (column) => column.children ?? [column],
        );
        const get = (row, label) =>
          row[fields.find((field) => field.name === label).prop];
        const isRegion = dimension === 'region';
        const rows = [...model.source, ...model.pinnedBottomSource].map(
          (row, i) => {
            const lastValue = get(row, isRegion ? 'Weighted price' : 'Change');
            return {
              total: i >= model.source.length,
              label: i >= model.source.length ? 'Grand total' : row[dimension],
              revenue: money.format(get(row, 'Revenue')),
              share: isRegion ? get(row, 'Share') : null,
              second: isRegion
                ? percent.format(get(row, 'Share'))
                : money.format(get(row, 'Revenue to date')),
              last:
                lastValue == null
                  ? '—'
                  : (isRegion ? money : percent).format(lastValue),
            };
          },
        );
        result.value = { rows, isRegion };
      } catch {
        if (!cancelled)
          problem.value =
            'The report could not load. Reload the page to try again.';
      } finally {
        controller?.dispose();
      }
    },
    { immediate: true },
  );
});
</script>

<template>
  <section class="calc-workspace" aria-label="Interactive sales Pivot report">
    <div class="calc-top">
      <div>
        <span class="calc-period">January – June 2026</span>
        <strong class="calc-title">Sales analysis</strong>
      </div>
      <label class="calc-input"
        >Units on the $30 order
        <select v-model.number="quantity">
          <option v-for="units in [0, 2, 6, 12]" :key="units" :value="units">
            {{ units }} units
          </option>
        </select>
      </label>
    </div>
    <div class="calc-tabs" role="group" aria-label="Group sales">
      <button
        v-for="(label, key) in { region: 'By region', quarter: 'By quarter' }"
        :key="key"
        type="button"
        :aria-pressed="view === key"
        @click="view = key"
      >
        {{ label }}
      </button>
    </div>
    <div aria-live="polite">
      <p v-if="problem">{{ problem }}</p>
      <div v-else-if="result" class="calc-scroll">
        <table>
          <caption class="sr-only">
            Sales
            {{
              result.isRegion ? 'by region' : 'by quarter'
            }}, US dollars
          </caption>
          <thead>
            <tr>
              <th>{{ result.isRegion ? 'Region' : 'Quarter' }}</th>
              <th>Revenue</th>
              <th>{{ result.isRegion ? 'Share' : 'To date' }}</th>
              <th>{{ result.isRegion ? 'Price / unit' : 'Change' }}</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in result.rows"
              :key="row.label"
              :class="{ total: row.total }"
            >
              <th scope="row">{{ row.label }}</th>
              <td>{{ row.revenue }}</td>
              <td>
                <span
                  class="calc-share"
                  v-if="result.isRegion && !row.total"
                  aria-hidden="true"
                  ><i :style="{ width: row.share * 100 + '%' }"></i></span
                >{{ row.second }}
              </td>
              <td>{{ row.last }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else>Loading sales report…</p>
    </div>
  </section>
</template>

<style scoped>
.calc-workspace {
  margin: 22px 0;
  border: 1px solid var(--vp-c-divider);
  padding: clamp(14px, 3vw, 28px);
  border-radius: 14px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
}
.calc-top {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
}
.calc-period,
.calc-input {
  color: var(--vp-c-text-2);
  font-size: 0.79rem;
}
.calc-title {
  display: block;
  font-size: clamp(1.3rem, 3vw, 1.65rem);
  line-height: 1.4;
  letter-spacing: -0.025em;
}
.calc-input {
  display: grid;
  gap: 3px;
}
.calc-input select {
  appearance: auto;
  font: inherit;
  padding: 5px 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
}
.calc-tabs {
  display: inline-flex;
  gap: 3px;
  margin: 18px 0 14px;
  padding: 3px;
  border-radius: 7px;
  background: var(--vp-c-bg-soft);
}
.calc-tabs button {
  padding: 4px 12px;
  font-size: 0.82rem;
  border-radius: 5px;
  font-weight: 600;
}
.calc-tabs button[aria-pressed='true'] {
  background: var(--vp-c-bg);
  color: var(--vp-c-brand-1);
  box-shadow: 0 1px 3px #16203226;
}
.calc-workspace :is(button, select):focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}
.calc-scroll {
  overflow-x: auto;
}
.calc-workspace table {
  margin: 0;
  display: table;
  width: 100%;
  border-collapse: collapse;
  font-variant-numeric: tabular-nums;
}
.calc-workspace th,
.calc-workspace td {
  padding: 9px clamp(4px, 1.4vw, 12px);
  border: 0;
  text-align: right;
  white-space: nowrap;
  font-size: clamp(0.72rem, 1.8vw, 0.89rem);
}
.calc-workspace th:first-child {
  text-align: left;
}
.calc-workspace tr,
.calc-workspace th {
  background: transparent;
}
.calc-workspace thead th {
  color: var(--vp-c-text-2);
  font-size: 0.75rem;
}
.calc-workspace tr {
  border: 0;
  border-bottom: 1px solid var(--vp-c-divider);
}
.calc-share {
  display: inline-flex;
  vertical-align: middle;
  width: clamp(22px, 5vw, 55px);
  height: 5px;
  background: var(--vp-c-divider);
  border-radius: 4px;
  margin-right: 7px;
  overflow: hidden;
}
.calc-share i {
  background: #368b83;
  border-radius: inherit;
}
.calc-workspace tr.total {
  background: var(--vp-c-brand-soft);
  font-weight: 650;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
}
</style>
