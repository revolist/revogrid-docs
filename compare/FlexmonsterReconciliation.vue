<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import {
  invoiceSlice,
  invoices,
  mapInvoiceSlice,
  reconcileSlice,
} from './flexmonster-reconciliation.mjs';

const ready = ref(false);
onMounted(() => {
  ready.value = true;
});

const region = ref('delivery');
const aggregation = ref('sum');
const rows = ref([]);
const error = ref('');
const northOnly = ref(false);
const confirmNorthFilter = ref(false);
const filterApproved = computed(
  () =>
    northOnly.value && region.value === 'billing' && confirmNorthFilter.value,
);
const slice = computed(() => invoiceSlice(aggregation.value, northOnly.value));
const csv =
  'data:text/csv;charset=utf-8,' +
  encodeURIComponent(
    [
      'id,billing,delivery,amount',
      ...invoices.map(({ id, billing, delivery, amount }) =>
        [id, billing, delivery, amount].join(','),
      ),
    ].join('\r\n'),
  );
const differences = computed(
  () => rows.value.filter((row) => row.delta).length,
);
const mapping = computed(() => ({
  slice: slice.value,
  report:
    northOnly.value && !filterApproved.value
      ? null
      : mapInvoiceSlice(slice.value, region.value, {
          confirmNorthFilter: filterApproved.value,
        }),
}));
const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});
const started = ref(false);
watch(
  [slice, region, filterApproved, started],
  async ([input, field, approved], _, onCleanup) => {
    if (!started.value) return;
    let stale = false;
    onCleanup(() => {
      stale = true;
    });
    rows.value = [];
    error.value = '';
    try {
      const result = await reconcileSlice(input, field, undefined, {
        confirmNorthFilter: approved,
      });
      if (!stale) rows.value = result;
    } catch (cause) {
      if (!stale) error.value = cause.message;
    }
  },
);
</script>

<template>
  <section class="reconcile" aria-label="Invoice report migration">
    <div class="controls">
      <label
        >Map Region to
        <select :disabled="!ready" v-model="region" @change="started = true">
          <option value="delivery">Delivery region</option>
          <option value="billing">Billing region</option>
        </select>
      </label>
      <label
        >Amount (USD)
        <select
          :disabled="!ready"
          v-model="aggregation"
          @change="started = true"
        >
          <option value="sum">Sum</option>
          <option value="average">Average</option>
        </select>
      </label>
    </div>
    <label class="filter">
      <input
        type="checkbox"
        :disabled="!ready"
        v-model="northOnly"
        @change="started = true"
      />
      Try a North-only Flexmonster filter
    </label>
    <label v-if="northOnly && region === 'billing'" class="filter">
      <input type="checkbox" :disabled="!ready" v-model="confirmNorthFilter" />
      Confirm that the North member means billing region North
    </label>
    <button
      type="button"
      v-if="!started"
      :disabled="!ready"
      @click="started = true"
    >
      Run comparison
    </button>
    <p v-else role="status">
      <template v-if="error && northOnly">
        Migration stopped. {{ error }} Choose Billing region and confirm North’s
        meaning, or clear the source filter.
      </template>
      <template v-else-if="error"
        >Could not verify the report. Reload the page to retry.</template
      >
      <template v-else-if="!rows.length">Calculating invoice amounts…</template>
      <template v-else-if="differences"
        >{{ differences }} differences. Check invoice B, billed in North and
        delivered in South.</template
      >
      <template v-else-if="filterApproved">
        North and the filtered total both match the billing report.
      </template>
      <template v-else>All three amounts match the billing report.</template>
    </p>
    <table
      v-if="rows.length"
      aria-label="Approved amounts and RevoGrid Pivot results"
    >
      <thead>
        <tr>
          <th scope="col">Region</th>
          <th scope="col">Approved</th>
          <th scope="col">Pivot</th>
          <th scope="col">Delta</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.label">
          <th scope="row">
            {{
              row.label === 'Total' && aggregation === 'average'
                ? 'Overall'
                : row.label
            }}
          </th>
          <td>{{ usd.format(row.target) }}</td>
          <td>{{ usd.format(row.value) }}</td>
          <td :class="{ difference: row.delta }">
            {{ usd.format(row.delta) }}
          </td>
        </tr>
      </tbody>
    </table>
    <details>
      <summary>Inspect the three invoices</summary>
      <table aria-label="Invoice source">
        <thead>
          <tr>
            <th>ID</th>
            <th>Billing</th>
            <th>Delivery</th>
            <th>USD</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="invoice in invoices" :key="invoice.id">
            <th scope="row">{{ invoice.id }}</th>
            <td>{{ invoice.billing }}</td>
            <td>{{ invoice.delivery }}</td>
            <td>{{ invoice.amount }}</td>
          </tr>
        </tbody>
      </table>
      <a :href="csv" download="invoices.csv"
        >Download the three invoices (CSV)</a
      >
    </details>
    <details>
      <summary>Compare the Flexmonster slice and RevoGrid report</summary>
      <pre tabindex="0">{{ JSON.stringify(mapping, null, 2) }}</pre>
    </details>
  </section>
</template>

<style scoped>
button {
  background: var(--vp-button-brand-bg);
  color: var(--vp-button-brand-text);
  margin-top: 1rem;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-weight: 600;
}
button:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 3px;
}
.reconcile {
  margin-block: 1.5rem;
  overflow-x: auto;
  border: 1px solid var(--vp-c-divider);
  padding: clamp(10px, 3vw, 22px);
  border-radius: 12px;
}
.controls {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}
label {
  display: grid;
  flex: 1 1 10rem;
  font-size: 0.85rem;
  font-weight: 600;
}
.filter {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 1rem;
}
.filter input {
  accent-color: var(--vp-c-brand-1);
}
select {
  appearance: auto;
  font: inherit;
  background: var(--vp-c-bg);
  padding: 0.5rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  color: var(--vp-c-text-1);
}
summary,
select {
  cursor: pointer;
}
summary {
  padding: 0.4rem 0;
  color: var(--vp-c-brand-1);
}
:is(input, select, summary, pre):focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
}
table {
  display: table;
  width: 100%;
  font-variant-numeric: tabular-nums;
}
th,
td {
  padding: 0.45rem 0.25rem;
  text-align: right;
  font-size: clamp(0.74rem, 2vw, 0.9rem);
}
th:first-child {
  text-align: left;
}
.difference {
  background: var(--vp-c-warning-soft);
  font-weight: 700;
}
pre {
  background: var(--vp-c-bg-soft);
  overflow: auto;
  max-height: 22rem;
  padding: 1rem;
  font-size: 0.8rem;
}
</style>
