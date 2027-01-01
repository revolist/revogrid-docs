<script setup>
import { computed, onMounted, ref, shallowRef, watch } from 'vue';
import {
  bytes,
  pivotTickets,
  sizes,
  tickets,
  ticketCsv,
} from './ticket-payload.mjs';

const ready = ref(false);
onMounted(() => {
  ready.value = true;
});

const count = ref(10000);
const shape = ref('full');
const number = new Intl.NumberFormat('en-US');
const input = computed(() => {
  const data = tickets(count.value, shape.value);
  return { data, size: bytes(data) };
});
const queue = ref('Billing');
const detail = computed(() => {
  if (shape.value === 'summary') return null;
  const rows = input.value.data.filter((row) => row.Queue === queue.value);
  const longest = rows.reduce((a, b) => (b.Minutes > a.Minutes ? b : a));
  return {
    rows,
    longest,
    minutes: rows.reduce((sum, row) => sum + row.Minutes, 0),
  };
});

function csvBlob(rows) {
  return new Blob([ticketCsv(rows)], { type: 'text/csv;charset=utf-8' });
}

const csv = computed(() =>
  shape.value === 'trim' ? csvBlob(input.value.data) : null,
);

function saveDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function downloadInput(format) {
  const blob =
    format === 'csv'
      ? csv.value
      : new Blob([JSON.stringify(input.value.data)], {
          type: 'application/json',
        });
  if (blob)
    saveDownload(blob, `tickets-${count.value}-${shape.value}.${format}`);
}

function downloadQueue() {
  if (!detail.value || !result.value.length) return;
  saveDownload(
    csvBlob(detail.value.rows),
    `tickets-${count.value}-${queue.value.toLowerCase()}.csv`,
  );
}

const started = ref(false);
const result = shallowRef([]);
const failed = ref(false);
watch([started, input], async ([active, { data }], _, onCleanup) => {
  if (!active) return;
  let stale = false;
  onCleanup(() => {
    stale = true;
  });
  result.value = [];
  failed.value = false;
  try {
    const rows = await pivotTickets(data);
    if (!stale) result.value = rows;
  } catch {
    if (!stale) failed.value = true;
  }
});
</script>

<template>
  <section class="tickets" aria-label="Ticket payload comparison">
    <div class="controls">
      <label
        >Ticket count
        <select :disabled="!ready" v-model="count">
          <option v-for="n in sizes" :key="n" :value="n">
            {{ number.format(n) }}
          </option>
        </select>
      </label>
      <label
        >Send to Pivot
        <select :disabled="!ready" v-model="shape">
          <option value="full">Tickets with notes</option>
          <option value="trim">Tickets without notes</option>
          <option value="summary">Queue totals only</option>
        </select>
      </label>
    </div>
    <div class="measure" aria-live="polite">
      <strong>{{ number.format(input.size) }} bytes</strong>
      <span>{{ number.format(input.data.length) }} JSON rows</span>
      <div class="track" aria-hidden="true">
        <div :style="{ width: Math.min(input.size / 40000, 100) + '%' }" />
      </div>
      <span
        >{{ input.size > 1000000 ? 'Above' : 'Below' }} the 1 MB reference</span
      >
    </div>
    <p v-if="shape === 'summary'">
      Each row holds one queue’s total minutes. Individual tickets are
      unavailable.
    </p>
    <p v-else>
      Each row includes a ticket ID, queue and minutes{{
        shape === 'full' ? ', plus a note' : ''
      }}.
    </p>
    <button
      v-if="!started"
      type="button"
      :disabled="!ready"
      @click="started = true"
    >
      Run report
    </button>
    <div role="status" v-else>
      <template v-if="failed"
        >Could not load the report. Reload the page to try again.</template
      >
      <template v-else-if="!result.length">Calculating minutes…</template>
      <table v-else aria-label="RevoGrid Pivot results">
        <thead>
          <tr>
            <th scope="col">Queue</th>
            <th scope="col">Minutes</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in result" :key="row.queue">
            <th scope="row">{{ row.queue }}</th>
            <td>{{ number.format(row.minutes) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-if="result.length && detail" class="inspect">
      <label
        >Inspect queue
        <select :disabled="!ready" v-model="queue">
          <option v-for="name in ['Access', 'Billing', 'Orders']" :key="name">
            {{ name }}
          </option>
        </select>
      </label>
      <div aria-live="polite">
        <strong
          >{{ number.format(detail.rows.length) }} tickets ·
          {{ number.format(detail.minutes) }} minutes</strong
        >
        <div>
          One of the longest is {{ detail.longest.Ticket }} ({{
            detail.longest.Minutes
          }}
          minutes).
        </div>
        <div v-if="detail.longest.Note">{{ detail.longest.Note }}</div>
        <div v-else>Use the ID to look up the missing note.</div>
      </div>
      <button
        class="download queue-download"
        type="button"
        @click="downloadQueue"
      >
        Download {{ queue }} tickets (CSV)
      </button>
    </div>
    <button
      class="download"
      type="button"
      :disabled="!ready"
      @click="downloadInput('json')"
    >
      Download input JSON
    </button>
    <button
      v-if="csv"
      type="button"
      class="download"
      @click="downloadInput('csv')"
    >
      Download CSV · {{ number.format(csv.size) }} bytes
    </button>
  </section>
</template>

<style scoped>
.tickets {
  padding: clamp(14px, 3vw, 24px);
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  margin: 24px 0;
  font-size: 15px;
  line-height: 1.5;
  font-variant-numeric: tabular-nums;
}
.controls {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 210px), 1fr));
  gap: 12px;
}
label {
  font-weight: 600;
}
select,
button {
  display: block;
  width: 100%;
  min-height: 44px;
  font-size: 16px;
  border-radius: 7px;
  cursor: pointer;
}
select {
  margin-top: 5px;
  padding: 6px;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  appearance: auto;
  border: 1px solid var(--vp-c-divider);
  font-weight: normal;
}
button {
  background: var(--vp-button-brand-bg);
  color: var(--vp-button-brand-text);
  font-weight: 600;
}
button:hover {
  background: var(--vp-button-brand-hover-bg);
}
:is(button, select):focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 3px;
}
.measure {
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
  padding: 14px;
  margin-top: 20px;
  color: var(--vp-c-text-2);
}
.measure strong {
  display: block;
  font-size: 20px;
  color: var(--vp-c-text-1);
}
.track {
  position: relative;
  margin: 12px 0;
  height: 10px;
  background: var(--vp-c-divider);
  border-radius: 6px;
}
.track div {
  height: 100%;
  background: var(--vp-c-brand-1);
  border-radius: inherit;
}
.track::after {
  content: '';
  position: absolute;
  top: -4px;
  bottom: -4px;
  left: 25%;
  border-left: 2px solid var(--vp-c-text-1);
}
.tickets table {
  display: table;
  width: 100%;
  margin: 0;
}
.tickets :is(th, td) {
  text-align: left;
  background: transparent;
  padding: 7px 10px;
  border: 0;
  border-bottom: 1px solid var(--vp-c-divider);
}
.tickets tr > :last-child {
  text-align: right;
}
.tickets tbody th {
  font-weight: normal;
}
.tickets tbody tr:last-child > * {
  background: var(--vp-c-brand-soft);
  font-weight: 600;
}
.inspect {
  display: grid;
  gap: 10px;
  margin-top: 14px;
}
.download {
  margin-top: 14px;
  color: var(--vp-c-brand-1);
  border: 1px solid currentColor;
  background: transparent;
}
.queue-download {
  margin-top: 0;
}
.download:hover {
  background: var(--vp-c-brand-soft);
}
</style>
