<script setup lang="ts">
import {
  computed,
  defineAsyncComponent,
  ref,
  shallowRef,
  triggerRef,
} from 'vue';
import { useData } from 'vitepress';

const VGrid = defineAsyncComponent(() => import('@revolist/vue3-datagrid'));
const { isDark } = useData();
const columns = [
  { prop: 'block', name: 'Block', size: 110, readonly: true },
  { prop: 'release', name: 'Release', size: 128 },
  { prop: 'held', name: 'Held', size: 105, readonly: true },
  { prop: 'booked', name: 'Booked', size: 128, readonly: true },
];
const seed = [
  { block: 'B-14', release: '4', held: 30, booked: 22 },
  { block: 'B-15', release: '3', held: 20, booked: 12 },
  { block: 'B-16', release: '0', held: 18, booked: 16 },
];
const rows = shallowRef(seed.map((row) => ({ ...row })));
function edited() {
  triggerRef(rows);
}
const reserve = ref(2);
const busy = ref(false);
const error = ref(false);
const review = computed(() =>
  rows.value.map((row) => {
    const limit = Math.max(0, row.held - row.booked - reserve.value);
    const release = Number(row.release);
    const valid = /^\d+$/.test(String(row.release)) && release <= limit;
    return { ...row, release, limit, valid };
  }),
);
const invalid = computed(() => review.value.find((row) => !row.valid));
const payload = computed(() =>
  JSON.stringify(
    review.value.map(({ block, release }) => ({ block, release })),
    null,
    0,
  ),
);

async function download() {
  if (busy.value || invalid.value) return;
  const snapshot = review.value;
  const minimum = reserve.value;
  busy.value = true;
  error.value = false;
  try {
    const { default: ExcelJS } = await import('exceljs');
    const book = new ExcelJS.Workbook();
    const blocks = book.addWorksheet('Blocks');
    const policy = book.addWorksheet('Policy');
    policy.addRows([
      ['Rule', 'Rooms'],
      ['Reserve per block', minimum],
    ]);
    policy.getCell('B2').name = 'RoomReserve';
    blocks.addRow(['Block', 'Release', 'Held', 'Booked', 'Limit', 'Decision']);
    snapshot.forEach(({ block, release, held, booked, limit }, index) => {
      const n = index + 2;
      blocks.addRow([
        block,
        release,
        held,
        booked,
        { formula: `MAX(0,C${n}-D${n}-RoomReserve)`, result: limit },
        { formula: `IF(B${n}>E${n},"Review","OK")`, result: 'OK' },
      ]);
    });
    for (const sheet of [blocks, policy]) {
      sheet.getRow(1).font = { bold: true };
      sheet.columns.forEach((column) => {
        column.width = 15;
      });
    }
    policy.getColumn(1).width = 24;
    const bytes = await book.xlsx.writeBuffer();
    const link = document.createElement('a');
    link.href = URL.createObjectURL(
      new Blob([new Uint8Array(bytes)], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      }),
    );
    link.download = 'room-release.xlsx';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  } catch {
    error.value = true;
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <section class="room-check" aria-label="Workbook check">
    <div class="room-tools">
      <strong>Group reservations</strong>
      <label
        >Reserve per block
        <select v-model.number="reserve">
          <option v-for="n in [0, 1, 2, 3, 4]" :key="n" :value="n">
            {{ n }}
          </option>
        </select>
      </label>
    </div>
    <ClientOnly>
      <VGrid
        style="min-height: 0; height: 164px; width: 100%"
        :theme="isDark ? 'darkCompact' : 'compact'"
        :columns="columns"
        :source="rows"
        :row-size="36"
        stretch="last"
        @afteredit="edited"
      />
    </ClientOnly>
    <div role="status">
      <template v-if="invalid"
        >{{ invalid.block }} needs review. Enter a whole number from 0 to
        {{ invalid.limit }} in Release.</template
      >
      <template v-else>
        <strong>Reservation service preview</strong>
        <code>{{ payload }}</code>
      </template>
    </div>
    <div class="room-tools">
      <span>Excel · Blocks + Policy</span>
      <button type="button" :disabled="busy || !!invalid" @click="download">
        {{ busy ? 'Preparing…' : 'Download XLSX' }}
      </button>
    </div>
    <div v-if="error" role="alert">
      Couldn’t create the workbook. Try downloading again.
    </div>
  </section>
</template>

<style scoped>
.room-check {
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  padding: 16px;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  font-size: 14px;
}
.room-tools,
label {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
}
.room-check select,
.room-check button {
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  padding: 5px 12px;
  cursor: pointer;
}
.room-check select {
  appearance: auto;
  background: var(--vp-c-bg);
}
.room-check button {
  color: var(--vp-button-brand-text);
  background: var(--vp-button-brand-bg);
}
.room-check button:disabled {
  opacity: 0.55;
  cursor: default;
}
.room-check code {
  display: block;
  overflow-wrap: anywhere;
  padding: 8px;
}
</style>
