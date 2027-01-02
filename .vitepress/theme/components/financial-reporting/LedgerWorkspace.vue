<script setup lang="ts">
import {
  Button as UiButton,
  Checkbox as UiCheckbox,
  IconButton as UiIconButton,
  NumberInput as UiNumberInput,
  SearchInput as UiSearchInput,
  SegmentedControl as UiSegmentedControl,
  StatusBadge as UiStatusBadge,
  Spinner as UiSpinner,
  SvgIcon as UiSvgIcon,
} from '@revolist/ui/vue';
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from 'vue';
import RevoGrid from '@revolist/vue3-datagrid';
import type {
  BeforeSaveDataDetails,
  ColumnProp,
  ColumnRegular,
} from '@revolist/revogrid';
import {
  AdvanceFilterPlugin,
  closeIcon,
  ColumnDialogPlugin,
  ExportExcelPlugin,
  GridStatePlugin,
  InfinityScrollPlugin,
  renderBadgeValue,
  renderVisualCell,
  type GridStateSnapshot,
  type InfinityScrollLoadData,
} from '@revolist/revogrid-pro';
import FinancialPopover from './FinancialPopover.vue';
import FinancialSelect from './FinancialSelect.vue';
import { reportingCurrency, type createFinancialModel } from './finance';
import type { LedgerRow, ReportOptions, ReportPeriod } from './finance/types';
import {
  ledgerAccountChoices,
  ledgerAccountFilter,
} from './ledger/ledger-accounts';
import {
  createLedgerProjection,
  ledgerMatches,
  ledgerSizes,
} from './ledger/ledger-projection';
import type {
  LedgerLayouts,
  LedgerWorkspaceState,
} from './ledger/ledger-workspace-state';
import { readLocal, writeLocal } from './report-state';

type LedgerGridRow = LedgerRow & {
  debit: number | null;
  credit: number | null;
};

function addDebitCredit(row: LedgerRow): LedgerGridRow {
  return {
    ...row,
    debit: row.reportingAmount > 0 ? row.reportingAmount : null,
    credit: row.reportingAmount < 0 ? -row.reportingAmount : null,
  };
}

function postingTotals(rows: readonly LedgerRow[]) {
  return rows.reduce(
    (totals, row) => {
      totals.debit += Math.max(0, row.reportingAmount);
      totals.credit += Math.max(0, -row.reportingAmount);
      return totals;
    },
    { debit: 0, credit: 0 },
  );
}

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
  GridStatePlugin,
];
const remotePlugins = [
  InfinityScrollPlugin,
  ColumnDialogPlugin,
  GridStatePlugin,
];
const local = ref<{ $el: HTMLRevoGridElement }>();
const remote = ref<{ $el: HTMLRevoGridElement }>();
const workspace = defineModel<LedgerWorkspaceState>({ required: true });
const mode = computed(() => workspace.value.dataset);
const search = computed(() => workspace.value.search);
const account = computed(() => workspace.value.account);
const group = computed(() => workspace.value.group);
const pin = computed({
  get: () => workspace.value.pinDate,
  set: changeDatePin,
});
const layoutKey = 'ledger-grid-layouts';
const layouts = shallowRef(
  workspace.value.layouts ?? readLocal<LedgerLayouts>(layoutKey, {}) ?? {},
);
interface ManagedLedgerGrid {
  grid: HTMLRevoGridElement;
  plugin: GridStatePlugin;
  kind: keyof LedgerLayouts;
  resizedWidths: Map<ColumnProp, number>;
}
let activeGrid: ManagedLedgerGrid | undefined;
const restoringLayout = ref(false);

