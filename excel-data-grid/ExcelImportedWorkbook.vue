<template>
  <div
    class="xl-imported-workbook"
    :class="{ 'xl-imported-workbook--staging': !visible }"
    :aria-hidden="!visible || undefined"
    :inert="!visible || undefined"
  >
    <div
      :id="visible ? 'workbook-formatting' : undefined"
      ref="formattingHost"
      class="xl-imported-formatting"
    ></div>
    <div
      :id="visible ? 'workbook-formulas' : undefined"
      class="xl-imported-formula"
    >
      <output ref="cellBadge" aria-label="Selected cell"></output>
      <div ref="formulaHost" class="xl-imported-formula-host"></div>
    </div>
    <div ref="gridHost" class="xl-imported-grid"></div>
    <div
      :id="visible ? 'workbook-worksheets' : undefined"
      ref="tabsHost"
      class="xl-imported-tabs"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { defineCustomElements } from '@revolist/revogrid/loader';
import {
  DataGridFormattingPanelPlugin,
  FormulaBarPlugin,
  WorkbookEditingPlugin,
} from '@revolist/revogrid-pro';
import { useData } from 'vitepress';
import { onBeforeUnmount, ref, watch } from 'vue';
import { loadExcelJs } from './excelHeroFiles';

const props = defineProps<{ visible: boolean }>();
const { isDark } = useData();
const gridHost = ref<HTMLElement>();
const tabsHost = ref<HTMLElement>();
const formattingHost = ref<HTMLElement>();
const formulaHost = ref<HTMLElement>();
const cellBadge = ref<HTMLElement>();
let grid: HTMLRevoGridElement | undefined;
let plugin: WorkbookEditingPlugin | undefined;
let formatting: { destroy(): void } | undefined;
let initialize: Promise<WorkbookEditingPlugin> | undefined;
let disposed = false;

function waitForGrid(target: HTMLRevoGridElement) {
  return new Promise<void>((resolve, reject) => {
    const ready = () => {
      clearTimeout(timeout);
      resolve();
    };
    const timeout = setTimeout(() => {
      target.removeEventListener('aftergridinit', ready);
      reject(new Error('Could not start the workbook editor.'));
    }, 8000);
    target.addEventListener('aftergridinit', ready, { once: true });
  });
}

async function prepareGrid(): Promise<WorkbookEditingPlugin> {
  await defineCustomElements();
  if (disposed || !gridHost.value || !tabsHost.value) {
    throw new Error('The workbook editor is no longer available.');
  }
  const target = document.createElement('revo-grid');
  grid = target;
  target.setAttribute('aria-label', 'Imported Excel workbook');
  target.theme = isDark.value ? 'darkCompact' : 'compact';
  target.plugins = [WorkbookEditingPlugin, FormulaBarPlugin];
  target.range = true;
  target.resize = true;
  target.rowHeaders = true;
  target.hideAttribution = true;
  target.formulaBar = {
    host: formulaHost.value,
    badgeEl: cellBadge.value,
    showCellBadge: true,
  };
  target.dataGridFormatting = {};
  target.dataGridFormattingPanel = true;
  const ready = waitForGrid(target);
  gridHost.value.append(target);
  await ready;
  if (disposed) throw new Error('The workbook editor was closed.');
  const plugins = await target.getPlugins();
  const workbook = plugins.find(
    (candidate): candidate is WorkbookEditingPlugin =>
      candidate instanceof WorkbookEditingPlugin,
  );
  if (!workbook) throw new Error('Could not start the workbook editor.');
  plugin = workbook;
  return workbook;
}

async function open(file: File) {
  const exceljs = await loadExcelJs();
  initialize ??= prepareGrid();
  const workbook = await initialize;
  await workbook.open(file, {
    exceljs,
    tabsHost: tabsHost.value,
    sheetsLabel: 'Imported worksheets',
  });
  const plugins = await grid?.getPlugins();
  const toolbar = plugins?.find(
    (candidate): candidate is DataGridFormattingPanelPlugin =>
      candidate instanceof DataGridFormattingPanelPlugin,
  );
  if (toolbar && formattingHost.value) {
    formatting?.destroy();
    formatting = toolbar.mount(formattingHost.value);
  }
}

async function exportFile(filename: string) {
  if (!plugin) throw new Error('No workbook is open.');
  await plugin.exportFile(filename);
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
  formatting?.destroy();
  plugin?.close();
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

.xl-imported-formatting,
.xl-imported-formula,
.xl-imported-tabs {
  min-height: 34px;
  min-width: 0;
  overflow-x: auto;
  border-top: 1px solid var(--xl-line);
}

.xl-imported-formatting:empty {
  display: none;
}

.xl-imported-formula {
  display: grid;
  grid-template-columns: minmax(44px, auto) minmax(0, 1fr);
  gap: 8px;
  align-items: center;
  padding-inline: 10px;
  font: 12px/1.35 var(--xl-mono);
}

.xl-imported-formula-host {
  min-width: 0;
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
  padding: 3px 6px;
}
</style>
