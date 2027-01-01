<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from 'vue';

const ready = ref(false);
onMounted(() => {
  ready.value = true;
});

const hours = ref<number | ''>(12);
const rate = 90;
const originalHours = 8;
const formula = 'Inputs!B2*Inputs!B3';
const valid = computed(
  () =>
    typeof hours.value === 'number' &&
    Number.isInteger(hours.value) &&
    hours.value >= 0 &&
    hours.value <= 1000,
);
const amount = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
}).format;
const busy = ref(false);
const error = ref(false);
const report = shallowRef<{
  original: number;
  updated: number;
  originalFile: Blob;
  updatedFile: Blob;
}>();

async function check() {
  const quantity = hours.value;
  if (typeof quantity !== 'number' || !valid.value || busy.value) return;
  busy.value = true;
  error.value = false;
  report.value = undefined;
  try {
    const { default: ExcelJS } = await import('exceljs');
    const book = new ExcelJS.Workbook();
    const inputs = book.addWorksheet('Inputs');
    const quote = book.addWorksheet('Quote');
    inputs.addRows([
      ['Input', 'Value'],
      ['Hours', originalHours],
      ['Rate (USD)', rate],
    ]);
    quote.addRows([
      ['Work', 'Total (USD)'],
      ['Design', { formula, result: originalHours * rate }],
    ]);
    for (const sheet of [inputs, quote]) {
      sheet.getRow(1).font = { bold: true };
      sheet.getColumn(1).width = 22;
      sheet.getColumn(2).width = 20;
    }
    quote.getCell('B2').numFmt = '"$"#,##0';
    inputs.getCell('B2').value = quantity;

    async function inspect() {
      const bytes = await book.xlsx.writeBuffer();
      const reopened = new ExcelJS.Workbook();
      await reopened.xlsx.load(bytes);
      const total = reopened.getWorksheet('Quote')?.getCell('B2');
      if (
        total?.formula !== formula ||
        typeof total.result !== 'number' ||
        reopened.getWorksheet('Inputs')?.getCell('B2').value !== quantity
      )
        throw new Error('Unexpected quote data');
      return { result: total.result, bytes };
    }

    const before = await inspect();
    quote.getCell('B2').value = { formula, result: quantity * rate };
    const after = await inspect();
    if (
      before.result !== originalHours * rate ||
      after.result !== quantity * rate
    )
      throw new Error('Unexpected total');
    const xlsx = (bytes: typeof after.bytes) =>
      new Blob([new Uint8Array(bytes)], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
    report.value = {
      original: before.result,
      updated: after.result,
      originalFile: xlsx(before.bytes),
      updatedFile: xlsx(after.bytes),
    };
  } catch {
    error.value = true;
  } finally {
    busy.value = false;
  }
}

function download(previous: boolean) {
  if (!report.value) return;
  const link = document.createElement('a');
  link.href = URL.createObjectURL(
    previous ? report.value.originalFile : report.value.updatedFile,
  );
  link.download = previous
    ? 'design-quote-previous-cache.xlsx'
    : 'design-quote.xlsx';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
</script>

<template>
  <section class="quote-check" aria-label="Workbook cache experiment">
    <strong>Design quote · $90 per hour</strong>
    <form class="controls" @submit.prevent="check">
      <label
        >Hours
        <input
          v-model.number="hours"
          type="number"
          min="0"
          max="1000"
          required
          :aria-invalid="!valid"
          :disabled="!ready"
          :readonly="busy"
          @input="
            report = undefined;
            error = false;
          "
      /></label>
      <button
        type="submit"
        :disabled="!ready || !valid"
        :aria-disabled="!ready || busy || !valid"
      >
        {{ busy ? 'Reading files…' : 'Run XLSX check' }}
      </button>
    </form>
    <div role="status">
      <span v-if="!valid">Enter 0 to 1,000 whole hours.</span>
      <span v-else-if="error"
        >Could not read the generated workbook. Try again or reload this
        page.</span
      >
      <template v-else-if="report">
        <div>
          Quote!B2 · <code>={{ formula }}</code>
        </div>
        <div class="results">
          <div>
            Input edit only<strong>{{ amount(report.original) }}</strong>
          </div>
          <div>
            Updated cache<strong>{{ amount(report.updated) }}</strong>
          </div>
        </div>
        <span>{{
          report.original === report.updated
            ? 'Both match the original eight hours. Change the hours to expose a stale result.'
            : 'Same formula in both files. Only the second total matches the new hours.'
        }}</span>
      </template>
      <span v-else>{{
        busy
          ? 'Saving and reopening both versions in your browser…'
          : 'Original quote · 8 hours · $720'
      }}</span>
    </div>
    <div v-if="report" class="controls">
      <button type="button" @click="download(false)">
        Download updated XLSX
      </button>
      <button type="button" class="previous" @click="download(true)">
        Download XLSX with old total
      </button>
    </div>
  </section>
</template>

<style scoped>
.quote-check {
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  padding: 1.2rem;
  display: grid;
  gap: 1rem;
  font-variant-numeric: tabular-nums;
}
code {
  overflow-wrap: anywhere;
}
.controls,
.results {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  align-items: center;
}
.results > div {
  padding: 0.8rem;
  background: var(--vp-c-bg-soft);
  border-radius: 8px;
  flex: 1 1 9rem;
  margin-bottom: 0.5rem;
}
.results strong {
  display: block;
  color: var(--vp-c-brand-1);
  font-size: 1.35rem;
}
input,
button {
  padding: 0.55rem 0.85rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  min-height: 44px;
}
input {
  width: 6rem;
  margin-left: 0.4rem;
}
button {
  background: var(--vp-button-brand-bg);
  color: var(--vp-button-brand-text);
  justify-self: start;
}
button.previous {
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
}
button:hover:enabled {
  color: var(--vp-button-brand-text);
  background: var(--vp-button-brand-hover-bg);
}
button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
button:focus-visible,
input:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 3px;
}
</style>