function updateWorkspace(changes: Partial<LedgerWorkspaceState>) {
  workspace.value = { ...workspace.value, ...changes };
}
const datasets = [
  { value: 'book' as const, label: 'Reconciled books' },
  ...ledgerSizes.map((value) => ({
    value,
    label: value.toLocaleString('en-US'),
    ariaLabel: `${value.toLocaleString('en-US')} postings`,
  })),
];
const groups = [
  { value: '', label: 'None' },
  { value: 'entityName', label: 'Entity' },
  { value: 'department', label: 'Department' },
  { value: 'account', label: 'Account' },
];
const input = ref(search.value);
const accountIds = computed(() => ledgerAccountFilter(account.value));
const loading = ref(false);
const result = ref(0);
const target = ref<number>();
const error = ref('');
const requestEpoch = ref(0);
const actionsOpen = ref(false);
const selected = shallowRef<LedgerRow>();
const journalOpen = ref(false);
const journalDetails = ref<HTMLElement>();
let inspectTrigger: HTMLElement | undefined;
const canonical = computed(() =>
  props.model.ledger(props.options, props.period),
);
const remoteMode = computed(() => mode.value !== 'book');
const filterActive = computed(() => account.value !== 'all' || !!search.value);
const rows = computed(() => {
  const needle = search.value.toLocaleLowerCase('en-US');
  const ids = accountIds.value;
  const book = filterActive.value
    ? canonical.value.filter(
        (row) =>
          (!ids || ids.has(row.accountId)) &&
          (!needle || ledgerMatches(row, needle)),
      )
    : canonical.value;
  return book.map(addDebitCredit);
});
const bookTotals = computed(() => postingTotals(rows.value));
const ledgerCurrency = computed(() => reportingCurrency(props.options));
const postingCount = computed(() =>
  remoteMode.value ? result.value : rows.value.length,
);

const grouping = computed(() =>
  group.value ? { props: [group.value] } : undefined,
);
const columnDialog = computed(() => ({
  theme: props.dark ? ('darkCompact' as const) : ('compact' as const),
}));
const formats = new Map<string, Intl.NumberFormat>();
// Match the soft category palette in the Excel Workbook demo.
const workbookTones = {
  green: ['#dcf3e5', '#11633c'],
  blue: ['#ddeafe', '#1e4fa8'],
  pink: ['#fbe1ec', '#9b1f55'],
  amber: ['#fcefc9', '#8a5300'],
  purple: ['#eae4fd', '#5b33b6'],
  teal: ['#d6f2ee', '#0f5f57'],
  gray: ['#ecedf0', '#374151'],
} as const;
const transactionTones: Partial<Record<string, keyof typeof workbookTones>> = {
  'Capital expenditure': 'teal',
  'Disposal at carrying value': 'teal',
  'Loan repayment': 'purple',
  'Loan proceeds': 'purple',
  Dividend: 'purple',
  'Customer invoice': 'blue',
  'Customer receipt': 'green',
  'Interest receipt': 'green',
  'Stock purchase': 'amber',
  'Supplier payment': 'amber',
  'Cash disbursement': 'amber',
  'Expense accrual': 'amber',
  'Campaign true-up': 'pink',
};
const fields = [
  ['date', 'Date', 108],
  ['journalId', 'Journal entry', 155],
  ['type', 'Type', 158],
  ['account', 'Account', 183],
  ['debit', 'Debit', 116],
  ['credit', 'Credit', 116],
  ['counterparty', 'Vendor / customer', 152],
  ['entityName', 'Legal entity', 166],
  ['department', 'Department', 158],
  ['description', 'Description', 229],
  ['currency', 'Local currency', 113],
  ['localAmount', 'Local amount', 124],
  ['reportingAmount', 'Reporting amount', 143],
  ['costCenter', 'Cost center', 112],
  ['reference', 'Reference', 150],
] as const;

