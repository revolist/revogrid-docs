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
  DataGridFormattingPresetState,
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
  active: Cell;
  formatting: DataGridFormattingPresetState;
  display: string[][];
  classes: Record<string, boolean>[][];
  visible: boolean;
}>();
const emit = defineEmits<{
  ready: [];
  failed: [];
  select: [cell: Cell];
  range: [area: { first: Cell; last: Cell } | null];
  edit: [edits: CellEdit[]];
}>();
const { isDark } = useData();
const host = ref<HTMLElement>();
const ready = ref(false);
let grid: HTMLRevoGridElement | undefined;
let disposed = false;
const sizes = [148, 80, 94, 94, 94, 110];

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
  const first = props.source[y];
  const last = props.source[y1];
  if (!first || !last) {
    emit('range', null);
    return;
  }
  emit('range', {
    first: { row: first.rowId, col: x },
    last: { row: last.rowId, col: x1 },
  });
}

function onEdit(event: CustomEvent<EventManagerEvent>) {
  const { data, models } = event.detail;
  const changes = Object.entries(data).flatMap(([index, fields]) => {
    const row =
      models[Number(index)]?.rowId ?? props.source[Number(index)]?.rowId;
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
  const row = props.source.findIndex((item) => item.rowId === props.active.row);
  if (row < 0) return;
  target.focus({ preventScroll: true });
  const point = { x: props.active.col, y: row };
  await target.setCellsFocus(point, point);
}

onMounted(async () => {
  try {
    const [
      { defineCustomElements },
      { DataGridFormattingPlugin, EventManagerPlugin },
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
      size: 44,
      cellTemplate: (h, { model }) =>
        h('span', { class: 'xl-forecast-row-number' }, String(model.rowId + 1)),
    };
    target.rowSize = 32;
    target.range = true;
    target.hideAttribution = true;
    target.plugins = [EventManagerPlugin, DataGridFormattingPlugin];
    target.dataGridFormatting = props.formatting;
    target.columns = workbookColumns.map(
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
    target.source = props.source.map((row) => ({ ...row }));
    target.addEventListener('beforecellfocus', onFocus);
    target.addEventListener('setrange', onRange);
    target.addEventListener('gridedit', onEdit);
    // On keyboard entry, activate the actual cell rather than drawing a
    // focus ring around the entire spreadsheet.
    (target as HTMLElement).addEventListener('focus', () => {
      if (target.matches(':focus-visible')) void focusSelection();
    });
    target.addEventListener(
      'aftergridinit',
      () => {
        ready.value = true;
        emit('ready');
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
  },
);

watch(
  () => props.source,
  (source) => {
    if (grid) grid.source = source.map((row) => ({ ...row }));
  },
);

watch(
  () => props.formatting,
  (formatting) => {
    if (grid) grid.dataGridFormatting = formatting;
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
  grid?.remove();
});

defineExpose({ focusSelection });
</script>
