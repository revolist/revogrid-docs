<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import RevoGrid from '@revolist/vue3-datagrid';
import type { BeforeSaveDataDetails, ColumnRegular } from '@revolist/revogrid';
import {
  AdvanceFilterPlugin,
  ColumnDialogPlugin,
  ExportExcelPlugin,
  InfinityScrollPlugin,
  type InfinityScrollLoadData,
} from '@revolist/revogrid-pro';
import { vRvControl } from '@revolist/ui/vue-control';
import type { createFinancialModel } from './finance';
import type { LedgerRow, ReportOptions, ReportPeriod } from './finance/types';
import {
  createLedgerProjection,
  ledgerMatches,
  ledgerSizes,
  type LedgerSize,
} from './ledger/ledger-projection';

const props = defineProps<{
  model: ReturnType<typeof createFinancialModel>;
  options: ReportOptions;
  period?: ReportPeriod;
  dark: boolean;
}>();
const emit = defineEmits<{ inspect: [row: LedgerRow] }>();
const localPlugins = [
  AdvanceFilterPlugin,
  ColumnDialogPlugin,
  ExportExcelPlugin,
];
const remotePlugins = [InfinityScrollPlugin, ColumnDialogPlugin];
const local = ref<{ $el: HTMLRevoGridElement }>();
const remote = ref<{ $el: HTMLRevoGridElement }>();
const mode = ref<'book' | LedgerSize>('book');
const input = ref('');
const search = ref('');
const loading = ref(false);
const result = ref(0);
const target = ref<number>();
const error = ref('');
const requestEpoch = ref(0);
const group = ref('');
const pin = ref(true);
const selected = ref<LedgerRow>();
const inspected = ref<LedgerRow>();
const canonical = computed(() =>
  props.model.ledger(props.options, props.period),
);
const remoteMode = computed(() => mode.value !== 'book');
const rows = computed(() => {
  const needle = search.value.toLocaleLowerCase('en-US');
  return needle
    ? canonical.value.filter((row) => ledgerMatches(row, needle))
    : canonical.value;
});
const grouping = computed(() =>
  group.value ? { props: [group.value] } : undefined,
);
const columnDialog = computed(() => ({
  theme: props.dark ? ('darkCompact' as const) : ('compact' as const),
}));
const formats = new Map<string, Intl.NumberFormat>();
const fields = [
  ['date', 'Date', 108],
  ['journalId', 'Journal entry', 155],
  ['entityName', 'Legal entity', 166],
  ['department', 'Department', 158],
  ['account', 'Account', 183],
  ['counterparty', 'Vendor / customer', 152],
  ['description', 'Description', 229],
  ['currency', 'Local currency', 113],
  ['localAmount', 'Local amount', 124],
  ['reportingAmount', 'Reporting amount', 143],
  ['costCenter', 'Cost center', 112],
  ['type', 'Transaction type', 151],
  ['reference', 'Reference', 150],
] as const;

const columns = computed<ColumnRegular[]>(() =>
  fields.map(([prop, name, size]) => {
    const amount = prop === 'localAmount' || prop === 'reportingAmount';
    const computedAfterSort =
      amount || prop === 'journalId' || prop === 'reference';
    const base: ColumnRegular = {
      prop,
      name,
      size,
      sortable: !remoteMode.value || !computedAfterSort,
      ...(prop === 'date' && pin.value ? { pin: 'colPinStart' } : {}),
    };
    if (!amount) return base;
    return {
      ...base,
      cellProperties: () => ({ class: 'ledger-amount' }),
      cellTemplate: (_h, { model, value }) =>
        value == null
          ? ''
          : formatAmount(
              value,
              prop === 'localAmount' || props.options.currency === 'local'
                ? model.currency
                : (props.options.currency ?? 'USD'),
            ),
      excelExport: {
        cellProperties: ({ rawValue }) =>
          typeof rawValue === 'number'
            ? {
                value: rawValue / 100,
                format: '#,##0.00;(#,##0.00);"-"',
                align: 'right',
              }
            : undefined,
      },
    };
  }),
);

function formatAmount(value: number, currency: string) {
  let format = formats.get(currency);
  if (!format) {
    format = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      currencySign: 'accounting',
    });
    formats.set(currency, format);
  }
  return format.format(value / 100);
}

