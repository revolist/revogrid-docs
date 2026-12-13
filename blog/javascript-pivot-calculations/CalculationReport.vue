<script setup>
import { Dropdown } from '@revolist/ui/vue';
import { VueSegmentedSwitch as SegmentedSwitch } from '@revolist/ui/vue-segmented-switch';
import { useData } from 'vitepress';
import { computed, onMounted, ref, useId, watch } from 'vue';
import '@revolist/ui/styles.css';
import {
  periods,
  prepare,
  report,
  source,
} from '../../examples/pivot-workflows/calculation-report.mjs';

const { isDark } = useData();
const theme = computed(() => (isDark.value ? 'dark' : 'light'));
const quantityLabelId = useId();
const quantityOptions = [0, 2, 6, 12].map((units) => ({
  value: units,
  label: `${units} units`,
}));
const quantityConfig = computed(() => ({
  ariaLabelledBy: quantityLabelId,
  search: false,
  theme: theme.value,
}));
const viewOptions = [
  { value: 'region', label: 'By region' },
  { value: 'quarter', label: 'By quarter' },
];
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
  <section
    class="blog-demo-card calc-workspace"
    aria-label="Interactive sales Pivot report"
    :data-theme="theme"
  >
    <div class="calc-top">
      <div>
        <span class="calc-period">January – June 2026</span>
        <strong class="calc-title">Sales analysis</strong>
      </div>
      <div class="calc-input">
        <span :id="quantityLabelId">Units on the $30 order</span>
        <Dropdown
          v-model="quantity"
          class-name="rv-select"
          :source="quantityOptions"
          :config="quantityConfig"
        />
      </div>
    </div>
    <div class="calc-tabs">
      <SegmentedSwitch
        :value="view"
        :options="viewOptions"
        aria-label="Group sales"
        role="radiogroup"
        :on-change="(value) => (view = value)"
      />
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
                <span v-if="result.isRegion && !row.total" class="calc-share">
                  <span class="calc-share-track" aria-hidden="true">
                    <i :style="{ width: row.share * 100 + '%' }"></i>
                  </span>
                  <span class="calc-share-value">{{ row.second }}</span>
                </span>
                <template v-else>{{ row.second }}</template>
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
  padding: clamp(14px, 3vw, 28px);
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
.calc-tabs {
  display: inline-flex;
  margin: 18px 0 14px;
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
  align-items: center;
  gap: 7px;
}
.calc-share-track {
  display: flex;
  width: clamp(22px, 5vw, 55px);
  height: 5px;
  background: var(--vp-c-divider);
  border-radius: 4px;
  overflow: hidden;
}
.calc-share-track i {
  background: #368b83;
  border-radius: inherit;
}
.calc-share-value {
  min-width: 7ch;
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
