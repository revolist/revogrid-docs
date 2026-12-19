<template>
  <div
    class="xl-imported-workbook"
    :class="{ 'xl-imported-workbook--staging': !visible }"
    :aria-hidden="!visible || undefined"
    :inert="!visible || undefined"
  >
    <p class="xl-imported-disclosure">
      Values only. Formulas use their last saved results; formatting and merges
      are not copied. Hidden worksheets stay out of the preview. Export
      downloads the selected sheet's data.
    </p>
    <div ref="gridHost" class="xl-imported-grid"></div>
    <div
      :id="visible ? 'workbook-worksheets' : undefined"
      ref="tabsHost"
      class="xl-imported-tabs"
      role="group"
      aria-label="Imported worksheets"
      :inert="busy || undefined"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { defineCustomElements } from '@revolist/revogrid/loader';
import {
  ExportExcelPlugin,
  createXlsxWorkbookValuesProvider,
  WorkbookValuesPlugin,
} from '@revolist/revogrid-pro';
import { useData } from 'vitepress';
import { onBeforeUnmount, ref, watch } from 'vue';

const props = defineProps<{ visible: boolean; busy: boolean }>();
const { isDark } = useData();
const gridHost = ref<HTMLElement>();
const tabsHost = ref<HTMLElement>();
let grid: HTMLRevoGridElement | undefined;
let exporter: ExportExcelPlugin | undefined;
let preview: WorkbookValuesPlugin | undefined;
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
  target.plugins = [WorkbookValuesPlugin, ExportExcelPlugin];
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
  [preview, exporter] = await Promise.all([
    target.getPlugin(WorkbookValuesPlugin),
    target.getPlugin(ExportExcelPlugin),
  ]);
  if (!preview || !exporter)
    throw new Error('Could not start the workbook preview.');
}

async function open(file: File) {
  const { default: readWorkbook } = await import(
    'read-excel-file/universal-single-thread'
  );
  initialize ??= prepareGrid().catch((error) => {
    grid?.remove();
    grid = undefined;
    initialize = undefined;
    throw error;
  });
  await initialize;
  if (!preview || !tabsHost.value)
    throw new Error('Could not start the workbook preview.');
  await preview.open(file, {
    provider: createXlsxWorkbookValuesProvider(readWorkbook),
    tabsHost: tabsHost.value,
    maxBytes: 2 * 1024 * 1024,
  });
}

async function exportFile(filename: string) {
  const sheetName = preview?.getState().activeSheet;
  if (!exporter || !sheetName) throw new Error('No worksheet is selected.');
  const suffix = sheetName.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '-');
  await exporter.export({
    sheetName,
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
</style>
