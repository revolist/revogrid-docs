<script setup lang="ts">
import {
  computed,
  defineAsyncComponent,
  onMounted,
  onBeforeUnmount,
  ref,
  shallowRef,
  triggerRef,
} from 'vue';
import type { BeforeSaveDataDetails } from '@revolist/revogrid';
import {
  columns,
  createWorkbook,
  newBlocks,
  releaseRequest,
  reviewBlocks,
} from './room-release';

defineProps<{ dark?: boolean }>();
const VGrid = defineAsyncComponent(() => import('@revolist/vue3-datagrid'));
const host = ref<HTMLElement>();
const width = ref(0);
let resize: ResizeObserver;
onMounted(() => {
  resize = new ResizeObserver(([entry]) => {
    if (entry) width.value = Math.floor(entry.contentRect.width);
  });
  if (host.value) resize.observe(host.value);
});
onBeforeUnmount(() => resize?.disconnect());
const visibleColumns = computed(() => {
  const spare = Math.max(
    0,
    width.value - columns.reduce((n, c) => n + c.size, 0),
  );
  return columns.map((col) => ({
    ...col,
    size: col.size + Math.floor(spare / columns.length),
  }));
});

const rows = shallowRef(newBlocks());
const gridVersion = ref(0);

function applyEdit(event: CustomEvent<BeforeSaveDataDetails>) {
  event.preventDefault();
  const { model, prop, val } = event.detail;
  if (prop !== 'release' || !rows.value.some((row) => row === model)) return;

  // Commit before a close-triggered edit can race an export snapshot.
  rows.value = rows.value.map((row) =>
    row === model ? { ...row, release: val } : row,
  );
}

function edited() {
  triggerRef(rows);
}
const reserve = ref(2);
const busy = ref(false);
const error = ref(false);
const review = computed(() => reviewBlocks(rows.value, reserve.value));
const invalid = computed(() => review.value.find((row) => !row.valid));
const payload = computed(() =>
  invalid.value
    ? ''
    : JSON.stringify(releaseRequest(rows.value, reserve.value)),
);

function reset() {
  // Closing the previous editor must leave the new rows untouched.
  gridVersion.value += 1;
  rows.value = newBlocks();
  reserve.value = 2;
  error.value = false;
}

async function download() {
  if (busy.value) return;
  busy.value = true;
  error.value = false;
  try {
    // If the editor is still open, close it before taking the snapshot.
    const grid = host.value?.querySelector('revo-grid');
    if (!grid) return;
    if (grid.querySelector('revogr-edit input')) {
      await grid.clearFocus();
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      );
      if (grid.querySelector('revogr-edit input'))
        throw new Error('Editor still open');
    }
    const minimum = reserve.value;
    const snapshot = reviewBlocks(rows.value, minimum);
    if (snapshot.some((row) => !row.valid)) return;
    const { default: ExcelJS } = await import('exceljs');
    const book = createWorkbook(ExcelJS, snapshot, minimum);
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
  <section ref="host" class="room-check" aria-label="Workbook check">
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
    <div class="room-limits">
      <div
        v-for="row in review"
        :key="row.block"
        :class="{ 'room-invalid': !row.valid }"
      >
        <strong>{{ row.block }}</strong>
        <span>Limit {{ row.limit }}</span>
        <span>{{ row.valid ? 'OK' : 'Review' }}</span>
      </div>
    </div>
    <VGrid
      :key="gridVersion"
      style="min-height: 0; height: 164px; width: 100%"
      :theme="dark ? 'darkCompact' : 'compact'"
      :columns="visibleColumns"
      :source="rows"
      :row-size="36"
      :apply-on-close="true"
      @beforeedit="applyEdit"
      @afteredit="edited"
    />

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
      <button class="room-reset" type="button" :disabled="busy" @click="reset">
        Reset example
      </button>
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
  max-width: 700px;
  margin: 20px auto;
  font:
    14px/1.5 system-ui,
    sans-serif;
  color: var(--vp-c-text-1, #192e46);
  background: var(--vp-c-bg, #fff);
  border: 1px solid var(--vp-c-divider, #cdd7e3);
  border-radius: 12px;
  padding: 16px;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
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
  border: 1px solid var(--vp-c-divider, #cdd7e3);
  border-radius: 6px;
  padding: 5px 12px;
  cursor: pointer;
}
.room-check select {
  color: inherit;
  appearance: auto;
  background: var(--vp-c-bg, #fff);
}
.room-check button {
  color: var(--vp-button-brand-text, #fff);
  background: var(--vp-button-brand-bg, #1d50a6);
}
.room-check button:disabled {
  opacity: 0.55;
  cursor: default;
}
.room-check code {
  display: block;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
  background: var(--vp-c-bg-soft, #f3f6fa);
  padding: 8px;
}
.room-check button.room-reset {
  color: inherit;
  background: transparent;
}
.room-check :is(button, select) {
  min-height: 40px;
  font: inherit;
}
.room-check :is(button, select):focus-visible {
  outline: 2px solid var(--vp-c-brand-1, #1d50a6);
  outline-offset: 3px;
}
.room-limits {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.room-limits > div {
  padding: 8px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  column-gap: 8px;
  border-radius: 6px;
  background: #00a66a15;
}
.room-limits > .room-invalid {
  background: #e57e231e;
  color: var(--vp-c-danger-1, #922c16);
}
@media (max-width: 480px) {
  .room-check {
    padding: 8px;
  }
  .room-limits > div {
    flex-direction: column;
  }
}
</style>