const columns = computed<ColumnRegular[]>(() =>
  fields.map(([prop, name, size]) => {
    const amount =
      prop === 'localAmount' ||
      prop === 'reportingAmount' ||
      prop === 'debit' ||
      prop === 'credit';
    const computedAfterSort =
      amount || prop === 'journalId' || prop === 'reference';
    const base: ColumnRegular = {
      prop,
      name,
      size,
      sortable: !remoteMode.value || !computedAfterSort,
      ...(prop === 'date' && pin.value ? { pin: 'colPinStart' } : {}),
    };
    if (prop === 'type')
      return {
        ...base,
        cellTemplate: (h, { value }) => {
          if (value == null) return '';
          const [background, foreground] =
            workbookTones[transactionTones[String(value)] ?? 'gray'];
          return renderBadgeValue(h, {
            value,
            backgroundColor: `light-dark(${background}, color-mix(in srgb, ${foreground} 30%, var(--rv-ui-surface)))`,
            color: `light-dark(${foreground}, ${background})`,
            classes: { 'ledger-type-badge': true },
          });
        },
      };
    if (!amount) return base;
    return {
      ...base,
      cellProperties: () => ({ class: 'ledger-amount' }),
      cellTemplate: (h, { model, value }) =>
        value == null
          ? ''
          : renderVisualCell(h, {
              kind: 'text',
              text: formatAmount(
                value,
                prop === 'localAmount' || props.options.currency === 'local'
                  ? model.currency
                  : (props.options.currency ?? 'USD'),
              ),
            }),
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
    : createLedgerProjection(
        canonical.value,
        size,
        search.value,
        accountIds.value,
      );
});
const bookJournals = computed(() => {
  const journals = new Map<string, LedgerRow[]>();
  for (const row of canonical.value) {
    const journal = journals.get(row.journalId);
    if (journal) journal.push(row);
    else journals.set(row.journalId, [row]);
  }
  return journals;
});
const selectedJournal = computed(() => {
  const id = selected.value?.journalId;
  if (!id) return [];
  return projection.value?.journal(id) ?? bookJournals.value.get(id) ?? [];
});
const journalTotals = computed(() => postingTotals(selectedJournal.value));
const journalBalanced = computed(
  () =>
    selectedJournal.value.length > 1 &&
    journalTotals.value.debit === journalTotals.value.credit,
);

const remoteConfig = computed(() => {
  const dataset = projection.value;
  if (!dataset) return;
  const epoch = requestEpoch.value;
  const loadData: InfinityScrollLoadData<LedgerGridRow> = async (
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
      return { ...page, data: page.data.map(addDebitCredit) };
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
  journalOpen.value = false;
  inspectTrigger = undefined;
  error.value = '';
  result.value = 0;
  target.value = undefined;
  loading.value = remoteMode.value;
}
watch([mode, search, account, canonical], resetRemote);
watch(remoteMode, () => {
  captureLayout();
  activeGrid = undefined;
  restoringLayout.value = false;
});
onMounted(() => window.addEventListener('pagehide', captureLayout));
onBeforeUnmount(() => {
  updateWorkspace({ layouts: captureLayout() });
  activeGrid = undefined;
  window.removeEventListener('pagehide', captureLayout);
  requestEpoch.value++;
});

function captureLayout() {
  if (!activeGrid || restoringLayout.value) return layouts.value;
  layouts.value = {
    ...layouts.value,
    [activeGrid.kind]: snapshotLayout(activeGrid),
  };
  writeLocal(layoutKey, layouts.value);
  return layouts.value;
}

function snapshotLayout(instance: ManagedLedgerGrid) {
  const layout = instance.plugin.getState();
  for (const column of layout.columns) {
    // Hidden columns have no rendered width for GridState to read.
    const width = instance.resizedWidths.get(column.prop);
    if (column.hidden && width !== undefined) column.width = width;
  }
  return layout;
}

function rememberColumnWidths(
  event: CustomEvent<Record<number, ColumnRegular>>,
) {
  if (!activeGrid || event.target !== activeGrid.grid) return;
  for (const { prop, size } of Object.values(event.detail)) {
    if (typeof size === 'number') activeGrid.resizedWidths.set(prop, size);
  }
}

async function restoreLayout(
  instance: ManagedLedgerGrid,
  layout: GridStateSnapshot,
  pinDate: boolean,
) {
  restoringLayout.value = true;
  try {
    await nextTick();
    if (activeGrid !== instance || !instance.grid.isConnected) return;
    await instance.plugin.restoreState({
      ...layout,
      grouping: undefined,
      columns: layout.columns.map((column) =>
        column.prop === 'date'
          ? { ...column, pin: pinDate ? 'colPinStart' : undefined }
          : column,
      ),
    });
  } catch {
    if (activeGrid === instance)
      error.value = 'The saved Ledger layout could not be restored.';
  } finally {
    if (activeGrid === instance) restoringLayout.value = false;
  }
}

async function initializeLayout(event: Event, kind: ManagedLedgerGrid['kind']) {
  if (event.target !== event.currentTarget) return;
  const grid = event.currentTarget as HTMLRevoGridElement;
  const plugin = await grid.getPlugin(GridStatePlugin);
  if (
    !plugin ||
    !grid.isConnected ||
    grid !== (kind === 'book' ? local.value?.$el : remote.value?.$el)
  )
    return;
  const instance = { grid, plugin, kind, resizedWidths: new Map() };
  activeGrid = instance;
  const layout = layouts.value[kind];
  if (layout) await restoreLayout(instance, layout, pin.value);
}

function changeDatePin(pinDate: boolean) {
  const instance = activeGrid;
  const layout = instance && snapshotLayout(instance);
  updateWorkspace({ pinDate });
  writeLocal('ledger-pin-date', pinDate);
  if (instance && layout) void restoreLayout(instance, layout, pinDate);
}

function applySearch() {
  const query = input.value.trim();
  if (query !== search.value) updateWorkspace({ search: query });
}
watch(input, (_, __, onCleanup) => {
  const timer = setTimeout(applySearch, 250);
  onCleanup(() => clearTimeout(timer));
});

function changeDataset(value: unknown) {
  const dataset = datasets.find((choice) => choice.value === value);
  if (dataset) updateWorkspace({ dataset: dataset.value });
}

async function jumpToPosting() {
  const index = Number(target.value);
  if (!Number.isInteger(index) || index < 1 || index > result.value) return;
  actionsOpen.value = false;
  await remote.value?.$el.scrollToRow(index - 1);
}

function setFocus(event: CustomEvent<BeforeSaveDataDetails>) {
  const posting = event.detail.model?.journalId
    ? (event.detail.model as LedgerRow)
    : undefined;
  if (posting?.id === selected.value?.id) return;
  journalOpen.value = false;
  inspectTrigger = undefined;
  selected.value = posting;
}

async function inspectPosting(event: MouseEvent) {
  if (!selected.value) return;
  inspectTrigger = event.currentTarget as HTMLElement;
  journalOpen.value = true;
  emit('inspect', selected.value);
  await nextTick();
  journalDetails.value?.focus();
}

async function closeJournal() {
  journalOpen.value = false;
  await nextTick();
  inspectTrigger?.focus();
}

const ledgerActions = ref<InstanceType<typeof FinancialPopover>>();

async function openColumns() {
  const anchor = ledgerActions.value?.$el.querySelector('button');
  if (!anchor) return;
  actionsOpen.value = false;
  await nextTick();
  const plugins = await (
    remoteMode.value ? remote.value : local.value
  )?.$el.getPlugins();
  plugins?.find((plugin) => plugin instanceof ColumnDialogPlugin)?.open(anchor);
}

async function exportBook() {
  actionsOpen.value = false;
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
      <div class="ledger-datasets">
        <UiSegmentedControl
          :value="mode"
          :options="datasets"
          ariaLabel="Ledger dataset"
          role="radiogroup"
          @change="changeDataset"
        />
      </div>
      <FinancialSelect
        :model-value="account"
        class="ledger-account-filter"
        label="Account"
        borderless
        :source="ledgerAccountChoices"
        search
        @update:model-value="updateWorkspace({ account: $event })"
      />
      <form class="ledger-search" role="search" @submit.prevent="applySearch">
        <UiSearchInput
          v-model="input"
          type="search"
          rootClassName="ledger-search-input"
          aria-label="Search ledger"
          placeholder="Search ledger"
        />
      </form>
      <FinancialPopover
        ref="ledgerActions"
        v-model:open="actionsOpen"
        label="Ledger options"
        borderless
      >
        <template #trigger>Options</template>
        <div class="fr-menu-content">
          <form
            v-if="remoteMode && result"
            class="ledger-jump-form"
            @submit.prevent="jumpToPosting"
          >
            <UiNumberInput
              :value="target"
              :on-value-change="(value) => (target = value)"
              class="ledger-jump"
              min="1"
              :max="result"
              step="1"
              required
              aria-label="Posting number"
              placeholder="Posting #"
            />
            <UiButton size="compact" type="submit">Jump</UiButton>
          </form>
          <div v-if="!remoteMode" class="fr-field">
            Group by
            <FinancialSelect
              :model-value="group"
              label="Group by"
              :source="groups"
              @update:model-value="updateWorkspace({ group: $event })"
            />
          </div>
          <UiCheckbox
            v-model="pin"
            :disabled="restoringLayout"
            label="Pin date"
          />
          <UiButton size="compact" type="button" @click="openColumns">
            Columns
          </UiButton>
          <UiButton
            v-if="!remoteMode"
            size="compact"
            type="button"
            @click="exportBook"
          >
            Export ledger XLSX
          </UiButton>
        </div>
      </FinancialPopover>
    </div>
    <p v-if="error" class="ledger-note" role="alert">
      {{ error }}
      <UiButton
        size="compact"
        v-if="remoteMode"
        type="button"
        @click="resetRemote"
      >
        Retry
      </UiButton>
    </p>
    <div
      class="ledger-context"
      role="group"
      aria-label="Selected ledger posting"
    >
      <template v-if="selected">
        <strong class="ledger-context-id">{{ selected.journalId }}</strong>
        <span>{{ selected.counterparty || selected.entityName }}</span>
        <strong class="ledger-context-amount">{{
          formatAmount(selected.reportingAmount, ledgerCurrency)
        }}</strong>
        <span
          class="ledger-context-description"
          :title="selected.description"
          >{{ selected.description }}</span
        >
        <div class="ledger-context-actions">
          <UiStatusBadge
            className="ledger-balance-badge"
            :tone="journalBalanced ? 'success' : 'warning'"
            :label="
              journalBalanced ? 'Debits equal credits' : 'Journal needs review'
            "
          />
          <UiButton
            size="compact"
            variant="ghost"
            type="button"
            @click="inspectPosting"
          >
            Inspect journal
          </UiButton>
        </div>
      </template>
      <span v-else class="ledger-context-description">
        Select a posting to see its journal entry.
      </span>
    </div>
    <RevoGrid
      v-if="remoteMode"
      ref="remote"
      class="ledger-grid"
      :theme="dark ? 'darkCompact' : 'compact'"
      :columns="columns"
      :plugins="remotePlugins"
      :column-dialog.prop="columnDialog"
      :infinity-scroll.prop="remoteConfig"
      :row-size="26"
      readonly
      range
      resize
      can-move-columns
      @aftercolumnresize="rememberColumnWidths"
      @aftergridinit="initializeLayout($event, 'scaled')"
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
      :row-size="26"
      readonly
      range
      resize
      filter
      can-move-columns
      @aftercolumnresize="rememberColumnWidths"
      @aftergridinit="initializeLayout($event, 'book')"
      @beforecellfocus="setFocus"
    />
    <footer class="ledger-footer fr-status">
      <UiSpinner v-if="loading" label="Loading ledger blocks…" />
      <p v-else class="ledger-note ledger-status" role="status">
        {{ postingCount.toLocaleString() }}
        {{ postingCount === 1 ? 'posting' : 'postings' }}
        <template v-if="!postingCount"
          >· No postings match these filters.</template
        >
      </p>
      <p v-if="remoteMode" class="ledger-note ledger-simulation">
        Browser data-provider simulation
      </p>
      <div
        v-if="!remoteMode && rows.length"
        class="ledger-totals"
        role="group"
        :aria-label="
          filterActive ? 'Filtered posting totals' : 'Book scope reconciliation'
        "
      >
        <span
          >{{ filterActive ? 'Filtered postings' : 'Book scope' }} ·
          {{ ledgerCurrency }}</span
        >
        <span
          >Debit
          <strong>{{
            formatAmount(bookTotals.debit, ledgerCurrency)
          }}</strong></span
        >
        <span
          >Credit
          <strong>{{
            formatAmount(bookTotals.credit, ledgerCurrency)
          }}</strong></span
        >
        <span v-if="bookTotals.debit !== bookTotals.credit"
          >Net
          <strong>{{
            formatAmount(bookTotals.debit - bookTotals.credit, ledgerCurrency)
          }}</strong></span
        >
      </div>
    </footer>
    <aside
      v-if="journalOpen && selected"
      ref="journalDetails"
      class="journal-details"
      aria-label="Journal details"
      tabindex="-1"
      @keydown.esc.prevent.stop="closeJournal"
    >
      <div class="journal-title">
        <strong>Journal {{ selected.journalId }}</strong>
        <UiIconButton
          size="compact"
          variant="ghost"
          label="Close journal"
          title="Close journal"
          @click="closeJournal"
          ><UiSvgIcon :svg="closeIcon" :size="14"
        /></UiIconButton>
      </div>
      <p>
        {{ selected.date }} · {{ selected.entityName }} ·
        {{ selected.description }}
      </p>
      <dl>
        <template v-for="row in selectedJournal" :key="row.id">
          <dt>{{ row.account }}</dt>
          <dd>{{ formatAmount(row.localAmount, row.currency) }}</dd>
        </template>
      </dl>
      <div
        class="ledger-journal-totals"
        role="group"
        aria-label="Journal reconciliation"
      >
        <span
          >Debit
          <strong>{{
            formatAmount(journalTotals.debit, ledgerCurrency)
          }}</strong></span
        >
        <span
          >Credit
          <strong>{{
            formatAmount(journalTotals.credit, ledgerCurrency)
          }}</strong></span
        >
        <UiStatusBadge
          className="ledger-balance-badge"
          :tone="journalBalanced ? 'success' : 'warning'"
          :label="
            journalBalanced ? 'Debits equal credits' : 'Journal needs review'
          "
        />
      </div>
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
.workspace-controls {
  display: grid;
  grid-template-columns: auto minmax(100px, 185px) minmax(0, 1fr) auto;
  align-items: center;
  gap: 6px;
  min-height: 42px;
  padding: 5px 8px;
}
.ledger-datasets {
  min-width: 0;
  overflow: auto;
  scrollbar-width: none;
  padding: 2px;
  margin: -2px;
}
.ledger-datasets :deep(button) {
  white-space: nowrap;
}
.ledger-account-filter {
  min-width: 0;
}
.ledger-search,
.ledger-jump-form {
  display: flex;
  align-items: center;
  gap: 6px;
}
.ledger-search :deep(.ledger-search-input) {
  width: 100%;
  min-width: 0;
  max-width: 240px;
}
@media (max-width: 760px) {
  .workspace-controls {
    grid-template-columns: minmax(85px, 1fr) minmax(0, 2fr) auto;
  }
  .ledger-datasets {
    grid-column: 1 / -1;
  }
}
.ledger-jump {
  width: 100px;
}
.ledger-note {
  margin: 0;
  padding: 2px 8px;
  font-size: 12px;
  color: var(--vp-c-text-2);
}
.ledger-totals {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px 13px;
  justify-content: flex-end;
  margin-inline-start: auto;
}
.ledger-status {
  flex: none;
  padding-inline: 0;
}
.ledger-footer {
  flex-wrap: wrap;
  gap: 3px 12px;
}
.ledger-simulation {
  margin-inline-start: auto;
}
.ledger-footer strong,
.ledger-context strong,
.journal-title strong {
  font-weight: 500;
}
.ledger-context,
.ledger-context-actions,
.ledger-journal-totals {
  display: flex;
  align-items: center;
  gap: 8px;
}
.ledger-context {
  flex-wrap: wrap;
  min-height: 33px;
  padding: 5px 8px;
  border-block: 1px solid var(--fr-line);
  font-size: 12px;
}
.ledger-context-description {
  flex: 1 1 135px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--fr-muted);
}
.ledger-context-id,
.ledger-context-amount,
.ledger-journal-totals {
  font-variant-numeric: tabular-nums;
}
.ledger-context-actions {
  flex-wrap: wrap;
  margin-inline-start: auto;
}
.ledger-journal-totals {
  flex-wrap: wrap;
  justify-content: flex-end;
  margin-block-start: 8px;
}
.financial-ledger :deep(.ledger-balance-badge) {
  gap: 4px;
  padding: 2px 6px;
  border: 0;
  border-radius: 999px;
  font-size: 11px;
  line-height: 1.25;
}
.financial-ledger :deep(.ledger-balance-badge .rv-status-feedback__icon) {
  inline-size: 11px;
  block-size: 11px;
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
.ledger-grid :deep(.ledger-type-badge) {
  display: inline-block;
  max-width: 100%;
  height: 17px;
  padding: 0 7px;
  overflow: hidden;
  font-size: 11px;
  font-weight: 400;
  line-height: 17px;
  letter-spacing: normal;
  text-overflow: ellipsis;
  vertical-align: middle;
  white-space: nowrap;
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
