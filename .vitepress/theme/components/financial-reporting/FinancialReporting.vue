<script setup lang="ts">
import {
  computed,
  defineAsyncComponent,
  inject,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from 'vue';
import { useData } from 'vitepress';
import RevoGrid from '@revolist/vue3-datagrid';
import {
  Button as UiButton,
  IconButton as UiIconButton,
  MetricTile as UiMetricTile,
  SegmentedControl as UiSegmentedControl,
  SvgIcon as UiSvgIcon,
} from '@revolist/ui/vue';
import type { ColumnRegular, FocusAfterRenderEvent } from '@revolist/revogrid';
import { downloadIcon, ExportExcelPlugin } from '@revolist/revogrid-pro';
import { GridChartsPlugin } from '@revolist/charts/grid';
import { hasAnalyticsConsent } from '../../analyticsConsent';
import { trackSiteAnalytics } from '../../siteAnalytics';
import Icon from '../../home-v2/FontAwesomeSvgIcon.vue';
import {
  ACTUAL_THROUGH,
  balanceSheetPeriods,
  createFinancialModel,
  ENTITIES,
  makeMonth,
  makePeriods,
  MONTHS,
  monthsBetween,
  SCENARIOS,
  type Currency,
  type ReportOptions,
  type ReportPeriod,
} from './finance';
import ReportToolbar from './ReportToolbar.vue';
import FinancialWorkspaceTabs from './FinancialWorkspaceTabs.vue';
import FinancialDock from './FinancialDock.vue';
import FinancialImplementationPanel from './FinancialImplementationPanel.vue';
import FinancialSelect from './FinancialSelect.vue';
import FinancialPopover from './FinancialPopover.vue';
import StatementDetails from './StatementDetails.vue';
import {
  cellKey,
  COMPARISON_LABELS,
  financialFormat,
  fromCell,
  gridRows,
  measureLabel,
  statementColumns,
  visibleRows,
  type StatementCell,
} from './statement-grid';
import {
  MEASURES,
  REPORTS,
  readLocal,
  reportComparison,
  useReportState,
  writeLocal,
  type ReportId,
  type Measure,
  type StatementId,
} from './report-state';
import { makeStatementBridge } from './statement-bridge';
import { createLedgerWorkspaceState } from './ledger/ledger-workspace-state';
import type { PivotWorkspaceDraft } from './pivot-config';
import '@revolist/revogrid-pro/styles.css';
import '@revolist/ui/styles.css';
import '../../styles/workbook-font.css';
import './financial-reporting.css';

const Planning = defineAsyncComponent(() => import('./PlanningWorkspace.vue'));
const Pivot = defineAsyncComponent(() => import('./PivotWorkspace.vue'));
const PeriodClose = defineAsyncComponent(
  () => import('./PeriodCloseWorkspace.vue'),
);
const StatementBridge = defineAsyncComponent(
  () => import('./StatementBridge.vue'),
);
const Ledger = defineAsyncComponent(() => import('./LedgerWorkspace.vue'));
const Chart = defineAsyncComponent(() => import('./StatementChart.vue'));
const props = defineProps<{
  headerControls?: HTMLElement;
  headerActions?: HTMLElement;
  syncUrl?: boolean;
}>();
const { isDark } = useData();
const toggleAppearance = inject('toggle-appearance', () => {
  isDark.value = !isDark.value;
});
const model = createFinancialModel();
const state = useReportState(props.syncUrl !== false);
const { report, preferences: prefs, views, activeView } = state;
const root = ref<HTMLElement>();
const statementGrid = ref<{ $el: HTMLRevoGridElement }>();
const gridApi = computed(() => statementGrid.value?.$el);
const chart = ref(false);
const bridge = ref(false);
const workflow = ref<'ebitda-bridge'>();
const ledgerWorkspace = shallowRef(createLedgerWorkspaceState());
const pivotDraft = shallowRef<PivotWorkspaceDraft>();
const detail = ref<StatementCell>();
let detailTrigger: HTMLElement | undefined;
const selected = ref<StatementCell>();
const built = ref(false);
let builtTrigger: HTMLElement | undefined;
const fullscreen = ref(false);
const exportBusy = ref(false);
const exportStatus = ref('');
const viewStatus = ref('');
const scenario = ref('Base Case');
const overridesByScenario = ref<Record<string, Record<string, number>>>({});
const narrowPeriod = ref<string>();
const compactPeriod = ref<string>();
const viewportWidth = ref(
  typeof window === 'undefined' ? 1440 : window.innerWidth,
);
const scenarioNames = computed(() => [
  ...new Set([...SCENARIOS, ...Object.keys(overridesByScenario.value)]),
]);
const plugins = [ExportExcelPlugin, GridChartsPlugin];
const detailHeight = ref(316);
const chartHeight = ref(280);
const bridgeHeight = ref(340);

const reportTitle = computed(
  () => REPORTS.find(([id]) => id === report.value)?.[1] ?? 'Profit & Loss',
);
const statement = computed(() =>
  ['profit-loss', 'balance-sheet', 'cash-flow'].includes(report.value),
);
const statementView = computed(() =>
  statement.value ? (report.value as StatementId) : undefined,
);
const statementPrefs = computed(() => ({
  ...prefs.value,
  comparison: reportComparison(prefs.value, statementView.value),
}));
const entityIds = computed(() => {
  const available = ENTITIES.filter(
    (entity) => !prefs.value.region || entity.region === prefs.value.region,
  );
  return available
    .filter(
      (entity) =>
        !prefs.value.entities.length ||
        prefs.value.entities.includes(entity.id),
    )
    .map((entity) => entity.id);
});
watch(entityIds, (entities) => {
  if (entities.length !== 1 && prefs.value.currency === 'local')
    prefs.value.currency = 'USD';
});
const currency = computed<Currency>(() =>
  prefs.value.currency === 'local'
    ? (ENTITIES.find((entity) => entity.id === entityIds.value[0])?.currency ??
      'USD')
    : prefs.value.currency,
);
const options = computed<ReportOptions>(() => ({
  entities: prefs.value.entities,
  regions: prefs.value.region ? [prefs.value.region] : [],
  departments: prefs.value.departments,
  currency: currency.value,
  comparison: statementPrefs.value.comparison,
  scenario: scenario.value,
  overrides: overridesByScenario.value[scenario.value],
}));
const reportingPeriods = computed(() => {
  const periods = makePeriods(prefs.value.mode, prefs.value.year);
  return statementView.value === 'balance-sheet'
    ? balanceSheetPeriods(periods)
    : periods;
});
const periodScope = computed<ReportPeriod>(() => {
  const fiscalYear = String(prefs.value.year);
  if (prefs.value.mode === 'ytd' || prefs.value.mode === 'rolling')
    return reportingPeriods.value.at(-1)!;
  return {
    id: 'report-scope',
    label: `FY ${fiscalYear}`,
    start: `${fiscalYear}-01`,
    end: `${fiscalYear}-12`,
  };
});
const compact = computed(() => viewportWidth.value <= 640);
const hiddenMeasures = computed<Measure[]>(() => {
  const hidden = prefs.value.hidden;
  if (!compact.value) return hidden;
  const suppressed = hidden.filter((measure) => measure !== 'comparison');
  const showComparison =
    prefs.value.showCompactComparison ??
    (hidden.includes('actual') && !hidden.includes('comparison'));
  return showComparison || suppressed.length === MEASURES.length - 1
    ? suppressed
    : [...suppressed, 'comparison'];
});

function setColumnVisibility(measure: Measure, visible: boolean) {
  if (compact.value && measure === 'comparison') {
    prefs.value.showCompactComparison = visible;
    return;
  }
  prefs.value.hidden = visible
    ? prefs.value.hidden.filter((hidden) => hidden !== measure)
    : [...prefs.value.hidden, measure];
}
const expandedMonths = computed(() => {
  const expanded = reportingPeriods.value.find(
    (period) => period.id === narrowPeriod.value,
  );
  return expanded
    ? monthsBetween(expanded.start, expanded.end).map(makeMonth)
    : [];
});
const periods = computed(() => {
  if (compact.value && expandedMonths.value.length) return expandedMonths.value;
  return reportingPeriods.value.flatMap((period) =>
    period.id === narrowPeriod.value
      ? [period, ...expandedMonths.value]
      : [period],
  );
});
const activeCompactPeriod = computed(
  () =>
    periods.value.find(({ id }) => id === compactPeriod.value)?.id ??
    periods.value.find(({ id }) => id === 'q2')?.id ??
    periods.value[0]?.id,
);
const gridPeriods = computed(() =>
  compact.value
    ? periods.value.filter(({ id }) => id === activeCompactPeriod.value)
    : periods.value,
);
const periodChoices = computed(() =>
  periods.value.map(({ id, label }) => ({ value: id, label })),
);
const rows = computed(() =>
  statement.value
    ? model.report(report.value as StatementId, periods.value, options.value)
    : [],
);
const parents = computed(
  () =>
    new Set(rows.value.flatMap((row) => (row.parentId ? [row.parentId] : []))),
);
const visible = computed(() =>
  visibleRows(rows.value, prefs.value.collapsed, prefs.value.query),
);
const source = computed(() => gridRows(visible.value, periods.value));
const byId = computed(() => new Map(rows.value.map((row) => [row.id, row])));
function selectionVisible(cell: StatementCell) {
  return (
    gridPeriods.value.some(({ id }) => id === cell.periodId) &&
    visible.value.some(({ id }) => id === cell.rowId) &&
    !hiddenMeasures.value.includes(cell.measure)
  );
}
watch([gridPeriods, visible, hiddenMeasures], () => {
  if (selected.value && !selectionVisible(selected.value)) {
    selected.value = undefined;
    chart.value = false;
  }
  if (
    detail.value &&
    !periods.value.some(({ id }) => id === detail.value?.periodId)
  )
    detail.value = undefined;
});
const initialCell = computed<StatementCell | undefined>(() => {
  const period = gridPeriods.value.find(({ id }) => id === 'q2');
  if (statementView.value && period && !prefs.value.query) {
    const accounts = {
      'profit-loss':
        workflow.value === 'ebitda-bridge' ? 'ebitda' : 'advertising',
      'balance-sheet': 'cash',
      'cash-flow': 'operating-activities',
    };
    const defaultCell = {
      rowId: accounts[statementView.value],
      periodId: period.id,
      measure: 'actual',
    } as const;
    if (selectionVisible(defaultCell)) return defaultCell;
  }
});
const contextCell = computed(() =>
  selected.value && selectionVisible(selected.value)
    ? selected.value
    : initialCell.value,
);
const contextRow = computed(
  () => contextCell.value && byId.value.get(contextCell.value.rowId),
);
const contextPeriod = computed(() =>
  periods.value.find(({ id }) => id === contextCell.value?.periodId),
);
const contextMonths = computed(() => {
  const period = contextPeriod.value;
  const row = contextRow.value;
  if (
    report.value !== 'profit-loss' ||
    compact.value ||
    period?.id !== narrowPeriod.value ||
    contextCell.value?.measure !== 'actual' ||
    !period ||
    !row ||
    row.kind === 'ratio'
  )
    return [];
  const months = monthsBetween(period.start, period.end);
  if (months.length < 2 || months.length > 3) return [];
  const monthlyPeriods = months.map(makeMonth);
  const match = model
    .report('profit-loss', monthlyPeriods, options.value)
    .find(({ id }) => id === row.id);
  if (!match) return [];
  return monthlyPeriods.map(({ id, label }) => ({
    id,
    label: label.split(' ')[0],
    value: financialFormat(
      match,
      id,
      'actual',
      prefs.value,
      prefs.value.scale === 'units' ? currency.value : undefined,
    ),
  }));
});
const detailRow = computed(
  () => detail.value && byId.value.get(detail.value.rowId),
);
const detailPeriod = computed(
  () =>
    detail.value &&
    periods.value.find((period) => period.id === detail.value?.periodId),
);
const forecast = (period: ReportPeriod) => period.end > ACTUAL_THROUGH;
const trendMonths = computed(() => {
  const end =
    prefs.value.year === 2026 ? ACTUAL_THROUGH : `${prefs.value.year}-12`;
  return MONTHS.filter((month) => month <= end)
    .slice(-12)
    .map(makeMonth);
});
const accountTrends = computed(() => {
  if (!statement.value || compact.value || viewportWidth.value === 0)
    return undefined;
  const months = trendMonths.value;
  const history = model.report(
    report.value as StatementId,
    months,
    options.value,
  );
  const complete = new Map<string, number[]>();
  for (const row of history) {
    if (row.id.endsWith('-check')) continue;
    const values = months.map(({ id }) => row.cells[id].actual);
    if (values.every((value): value is number => value != null)) {
      complete.set(row.id, values);
    }
  }
  return complete;
});
const columns = computed(() =>
  statementColumns({
    view: statementView.value,
    dark: isDark.value,
    defaultCell: initialCell.value,
    periods: gridPeriods.value,
    prefs: { ...statementPrefs.value, hidden: hiddenMeasures.value },
    currency: currency.value,
    parents: parents.value,
    toggle: toggleAccount,
    inspect,
    forecast,
    viewportWidth: viewportWidth.value,
    trends: accountTrends.value,
    expandedPeriod: narrowPeriod.value,
    togglePeriod:
      !compact.value &&
      statementView.value !== 'balance-sheet' &&
      prefs.value.mode === 'quarterly'
        ? (id) => {
            narrowPeriod.value = narrowPeriod.value === id ? undefined : id;
          }
        : undefined,
    detailPeriods: compact.value
      ? undefined
      : new Set(expandedMonths.value.map(({ id }) => id)),
  }),
);
const reviewPopover = ref<InstanceType<typeof FinancialPopover>>();
const reviewPeriod = computed(() =>
  report.value === 'profit-loss'
    ? (gridPeriods.value.find(({ id }) => id === 'ytd') ??
      gridPeriods.value.findLast(({ end }) => end <= ACTUAL_THROUGH))
    : undefined,
);
const reviewItems = computed(() => {
  const period = reviewPeriod.value;
  if (!period) return [];
  return rows.value
    .flatMap((row) => {
      const cell = row.cells[period.id];
      if (
        row.kind !== 'account' ||
        cell?.favorable !== false ||
        cell.variance == null
      )
        return [];
      return [
        {
          rowId: row.id,
          periodId: period.id,
          measure: 'variance' as const,
          label: row.label,
          amount: Math.abs(cell.variance),
          rate: financialFormat(row, period.id, 'variancePercent', {
            ...prefs.value,
            decimals: 1,
          }),
          delta: financialFormat(
            row,
            period.id,
            'variance',
            { ...prefs.value, scale: 'units', decimals: 2 },
            currency.value,
          ),
        },
      ];
    })
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);
});
function reviewIssue(cell: StatementCell) {
  reviewPopover.value?.closeWithFocus();
  revealAccount(cell.rowId);
  inspect(cell);
}
const highlights = computed(() => {
  const ids =
    report.value === 'balance-sheet'
      ? ['total-assets', 'total-liabilities', 'total-equity']
      : report.value === 'cash-flow'
        ? ['opening-cash', 'net-cash-movement', 'closing-cash']
        : ['revenue', 'gross-margin', 'ebitda', 'net-income'];
  const latestClosedBalance =
    statementView.value === 'balance-sheet'
      ? periods.value.findLast(({ end }) => end <= ACTUAL_THROUGH)
      : undefined;
  const period =
    latestClosedBalance ??
    periods.value.find((item) => item.id === 'ytd') ??
    periods.value.at(-1);
  if (!period) return [];
  const periodLabel =
    statementView.value === 'balance-sheet'
      ? makeMonth(period.end).label.split(' ')[0]
      : period.label.split(' ')[0];
  return ids.flatMap((id) => {
    const row = byId.value.get(id);
    if (!row) return [];
    const amount = financialFormat(
      row,
      period.id,
      'actual',
      { ...prefs.value, scale: 'millions', decimals: 1 },
      currency.value,
    );
    return [
      {
        id,
        label: row.label,
        value: row.kind === 'ratio' || amount === '—' ? amount : amount + 'M',
        periodLabel,
        favorable: row.cells[period.id]?.favorable,
        delta: financialFormat(
          row,
          period.id,
          row.kind === 'ratio' ? 'variance' : 'variancePercent',
          { ...prefs.value, decimals: 1 },
          currency.value,
        ),
      },
    ];
  });
});
const reconciliation = computed(() => {
  const key = report.value === 'balance-sheet' ? 'balance-check' : 'cash-check';
  const check = byId.value.get(key);
  if (!check) return '';
  const amounts = Object.values(check.cells).map(({ actual }) => actual);
  if (amounts.some((amount) => amount !== null && amount !== 0))
    return 'Reconciliation difference';
  return amounts.some((amount) => amount === 0)
    ? 'Reconciled'
    : 'No balances to reconcile';
});
const bridgeKind = computed(() =>
  report.value === 'cash-flow' ? 'cash' : 'variance',
);
const bridgeTitle = computed(() =>
  bridgeKind.value === 'cash' ? 'Cash bridge' : 'Variance bridge',
);
const workflowPeriod = computed(
  () =>
    periods.value.find(({ id }) => id === 'q2') ??
    periods.value.findLast(({ end }) => end <= ACTUAL_THROUGH),
);
const bridgePeriod = computed(
  () =>
    (workflow.value === 'ebitda-bridge' && !selected.value
      ? workflowPeriod.value
      : contextPeriod.value) ??
    periods.value.find(({ id }) => id === 'ytd') ??
    gridPeriods.value.at(-1),
);
const bridgeData = computed(() =>
  bridgePeriod.value
    ? makeStatementBridge(
        rows.value,
        bridgePeriod.value.id,
        bridgeKind.value,
        measureLabel(
          'comparison',
          statementPrefs.value,
          false,
          statementView.value,
        ),
        workflow.value === 'ebitda-bridge' && !selected.value
          ? 'ebitda'
          : contextCell.value?.rowId,
      )
    : undefined,
);
const chartSeries = computed(() =>
  periods.value.flatMap((period) =>
    MEASURES.filter((measure) => !prefs.value.hidden.includes(measure)).map(
      (measure) => ({
        prop: cellKey(period.id, measure),
        label: `${period.label} ${measureLabel(measure, statementPrefs.value, forecast(period), statementView.value)}`,
      }),
    ),
  ),
);

