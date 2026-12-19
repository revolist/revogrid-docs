<template>
  <div
    class="xl-imported-workbook"
    :class="{ 'xl-imported-workbook--staging': !visible }"
    :aria-hidden="!visible || undefined"
    :inert="!visible || undefined"
  >
    <p class="xl-imported-disclosure">
      Values only. Formulas use their last saved results; formatting and merges
      are not copied. Export downloads the selected sheet's data.
    </p>
    <div ref="gridHost" class="xl-imported-grid"></div>
    <div
      :id="visible ? 'workbook-worksheets' : undefined"
      class="xl-imported-tabs"
      role="group"
      aria-label="Imported worksheets"
    >
      <button
        v-for="(sheet, index) in sheets"
        :key="sheet.name"
        type="button"
        :aria-pressed="activeIndex === index"
        :disabled="busy"
        @click="showSheet(index)"
      >
        {{ sheet.name }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineCustomElements } from '@revolist/revogrid/loader';
import {
  ExportExcelPlugin,
  importXlsxRows,
  type XlsxGridData,
} from '@revolist/revogrid-pro';
import { useData } from 'vitepress';
import { onBeforeUnmount, ref, shallowRef, watch } from 'vue';

const props = defineProps<{ visible: boolean; busy: boolean }>();
const { isDark } = useData();
const gridHost = ref<HTMLElement>();
const sheets = shallowRef<Array<XlsxGridData & { name: string }>>([]);
const activeIndex = ref(-1);
let grid: HTMLRevoGridElement | undefined;
let exporter: ExportExcelPlugin | undefined;
let initialize: Promise<void> | undefined;
let disposed = false;

function waitForGrid(target: HTMLRevoGridElement) {
  return new Promise<void>((resolve, reject) => {
    const ready = () => {
      clearTimeout(timeout);
      resolve();
    };
    const timeout = setTimeout(() => {
      target.removeEventListener('aftergridinit', ready);
      reject(new Error('Could not start the workbook preview.'));
    }, 8000);
    target.addEventListener('aftergridinit', ready, { once: true });
  });
}

async function prepareGrid() {
  await defineCustomElements();
  if (disposed || !gridHost.value) {
    throw new Error('The workbook preview was closed.');
  }
  const target = document.createElement('revo-grid');
  grid = target;
  target.setAttribute('aria-label', 'Imported Excel values');
  target.theme = isDark.value ? 'darkCompact' : 'compact';
  target.plugins = [ExportExcelPlugin];
  // This is a values preview, not a save-in-place workbook editor.
  target.readonly = true;
  target.range = true;
  target.resize = true;
  target.rowHeaders = true;
  target.hideAttribution = true;
  const ready = waitForGrid(target);
  gridHost.value.append(target);
  await ready;
  if (disposed) throw new Error('The workbook preview was closed.');
  exporter = (await target.getPlugins()).find(
    (candidate): candidate is ExportExcelPlugin =>
      candidate instanceof ExportExcelPlugin,
  );
  if (!exporter) throw new Error('Could not start the grid exporter.');
}

function showSheet(index: number) {
  const sheet = sheets.value[index];
  if (!grid || !sheet) return;
  grid.columns = sheet.columns;
  grid.source = sheet.source;
  activeIndex.value = index;
}

async function open(file: File) {
  // The reader owns XLSX parsing; Pro owns worksheet-to-grid conversion.
  const { default: readWorkbook } = await import(
    'read-excel-file/universal-single-thread'
  );
  const data = await readWorkbook(file, { trim: false });
  if (!data.length) throw new Error('This workbook has no worksheets.');
  if (data.length > 64)
    throw new RangeError('This workbook has too many worksheets to preview.');
  const next = [];
  let remaining = 200_000;
  for (const { sheet: name, data: rows } of data) {
    // All worksheets share one parse and one preview cell budget.
    const mapped = await importXlsxRows(file, {
      sheet: name,
      maxCells: Math.max(remaining, 1),
      readSheet: async () => rows,
    });
    remaining -= mapped.columns.length * mapped.source.length;
    if (remaining < 0)
      throw new RangeError('This workbook is too large to preview.');
    next.push({ ...mapped, name });
  }
  initialize ??= prepareGrid();
  await initialize;
  // Do not touch the previous workbook unless the replacement parsed completely.
  sheets.value = next;
  showSheet(0);
}

async function exportFile(filename: string) {
  const sheet = sheets.value[activeIndex.value];
  if (!exporter || !sheet) throw new Error('No worksheet is selected.');
  const suffix = sheet.name.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '-');
  await exporter.export({
    sheetName: sheet.name,
    providerOptions: { dateFormat: 'yyyy-mm-dd hh:mm:ss' },
    workbookName: filename.replace(/\.xlsx$/i, '') + '-' + suffix + '.xlsx',
    exportTransformers: [
      (context) => ({
        // The labels shown by the grid are synthetic, not worksheet data.
        cellRows: context.cellRows.slice(context.headerRowsCount),
      }),
    ],
  });
}

watch(isDark, (dark) => {
  if (grid) grid.theme = dark ? 'darkCompact' : 'compact';
});
watch(
  () => props.visible,
  (visible) => {
    if (visible && grid) void grid.refresh('all');
  },
  { flush: 'post' },
);

onBeforeUnmount(() => {
  disposed = true;
  grid?.remove();
});

defineExpose({ open, exportFile });
</script>

<style scoped>
.xl-imported-workbook--staging {
  position: absolute;
  inset-inline: 0;
  visibility: hidden;
  pointer-events: none;
}

.xl-imported-disclosure {
  padding: 8px 12px;
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 13px;
  border-top: 1px solid var(--xl-line);
}

.xl-imported-grid {
  block-size: clamp(240px, 30vw, 360px);
  min-width: 0;
}

.xl-imported-grid :deep(revo-grid) {
  block-size: 100%;
  inline-size: 100%;
}

.xl-imported-tabs {
  display: flex;
  gap: 4px;
  min-height: 34px;
  padding: 3px 6px;
  overflow-x: auto;
  border-top: 1px solid var(--xl-line);
}

.xl-imported-tabs button {
  padding: 4px 10px;
  white-space: nowrap;
  border: 1px solid transparent;
  border-radius: 4px;
}

.xl-imported-tabs button[aria-pressed='true'] {
  border-color: var(--xl-line);
  background: var(--xl-accent-soft);
}
</style>
