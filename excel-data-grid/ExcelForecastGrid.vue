<template>
  <div
    ref="host"
    class="xl-forecast-grid"
    :class="{ 'is-ready': ready }"
    :data-active-column="active.col"
  />
</template>

<script setup lang="ts">
import type {
  BeforeSaveDataDetails,
  ColumnRegular,
  RangeArea,
} from '@revolist/revogrid';
import type {
  DataGridFormattingChangeEvent,
  DataGridFormattingPlugin,
  DataGridFormattingPresetState,
  DataGridFormattingRuntimeState,
  FormulaBarPlugin,
  FormulaGridWorkbookConfig,
  formatDataGridValue,
  EventManagerEvent,
} from '@revolist/revogrid-pro';
import { useData } from 'vitepress';
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { workbookColumns, type WorkbookValue } from './excelHeroWorkbook';

type Cell = { row: number; col: number };
type GridRow = { rowId: number } & Record<
  (typeof workbookColumns)[number],
  WorkbookValue
>;
type CellEdit = Cell & { value: unknown };

const props = defineProps<{
  sheetName: string;
  source: GridRow[];
  visibleRows: number[];
  active: Cell;
  formatting: DataGridFormattingPresetState;
  formulaWorkbook: FormulaGridWorkbookConfig;
  formattingHost?: HTMLElement;
  display: string[][];
  values: WorkbookValue[][];
  classes: Record<string, boolean>[][];
  visible: boolean;
}>();
const emit = defineEmits<{
  ready: [formatValue: typeof formatDataGridValue];
  formatChange: [sheetName: string, state: DataGridFormattingRuntimeState];
  failed: [];
  select: [cell: Cell];
  range: [area: { first: Cell; last: Cell } | null];
  edit: [edits: CellEdit[]];
}>();
const { isDark } = useData();
const host = ref<HTMLElement>();
const ready = ref(false);
let grid: HTMLRevoGridElement | undefined;
let formulaBar: FormulaBarPlugin | undefined;
let cellFormatting: DataGridFormattingPlugin | undefined;
let toolbarMount: { destroy(): void } | undefined;
let disposed = false;
let resizeObserver: ResizeObserver | undefined;
const sizes = [148, 80, 94, 94, 94, 110];
const minDataWidth = sizes.reduce((total, width) => total + width, 0);
const rowHeaderWidth = 44;

function columnIndex(prop: unknown) {
  return workbookColumns.findIndex((column) => column === prop);
}

function onFocus(event: CustomEvent<BeforeSaveDataDetails>) {
  const { model, prop } = event.detail;
  const col = columnIndex(prop);
  if (typeof model?.rowId === 'number' && col !== -1) {
    emit('select', { row: model.rowId, col });
  }
}

function onRange(event: Event) {
  const { x, y, x1, y1 } = (event as CustomEvent<RangeArea>).detail;
  const first = props.visibleRows[y];
  const last = props.visibleRows[y1];
  if (first === undefined || last === undefined) {
    emit('range', null);
    return;
  }
  emit('range', {
    first: { row: first, col: x },
    last: { row: last, col: x1 },
  });
}

function onEdit(event: CustomEvent<EventManagerEvent>) {
  const { data, models } = event.detail;
  const changes = Object.entries(data).flatMap(([index, fields]) => {
    const row =
      models[Number(index)]?.rowId ?? props.visibleRows[Number(index)];
    if (typeof row !== 'number') return [];
    return Object.entries(fields).flatMap(([key, value]) => {
      const col = columnIndex(key);
      return col < 0 ? [] : [{ row, col, value }];
    });
  });
  if (changes.length) emit('edit', changes);
}

async function focusSelection() {
  const target = grid;
  if (!target || disposed) return;
  const row = props.visibleRows.indexOf(props.active.row);
  if (row < 0) return;
  target.focus({ preventScroll: true });
  const point = { x: props.active.col, y: row };
  await target.setCellsFocus(point, point);
}

function applyTrim() {
  const visible = new Set(props.visibleRows);
  const trimmed: Record<number, boolean> = {};
  props.source.forEach(({ rowId }, index) => {
    if (!visible.has(rowId)) trimmed[index] = true;
  });
  void grid?.addTrimmed(trimmed, 'excel-preview-search');
}

async function commitFormula(cell: Cell, value: WorkbookValue) {
  const row = props.visibleRows.indexOf(cell.row);
  if (!formulaBar || row < 0) return false;
  const state = await formulaBar.setFormulaBarValue(value, {
    ...formulaBar.getFormulaBarState(),
    disabled: false,
    rowIndex: row,
    colIndex: cell.col,
    rowType: 'rgRow',
    colType: 'rgCol',
    prop: workbookColumns[cell.col],
  });
  return !state.invalid;
}