function track(action: string) {
  if (!hasAnalyticsConsent(document.cookie)) return;
  trackSiteAnalytics('demo_interaction', {
    demo_id: 'financial-reporting',
    action_id: action,
  });
}

function toggleAccount(id: string) {
  const collapsed = new Set(prefs.value.collapsed);
  if (collapsed.has(id)) {
    collapsed.delete(id);
    track('account_expanded');
  } else collapsed.add(id);
  prefs.value.collapsed = [...collapsed];
}
function expand(expanded: boolean) {
  prefs.value.collapsed = expanded ? [] : [...parents.value];
}
function focus(event: CustomEvent<FocusAfterRenderEvent>) {
  selected.value = fromCell(
    event.detail.model as (typeof rows.value)[number],
    event.detail.column?.prop,
  );
}
let keepPointerRange = false;
function trackRangeAction(event: PointerEvent) {
  keepPointerRange = event
    .composedPath()
    .some(
      (item) =>
        item instanceof HTMLElement &&
        item.hasAttribute('data-fr-keep-grid-range'),
    );
}
function clearRangeAction() {
  keepPointerRange = false;
}
function beforeFocusLost(event: Event) {
  if (keepPointerRange) event.preventDefault();
}
function inspect(cell?: StatementCell, event?: Event) {
  if (!cell) return;
  if (event?.currentTarget instanceof HTMLElement)
    detailTrigger = event.currentTarget;
  else if (!detail.value)
    detailTrigger =
      document.activeElement instanceof HTMLElement &&
      document.activeElement !== document.body
        ? document.activeElement
        : undefined;
  chart.value = false;
  bridge.value = false;
  detail.value = cell;
  track('drill_down_opened');
}
function revealAccount(rowId: string) {
  const ancestors = new Set<string>();
  let parent = byId.value.get(rowId)?.parentId;
  while (parent) {
    ancestors.add(parent);
    parent = byId.value.get(parent)?.parentId;
  }
  prefs.value.collapsed = prefs.value.collapsed.filter(
    (id) => !ancestors.has(id),
  );
}
function inspectRelated(rowId: string, measure: Measure) {
  if (!detail.value) return;
  revealAccount(rowId);
  inspect({ ...detail.value, rowId, measure });
}
async function closeDetails() {
  const cell = detail.value;
  const trigger = detailTrigger;
  detailTrigger = undefined;
  detail.value = undefined;
  await nextTick();
  const element = gridApi.value;
  if (trigger?.isConnected && !element?.contains(trigger)) {
    trigger.focus({ preventScroll: true });
    return;
  }
  element?.focus({ preventScroll: true });
  if (!cell || !element) return;
  const [rows, columns] = await Promise.all([
    element.getVisibleSource(),
    element.getColumns(),
  ]);
  const column = cellKey(cell.periodId, cell.measure);
  const pinned = columns.some((item) => item.prop === column && item.pin);
  const colType = pinned ? 'colPinEnd' : 'rgCol';
  const x = columns
    .filter((item) => (pinned ? item.pin === colType : !item.pin))
    .findIndex((item) => item.prop === column);
  const y = rows.findIndex((row) => row.id === cell.rowId);
  if (x >= 0 && y >= 0)
    await element.setCellsFocus({ x, y }, { x, y }, colType);
}
function resize(event: CustomEvent<Record<number, ColumnRegular>>) {
  const widths = { ...prefs.value.widths };
  for (const column of Object.values(event.detail)) {
    if (column.size)
      widths[String(column.prop)] = Math.min(800, Math.max(55, column.size));
  }
  prefs.value.widths = widths;
}
function choose(reportId: ReportId) {
  state.selectReport(reportId);
  track(`report_${reportId}`);
}
function saveView(name: string) {
  const saved = state.saveView(name);
  viewStatus.value = saved
    ? 'View saved on this browser.'
    : 'Use a name different from the preset names.';
  return saved;
}
function setOverrides(value: Record<string, number>) {
  overridesByScenario.value = {
    ...overridesByScenario.value,
    [scenario.value]: value,
  };
  track('forecast_edited');
}
async function copyStatementSelection() {
  const grid = gridApi.value;
  if (!grid) return;
  try {
    const range = await grid.getSelectedRange();
    if (!range) {
      exportStatus.value = 'Select the report cells to copy.';
      return;
    }
    const [rows, columns] = await Promise.all([
      grid.getVisibleSource(range.rowType),
      grid.getColumns(),
    ]);
    const visibleColumns = columns
      .filter(({ pin }) => (pin || 'rgCol') === range.colType)
      .slice(Math.min(range.x, range.x1), Math.max(range.x, range.x1) + 1);
    const clipboard = rows
      .slice(Math.min(range.y, range.y1), Math.max(range.y, range.y1) + 1)
      .map((row) =>
        visibleColumns.map(({ prop }) => String(row[prop] ?? '')).join('\t'),
      )
      .join('\n');
    if (!visibleColumns.length || !rows.length) {
      exportStatus.value = 'Select the report cells to copy.';
      return;
    }
    await navigator.clipboard.writeText(clipboard);
    exportStatus.value = 'Selection copied with full numerical values.';
  } catch {
    exportStatus.value =
      'Clipboard access failed. Copy from the grid with your keyboard.';
  }
}