const projection = computed(() => {
  const size = mode.value;
  return size === 'book'
    ? undefined
    : createLedgerProjection(canonical.value, size, search.value);
});
const inspectedJournal = computed(() => {
  const id = inspected.value?.journalId;
  if (!id) return [];
  return (
    projection.value?.journal(id) ??
    canonical.value.filter((row) => row.journalId === id)
  );
});

const remoteConfig = computed(() => {
  const dataset = projection.value;
  if (!dataset) return;
  const epoch = requestEpoch.value;
  const loadData: InfinityScrollLoadData<LedgerRow> = async (
    skip,
    limit,
    order,
    _filters,
    _multi,
    _quick,
    _time,
    _ast,
    _execution,
    context,
  ) => {
    if (epoch !== requestEpoch.value || context?.signal.aborted) {
      return { data: [], total: 0 };
    }
    const queryVersion = ++loadVersion;
    loading.value = true;
    try {
      await new Promise<void>((resolve) => setTimeout(resolve, 16));
      if (epoch !== requestEpoch.value || context?.signal.aborted) {
        return { data: [], total: 0 };
      }
      const page = dataset.load(skip, limit, order);
      if (queryVersion === loadVersion) result.value = page.total;
      return page;
    } catch (reason) {
      if (queryVersion === loadVersion)
        error.value = 'Ledger data could not be loaded.';
      throw reason;
    } finally {
      if (epoch === requestEpoch.value && queryVersion === loadVersion)
        loading.value = false;
    }
  };
  return {
    chunkSize: 128,
    bufferSize: 384,
    preloadThreshold: 0.75,
    query: false as const,
    loadData,
  };
});
let loadVersion = 0;

function resetRemote() {
  requestEpoch.value++;
  selected.value = undefined;
  inspected.value = undefined;
  error.value = '';
  result.value = 0;
  target.value = undefined;
  loading.value = remoteMode.value;
}
watch([mode, search, canonical], resetRemote);
onBeforeUnmount(() => {
  requestEpoch.value++;
});

function applySearch() {
  search.value = input.value.trim();
}

async function jumpToPosting() {
  const index = Number(target.value);
  if (!Number.isInteger(index) || index < 1 || index > result.value) return;
  await remote.value?.$el.scrollToRow(index - 1);
}

function setFocus(event: CustomEvent<BeforeSaveDataDetails>) {
  selected.value = event.detail.model?.journalId
    ? (event.detail.model as LedgerRow)
    : undefined;
}

function inspectPosting() {
  if (!selected.value) return;
  inspected.value = selected.value;
  emit('inspect', selected.value);
}

async function openColumns(event: MouseEvent) {
  const anchor = event.currentTarget as HTMLElement;
  const plugins = await (
    remoteMode.value ? remote.value : local.value
  )?.$el.getPlugins();
  plugins?.find((plugin) => plugin instanceof ColumnDialogPlugin)?.open(anchor);
}

async function exportBook() {
  const plugins = await local.value?.$el.getPlugins();
  try {
    const exporter = plugins?.find(
      (plugin) => plugin instanceof ExportExcelPlugin,
    );
    if (!exporter) throw new Error('Ledger export unavailable');
    await exporter.export({
      sheetName: 'General Ledger',
      workbookName: 'meridian-ledger.xlsx',
    });
  } catch {
    error.value = 'The current ledger could not be exported.';
  }
}
</script>