onMounted(async () => {
  try {
    const [
      { defineCustomElements },
      {
        DataGridFormattingPlugin,
        DataGridFormattingPanelPlugin,
        EventManagerPlugin,
        FormulaBarPlugin,
        FormulaPlugin,
        formatDataGridValue,
        inferDataGridFormattingKind,
      },
    ] = await Promise.all([
      import('@revolist/revogrid/loader'),
      import('@revolist/revogrid-pro'),
    ]);
    await defineCustomElements();
    if (disposed || !host.value) return;
    const target = document.createElement('revo-grid');
    grid = target;
    target.setAttribute('aria-label', props.sheetName + ' worksheet');
    target.tabIndex = 0;
    target.theme = isDark.value ? 'darkCompact' : 'compact';
    target.rowHeaders = {
      prop: 'rowId',
      name: '',
      size: rowHeaderWidth,
      cellTemplate: (h, { model }) =>
        h('span', { class: 'xl-forecast-row-number' }, String(model.rowId + 1)),
    };
    target.rowSize = 32;
    target.range = true;
    target.hideAttribution = true;
    target.plugins = [
      EventManagerPlugin,
      FormulaPlugin,
      FormulaBarPlugin,
      DataGridFormattingPlugin,
    ];
    target.formulaWorkbook = props.formulaWorkbook;
    target.dataGridFormatting = props.formatting;
    const columns = workbookColumns.map(
      (name, col): ColumnRegular => ({
        prop: name,
        name,
        size: sizes[col],
        cellProperties: ({ model }) => ({
          class: {
            ...props.classes[model.rowId]?.[col],
            'xl-native-first-row': model.rowId === 0,
            'xl-native-banded': model.rowId % 2 === 1,
          },
        }),
        cellTemplate: (h, { model }) =>
          h(
            'span',
            {
              class: 'xl-forecast-cell',
              'data-cell': name + (model.rowId + 1),
            },
            props.display[model.rowId]?.[col] ?? '',
          ),
      }),
    );
    target.columns = columns;
    target.source = props.source.map((row) => ({ ...row }));
    target.addEventListener('beforecellfocus', onFocus);
    target.addEventListener('setrange', onRange);
    target.addEventListener('gridedit', onEdit);
    target.addEventListener(
      'datagridformattingchange',
      (event: CustomEvent<DataGridFormattingChangeEvent>) => {
        if (
          event.detail.source === 'set-state' ||
          event.detail.source === 'structure'
        )
          return;
        emit('formatChange', props.sheetName, event.detail.state);
      },
    );
    // On keyboard entry, activate the actual cell rather than drawing a
    // focus ring around the entire spreadsheet.
    (target as HTMLElement).addEventListener('focus', () => {
      if (target.matches(':focus-visible')) void focusSelection();
    });
    target.addEventListener(
      'aftergridinit',
      async () => {
        const [toolbar, bar, formatting] = await Promise.all([
          target.getPlugin(DataGridFormattingPanelPlugin),
          target.getPlugin(FormulaBarPlugin),
          target.getPlugin(DataGridFormattingPlugin),
        ]);
        if (disposed) return;
        if (!toolbar || !bar || !formatting || !props.formattingHost) {
          emit('failed');
          return;
        }
        formulaBar = bar;
        cellFormatting = formatting;
        formatting.configure({
          fontFamilies: ['Poppins', 'Monospace', 'Arial'],
          resolveValueKind: (selection) =>
            inferDataGridFormattingKind(
              selection,
              undefined,
              ({ model, column }) =>
                props.values[model.rowId]?.[columnIndex(column.prop)],
            ),
        });
        toolbarMount = toolbar.mount(props.formattingHost);
        // Keep mobile minimum widths, but fill the desktop card proportionally
        // (Core's stretch option only grows the last column).
        let width = minDataWidth;
        const fitColumns = () => {
          if (!target.clientWidth) return;
          const next = Math.max(
            minDataWidth,
            target.clientWidth - rowHeaderWidth,
          );
          if (width === next) return;
          width = next;
          let pixel = 0;
          target.columns = columns.map((column, index) => {
            const size =
              index === columns.length - 1
                ? width - pixel
                : Math.round((sizes[index] / minDataWidth) * width);
            pixel += size;
            return { ...column, size };
          });
        };
        fitColumns();
        resizeObserver = new ResizeObserver(fitColumns);
        resizeObserver.observe(target);
        applyTrim();
        ready.value = true;
        emit('ready', formatDataGridValue);
      },
      { once: true },
    );
    host.value.append(target);
  } catch {
    emit('failed');
  }
});

watch(
  () => props.sheetName,
  (name) => {
    if (!grid) return;
    grid.setAttribute('aria-label', name + ' worksheet');
    void grid.clearFocus();
    if (props.formatting.state)
      cellFormatting?.setState(props.formatting.state);
  },
  { flush: 'post' },
);

watch(
  () => props.source,
  (source) => {
    if (grid) grid.source = source.map((row) => ({ ...row }));
  },
);

watch(() => props.visibleRows, applyTrim, { flush: 'post' });

watch(
  () => props.formulaWorkbook,
  (workbook) => {
    if (grid) grid.formulaWorkbook = workbook;
  },
);

watch(
  [() => props.display, () => props.classes],
  () => {
    if (ready.value) void grid?.refresh();
  },
  { flush: 'post' },
);

watch(isDark, (dark) => {
  if (grid) grid.theme = dark ? 'darkCompact' : 'compact';
});

watch(
  () => props.visible,
  (visible) => {
    if (visible && ready.value) void grid?.refresh('all');
  },
  { flush: 'post' },
);

onBeforeUnmount(() => {
  disposed = true;
  resizeObserver?.disconnect();
  toolbarMount?.destroy();
  grid?.remove();
});

defineExpose({ focusSelection, commitFormula });
</script>