async function exportReport(type: 'grid' | 'workbook' | 'csv') {
  if (exportBusy.value) return;
  exportBusy.value = true;
  exportStatus.value = 'Preparing download…';
  try {
    const { exportGrid, exportWorkbook, exportCsv } =
      await import('./statement-export');
    if (type === 'grid') {
      if (!gridApi.value) throw new Error('Statement grid is unavailable.');
      await exportGrid(gridApi.value);
    } else if (type === 'workbook') {
      await exportWorkbook({
        model,
        options: options.value,
        prefs: prefs.value,
        periods: makePeriods(prefs.value.mode, prefs.value.year),
        currency: currency.value,
      });
    } else
      exportCsv(
        rows.value,
        periods.value,
        statementPrefs.value,
        statementView.value,
      );
    exportStatus.value = 'Download ready.';
    track(type === 'csv' ? 'csv_export_completed' : 'excel_export_completed');
  } catch (error) {
    exportStatus.value =
      error instanceof Error ? error.message : 'The download failed.';
  } finally {
    exportBusy.value = false;
  }
}
async function syncWorkflow() {
  state.syncReport();
  await nextTick();
  const target = new URLSearchParams(location.search).get('workflow');
  if (report.value === 'general-ledger' && target === 'million-ledger') {
    ledgerWorkspace.value = { ...ledgerWorkspace.value, dataset: 1_000_000 };
  } else if (report.value === 'profit-loss' && target === 'ebitda-bridge') {
    workflow.value = target;
    bridge.value = true;
  } else if (
    report.value === 'profit-loss' &&
    target === 'advertising-entries' &&
    workflowPeriod.value
  ) {
    revealAccount('advertising');
    inspect({
      rowId: 'advertising',
      periodId: workflowPeriod.value.id,
      measure: 'actual',
    });
  }
}
function syncViewport() {
  viewportWidth.value = window.innerWidth;
}
function syncFullscreen() {
  fullscreen.value = document.fullscreenElement === root.value;
}
async function closeBuilt() {
  built.value = false;
  await nextTick();
  builtTrigger?.focus({ preventScroll: true });
}
function toggleBuilt(event: MouseEvent) {
  builtTrigger = event.currentTarget as HTMLElement;
  if (built.value) void closeBuilt();
  else built.value = true;
}
async function toggleFullscreen() {
  if (fullscreen.value) {
    if (document.fullscreenElement) await document.exitFullscreen();
    else fullscreen.value = false;
  } else if (root.value?.requestFullscreen) {
    try {
      await root.value.requestFullscreen();
    } catch {
      fullscreen.value = true;
    }
  } else fullscreen.value = true;
}
watch(
  () => [report.value, prefs.value.year, prefs.value.mode],
  () => {
    detail.value = undefined;
    selected.value = undefined;
    narrowPeriod.value = undefined;
    bridge.value = false;
    compactPeriod.value = undefined;
    chart.value = false;
  },
);
watch(report, () => {
  workflow.value = undefined;
});
watch(overridesByScenario, (value) => writeLocal('planning-overrides', value), {
  deep: true,
});
watch(scenario, (value) => writeLocal('scenario', value));
onMounted(() => {
  const savedLedgerPin = readLocal('ledger-pin-date', true);
  if (typeof savedLedgerPin === 'boolean')
    ledgerWorkspace.value = {
      ...ledgerWorkspace.value,
      pinDate: savedLedgerPin,
    };
  overridesByScenario.value = readLocal('planning-overrides', {});
  scenario.value = readLocal('scenario', 'Base Case');
  if (props.syncUrl !== false) {
    void syncWorkflow();
    window.addEventListener('popstate', syncWorkflow);
  }
  window.addEventListener('resize', syncViewport);
  window.addEventListener('pointerdown', trackRangeAction, true);
  window.addEventListener('click', clearRangeAction, true);
  window.addEventListener('pointercancel', clearRangeAction, true);
  document.addEventListener('fullscreenchange', syncFullscreen);
  track('showcase_opened');
});
onBeforeUnmount(() => {
  window.removeEventListener('popstate', syncWorkflow);
  window.removeEventListener('resize', syncViewport);
  window.removeEventListener('pointerdown', trackRangeAction, true);
  window.removeEventListener('click', clearRangeAction, true);
  window.removeEventListener('pointercancel', clearRangeAction, true);
  document.removeEventListener('fullscreenchange', syncFullscreen);
});
</script>