<template>
  <section class="financial-ledger" aria-label="General ledger">
    <div class="workspace-controls">
      <label>
        Dataset
        <select v-rv-control v-model="mode">
          <option value="book">Reconciled books</option>
          <option v-for="size in ledgerSizes" :key="size" :value="size">
            {{ size.toLocaleString() }} postings
          </option>
        </select>
      </label>
      <form class="ledger-search" role="search" @submit.prevent="applySearch">
        <input
          v-rv-control
          v-model="input"
          type="search"
          aria-label="Search ledger"
          placeholder="Account, vendor or journal"
        />
        <button v-rv-control type="submit">Search</button>
      </form>
      <form
        v-if="remoteMode && result"
        class="ledger-search"
        @submit.prevent="jumpToPosting"
      >
        <input
          v-rv-control
          v-model.number="target"
          class="ledger-jump"
          type="number"
          min="1"
          :max="result"
          step="1"
          required
          aria-label="Posting number"
          placeholder="Posting #"
        />
        <button v-rv-control type="submit">Jump</button>
      </form>
      <label v-if="!remoteMode">
        Group by
        <select v-rv-control v-model="group">
          <option value="">None</option>
          <option value="entityName">Entity</option>
          <option value="department">Department</option>
          <option value="account">Account</option>
        </select>
      </label>
      <label><input v-model="pin" type="checkbox" /> Pin date</label>
      <button v-rv-control type="button" @click="openColumns">Columns</button>
      <button v-if="!remoteMode" v-rv-control type="button" @click="exportBook">
        Export ledger XLSX
      </button>
      <button
        v-if="selected"
        v-rv-control
        type="button"
        @click="inspectPosting"
      >
        Inspect journal
      </button>
    </div>
    <p v-if="remoteMode" class="ledger-note">
      Browser data-provider simulation. Source journals are sampled or split
      into balanced postings for scale testing. The date, entity, and department
      filters apply before generating blocks.
    </p>
    <p v-if="error" class="ledger-note" role="alert">
      {{ error }}
      <button v-if="remoteMode" v-rv-control type="button" @click="resetRemote">
        Retry
      </button>
    </p>
    <p class="ledger-note ledger-status" role="status">
      {{
        loading
          ? 'Loading ledger blocks…'
          : `${(remoteMode ? result : rows.length).toLocaleString()} postings`
      }}
      <template v-if="!loading && (remoteMode ? !result : !rows.length)">
        · No postings match these filters.</template
      >
    </p>
    <RevoGrid
      v-if="remoteMode"
      ref="remote"
      class="ledger-grid"
      :theme="dark ? 'darkCompact' : 'compact'"
      :columns="columns"
      :plugins="remotePlugins"
      :column-dialog.prop="columnDialog"
      :infinity-scroll.prop="remoteConfig"
      :row-size="32"
      readonly
      range
      resize
      can-move-columns
      @beforecellfocus="setFocus"
    />
    <RevoGrid
      v-else
      ref="local"
      class="ledger-grid"
      :theme="dark ? 'darkCompact' : 'compact'"
      :columns="columns"
      :source="rows"
      :plugins="localPlugins"
      :column-dialog.prop="columnDialog"
      :grouping="grouping"
      :row-size="32"
      readonly
      range
      resize
      filter
      can-move-columns
      @beforecellfocus="setFocus"
    />
    <aside
      v-if="inspected"
      class="journal-details"
      aria-label="Journal details"
      @keydown.esc="inspected = undefined"
    >
      <div class="journal-title">
        <strong>Journal {{ inspected.journalId }}</strong>
        <button v-rv-control type="button" @click="inspected = undefined">
          Close journal
        </button>
      </div>
      <p>
        {{ inspected.date }} · {{ inspected.entityName }} ·
        {{ inspected.description }}
      </p>
      <dl>
        <template v-for="row in inspectedJournal" :key="row.id">
          <dt>{{ row.account }}</dt>
          <dd>{{ formatAmount(row.localAmount, row.currency) }}</dd>
        </template>
      </dl>
    </aside>
  </section>
</template>

<style scoped>
.financial-ledger {
  display: flex;
  flex-direction: column;
  min-height: 390px;
  height: 100%;
}
.workspace-controls,
.workspace-controls label,
.ledger-search {
  display: flex;
  gap: 8px;
  align-items: center;
}
.workspace-controls {
  flex-wrap: wrap;
  padding: 8px;
}
.workspace-controls label {
  font-size: 13px;
}
.workspace-controls
  :is(select, button, input[type='search'], input[type='number']) {
  border: 1px solid var(--vp-c-divider);
  padding: 5px 8px;
}
.ledger-jump {
  width: 100px;
}
.workspace-controls button {
  cursor: pointer;
}
.ledger-note {
  margin: 0;
  padding: 2px 8px;
  font-size: 12px;
  color: var(--vp-c-text-2);
}
.ledger-status {
  min-height: 22px;
}
.ledger-grid {
  min-height: 330px;
  flex: 1;
  width: 100%;
}
.ledger-grid :deep(.ledger-amount) {
  text-align: right;
  font-variant-numeric: tabular-nums;
}
.journal-details {
  border-top: 1px solid var(--vp-c-divider);
  padding: 8px;
}
.journal-title {
  display: flex;
  justify-content: space-between;
  gap: 8px;
}
.journal-title button {
  cursor: pointer;
}
.journal-details p,
.journal-details dl {
  margin: 4px 0;
  font-size: 13px;
}
.journal-details dl {
  display: grid;
  grid-template-columns: minmax(0, 1fr) max-content;
}
.journal-details dd {
  margin: 0;
  text-align: right;
  font-variant-numeric: tabular-nums;
}
</style>