<template>
  <section
    ref="root"
    class="fr-app workbook-typography vp-raw"
    :data-rv-color-scheme="isDark ? 'dark' : 'light'"
    :class="{
      'fr-app--full': fullscreen,
      'fr-app--inspecting': compact && detail,
    }"
    :data-default-context="
      !selected && initialCell ? initialCell.rowId : undefined
    "
    aria-label="Meridian Group Financial Reporting"
  >
    <Teleport
      :to="props.headerControls ?? 'body'"
      :disabled="!props.headerControls || fullscreen"
    >
      <div
        class="fr-app-header workbook-typography"
        :data-rv-color-scheme="isDark ? 'dark' : 'light'"
      >
        <section
          v-if="highlights.length"
          class="fr-metrics"
          aria-label="Report highlights"
        >
          <UiMetricTile
            v-for="item in highlights"
            :key="item.id"
            className="fr-metric"
            :label="`${item.label} ${item.periodLabel}`"
            :value="item.value"
            valueTone="neutral"
            :detail="item.delta"
            :detailTone="
              item.favorable === true
                ? 'positive'
                : item.favorable === false
                  ? 'negative'
                  : 'neutral'
            "
          />
        </section>
      </div>
    </Teleport>
    <Teleport
      :to="props.headerActions ?? 'body'"
      :disabled="!props.headerActions || fullscreen"
    >
      <div
        class="fr-header-actions workbook-typography"
        :data-rv-color-scheme="isDark ? 'dark' : 'light'"
      >
        <FinancialPopover
          v-if="reviewItems.length"
          ref="reviewPopover"
          :label="`${reviewItems.length} to review`"
          class="fr-review-menu"
        >
          <div class="fr-menu-content fr-review-actions">
            <p>
              {{ reviewPeriod?.label }} ·
              {{ COMPARISON_LABELS[statementPrefs.comparison] }}
            </p>
            <UiButton
              v-for="item in reviewItems"
              :key="item.rowId"
              size="compact"
              @click="reviewIssue(item)"
            >
              <span class="fr-review-label">
                <strong>{{ item.label }}</strong>
                <small
                  >Unfavorable
                  {{ item.rate === '—' ? 'variance' : `· ${item.rate}` }}</small
                >
              </span>
              <span class="fr-review-delta">{{ item.delta }}</span>
            </UiButton>
          </div>
        </FinancialPopover>
        <UiIconButton
          class="fr-theme-button"
          variant="ghost"
          size="large"
          :label="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
          @click="toggleAppearance"
        >
          <span :class="isDark ? 'vpi-sun' : 'vpi-moon'" aria-hidden="true" />
        </UiIconButton>
        <UiIconButton
          class="fr-built-action"
          variant="ghost"
          size="large"
          label="How it’s built"
          title="How it’s built"
          :aria-expanded="built"
          @click="toggleBuilt"
          ><Icon name="code"
        /></UiIconButton>
        <UiIconButton
          v-if="!compact"
          class="fr-fullscreen-button"
          variant="ghost"
          size="large"
          :label="fullscreen ? 'Exit fullscreen' : 'Open fullscreen'"
          :title="fullscreen ? 'Exit fullscreen' : 'Open fullscreen'"
          @click="toggleFullscreen"
          ><Icon name="expand"
        /></UiIconButton>
      </div>
    </Teleport>
    <div class="fr-report-card">
      <FinancialWorkspaceTabs :report="report" @select="choose" />
      <FinancialImplementationPanel
        v-if="built"
        :report="report"
        :title="reportTitle"
        @close="closeBuilt"
        @sales="track('sales_clicked')"
      />
      <ReportToolbar
        :key="report"
        v-model="prefs"
        :views="views"
        :active-view="activeView"
        :currency="currency"
        :view="statementView"
        :compact="compact"
        :hidden-measures="hiddenMeasures"
        :fixed-planning="report === 'budget-forecast'"
        :hide-period="report === 'pivot-analysis'"
        :close-calendar="report === 'period-close'"
        :status="viewStatus"
        :save-view="saveView"
        :scenario="scenario"
        :scenario-names="scenarioNames"
        @scenario="scenario = $event"
        @apply="state.applyView"
        @reset="state.reset"
        @expand="expand"
        @column-visibility="setColumnVisibility"
      />
      <template v-if="statement">
        <div class="fr-workspace">
          <section class="fr-statement" :aria-label="reportTitle">
            <div
              v-if="compact && periodChoices.length > 1"
              class="fr-period-picker"
            >
              <UiSegmentedControl
                :value="activeCompactPeriod"
                :options="periodChoices"
                ariaLabel="Visible statement period"
                role="radiogroup"
                @change="
                  compactPeriod = String($event);
                  selected = undefined;
                  closeDetails();
                "
              />
            </div>
            <header class="fr-statement-header">
              <div class="fr-statement-title">
                <template v-if="contextRow && contextPeriod && contextCell">
                  <h2>{{ contextRow.label }}</h2>
                  <span
                    >{{ contextPeriod.label }},
                    {{
                      measureLabel(
                        contextCell.measure,
                        statementPrefs,
                        forecast(contextPeriod),
                        statementView,
                      )
                    }}</span
                  >
                  <strong>{{
                    financialFormat(
                      contextRow,
                      contextPeriod.id,
                      contextCell.measure,
                      { ...prefs, scale: 'units', decimals: 2 },
                      currency,
                    )
                  }}</strong>
                </template>
                <template v-else>
                  <h2>{{ reportTitle }}</h2>
                  <span
                    >{{ currency }} · {{ prefs.scale }} · FY{{
                      prefs.year
                    }}</span
                  >
                </template>
                <span v-if="contextMonths.length" class="fr-month-trace">
                  <span aria-hidden="true">=</span>
                  <template
                    v-for="(month, index) in contextMonths"
                    :key="month.id"
                  >
                    <span v-if="index" aria-hidden="true">+</span>
                    <UiButton
                      v-if="contextRow"
                      size="compact"
                      variant="ghost"
                      class="fr-month-trace-value"
                      :aria-label="`Inspect ${month.label} actual`"
                      data-fr-keep-grid-range
                      @click="
                        inspect(
                          {
                            rowId: contextRow.id,
                            periodId: month.id,
                            measure: 'actual',
                          },
                          $event,
                        )
                      "
                      >{{ month.label }} {{ month.value }}</UiButton
                    >
                  </template>
                </span>
                <span v-if="contextCell" class="fr-statement-scale"
                  >{{ currency }} · {{ prefs.scale }}</span
                >
              </div>
              <UiButton
                v-if="compact && contextCell"
                class="fr-mobile-inspect"
                size="compact"
                data-fr-keep-grid-range
                @click="inspect(contextCell, $event)"
                >Inspect value</UiButton
              >
              <component
                :is="compact ? FinancialPopover : 'div'"
                v-bind="compact ? { label: 'Report actions' } : {}"
                :class="{ 'fr-mobile-actions': compact }"
                data-fr-keep-grid-range
              >
                <template v-if="compact" #trigger>More</template>
                <div
                  :class="
                    compact
                      ? 'fr-menu-content'
                      : 'fr-actions fr-statement-actions'
                  "
                >
                  <FinancialSelect
                    v-if="
                      prefs.mode === 'quarterly' &&
                      statementView !== 'balance-sheet'
                    "
                    :model-value="narrowPeriod ?? ''"
                    :source="[
                      { value: '', label: 'Period groups' },
                      ...reportingPeriods.map(({ id, label }) => ({
                        value: id,
                        label: label + ' months',
                      })),
                    ]"
                    label="Expand period into months"
                    @update:model-value="narrowPeriod = $event || undefined"
                  />
                  <UiButton
                    v-if="!compact"
                    size="compact"
                    :disabled="!contextCell"
                    @click="inspect(contextCell, $event)"
                    >Inspect value</UiButton
                  >
                  <UiButton
                    size="compact"
                    :disabled="!selected && !chart"
                    :aria-expanded="chart"
                    @click="
                      chart = !chart;
                      bridge = false;
                      detail = undefined;
                      if (chart) track('chart_created');
                    "
                    ><Icon name="chartColumn" /> Chart</UiButton
                  >
                  <UiButton
                    v-if="report !== 'balance-sheet'"
                    size="compact"
                    :aria-expanded="bridge"
                    @click="
                      bridge = !bridge;
                      chart = false;
                      detail = undefined;
                    "
                  >
                    {{ bridgeTitle }}
                  </UiButton>
                  <FinancialPopover label="Export" class="fr-export-menu">
                    <template #trigger
                      ><UiSvgIcon :svg="downloadIcon" :size="12" />
                      Export</template
                    >
                    <div class="fr-menu-content fr-export-actions">
                      <UiButton
                        size="compact"
                        aria-label="Financial workbook (.xlsx)"
                        :disabled="exportBusy"
                        @click="exportReport('workbook')"
                      >
                        <span class="fr-export-workbook">
                          <strong>Financial workbook (.xlsx)</strong>
                          <small
                            >Profit &amp; Loss, Balance Sheet, Cash Flow, Budget
                            Comparison, and Supporting Details</small
                          >
                        </span>
                      </UiButton>
                      <UiButton
                        size="compact"
                        variant="ghost"
                        :disabled="exportBusy"
                        @click="exportReport('grid')"
                        >Visible statement (.xlsx)</UiButton
                      >
                      <UiButton
                        size="compact"
                        variant="ghost"
                        @click="copyStatementSelection"
                        >Copy selection</UiButton
                      >
                      <UiButton
                        size="compact"
                        variant="ghost"
                        :disabled="exportBusy"
                        @click="exportReport('csv')"
                        >Full statement (.csv)</UiButton
                      >
                      <p class="fr-export-format">
                        Exports use full numeric values. Excel retains number
                        formats.
                      </p>
                    </div>
                  </FinancialPopover>
                </div>
              </component>
            </header>
            <div class="fr-grid-area">
              <RevoGrid
                v-if="visible.length"
                ref="statementGrid"
                tabindex="-1"
                :source="source"
                :columns="columns"
                :plugins="plugins"
                :theme="isDark ? 'darkCompact' : 'compact'"
                :row-size="viewportWidth <= 640 ? 36 : 24"
                hide-attribution
                readonly
                range
                resize
                @afterfocus="focus"
                @beforefocuslost="beforeFocusLost"
                @aftercolumnresize="resize"
              />
              <p v-else role="status" class="fr-empty">
                No accounts match your search.
              </p>
            </div>
          </section>
          <FinancialDock
            v-if="bridge && bridgePeriod"
            v-model="bridgeHeight"
            label="Resize bridge"
          >
            <StatementBridge
              :dark="isDark"
              :title="bridgeTitle"
              :period="bridgePeriod.label"
              :currency="currency"
              :data="bridgeData"
              :kind="bridgeKind"
              @close="bridge = false"
            />
          </FinancialDock>
          <FinancialDock
            v-if="chart && gridApi"
            v-model="chartHeight"
            label="Resize selection chart"
          >
            <Chart
              :grid="gridApi"
              :series="chartSeries"
              :rows="rows"
              :dark="isDark"
              @close="chart = false"
            />
          </FinancialDock>
          <FinancialDock
            v-if="detail && detailRow && detailPeriod"
            v-model="detailHeight"
            label="Resize value details"
            :fill="compact"
          >
            <StatementDetails
              :row="detailRow"
              :period="detailPeriod"
              :measure="detail.measure"
              :model="model"
              :rows="rows"
              :view="report as StatementId"
              :options="options"
              :prefs="statementPrefs"
              :currency="currency"
              :dark="isDark"
              :compact="compact"
              @close="closeDetails"
              @navigate="inspectRelated"
              @scope-entity="prefs.entities = [$event]"
            />
          </FinancialDock>
        </div>
        <footer class="fr-status">
          <span>{{ visible.length }} accounts</span
          ><span
            >{{ entityIds.length }} legal
            {{ entityIds.length === 1 ? 'entity' : 'entities' }}</span
          >
          <span>Actuals closed Jun 2026</span
          ><strong v-if="reconciliation">{{ reconciliation }}</strong
          ><span v-if="exportStatus" role="status">{{ exportStatus }}</span>
          <span class="fr-simulated">Synthetic reporting data</span>
        </footer>
      </template>
      <div v-else class="fr-specialized">
        <Planning
          v-if="report === 'budget-forecast'"
          :model="model"
          :options="options"
          :dark="isDark"
          :scenario="scenario"
          :overrides="overridesByScenario[scenario] ?? {}"
          :scenario-overrides="overridesByScenario"
          @scenario="scenario = $event"
          @overrides="setOverrides"
        />
        <Pivot
          v-else-if="report === 'pivot-analysis'"
          v-model:draft="pivotDraft"
          :model="model"
          :options="options"
          :dark="isDark"
          :compact="compact"
          :fiscal-year="prefs.year"
        />
        <PeriodClose
          v-else-if="report === 'period-close'"
          :dark="isDark"
          :entities="entityIds"
          :year="prefs.year"
        />
        <Ledger
          v-else
          v-model="ledgerWorkspace"
          :model="model"
          :options="options"
          :dark="isDark"
          :period="periodScope"
        />
      </div>
    </div>
  </section>
</template>
