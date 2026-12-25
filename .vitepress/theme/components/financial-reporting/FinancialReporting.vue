<script setup lang="ts">
import {
  computed,
  defineAsyncComponent,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from 'vue';
import { useData } from 'vitepress';
import { useElementSize } from '@vueuse/core';
import RevoGrid from '@revolist/vue3-datagrid';
import {
  Button as UiButton,
  IconButton as UiIconButton,
  MetricTile as UiMetricTile,
  SegmentedControl as UiSegmentedControl,
  SvgIcon as UiSvgIcon,
} from '@revolist/ui/vue';
import type {
  ColumnRegular,
  FocusAfterRenderEvent,
  Group,
} from '@revolist/revogrid';
import {
  ClipboardPlugin,
  ColumnCollapsePlugin,
  downloadIcon,
  ExportExcelPlugin,
  serializeDelimitedText,
  tableCellsIcon,
} from '@revolist/revogrid-pro';
import { GridChartsPlugin } from '@revolist/charts/grid';
import { hasAnalyticsConsent } from '../../analyticsConsent';
import { trackSiteAnalytics } from '../../siteAnalytics';
import Icon from '../../home-v2/FontAwesomeSvgIcon.vue';
import {
  ACTUAL_THROUGH,
  balanceSheetPeriods,
  createFinancialModel,
  ENTITIES,
  formatValue,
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
  visibleStatementColumns,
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
import {
  closeSchedule,
  closeStatuses,
  type CloseStatus,
} from './close-schedule';
import '@revolist/revogrid-pro/styles.css';
import '@revolist/ui/styles.css';
import '../../styles/workbook-font.css';
import { adjustForecast } from './planning-state';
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
const emit = defineEmits<{ reportChanged: [] }>();
const { isDark } = useData();
const model = createFinancialModel();
const state = useReportState(props.syncUrl !== false);
const { report, preferences: prefs, views, activeView } = state;
const root = ref<HTMLElement>();
const closeSummary = ref<HTMLElement>();
const statementGrid = ref<{ $el: HTMLRevoGridElement }>();
const reportCard = ref<HTMLElement>();
const { width: statementWidth } = useElementSize(reportCard);
const gridApi = computed(() => statementGrid.value?.$el);
const chart = ref(false);
const bridge = ref(false);
const workflow = ref<'ebitda-bridge'>();
const ledgerWorkspace = shallowRef(createLedgerWorkspaceState());
const pivotDraft = shallowRef<PivotWorkspaceDraft>();
const detail = ref<StatementCell>();
const detailJournal = ref<{ id: string }>();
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
const plugins = [
  ColumnCollapsePlugin,
  ClipboardPlugin,
  ExportExcelPlugin,
  GridChartsPlugin,
];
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
const quarters = computed(() =>
  statementView.value &&
  statementView.value !== 'balance-sheet' &&
  prefs.value.mode === 'quarterly'
    ? reportingPeriods.value.filter(({ id }) => /^q[1-4]$/.test(id))
    : [],
);
const monthsByQuarter = computed(
  () =>
    new Map(
      quarters.value.map(({ id, start, end }) => [
        id,
        monthsBetween(start, end).map(makeMonth),
      ]),
    ),
);
const expandedMonths = computed(
  () => monthsByQuarter.value.get(narrowPeriod.value ?? '') ?? [],
);
const periods = computed(() =>
  reportingPeriods.value.flatMap((period) =>
    period.id === narrowPeriod.value
      ? [period, ...expandedMonths.value]
      : [period],
  ),
);
const dataPeriods = computed(() => [
  ...reportingPeriods.value,
  ...[...monthsByQuarter.value.values()].flat(),
]);
function selectPeriodExpansion(id: string) {
  narrowPeriod.value = id || undefined;
  if (compact.value && id) compactPeriod.value = id;
}
function periodExpansionChanged(
  event: CustomEvent<{ group: Group }>,
  expanded: boolean,
) {
  const quarter = quarters.value.find(
    ({ label }) => label === event.detail.group.name,
  );
  if (!quarter) return;
  if (expanded) narrowPeriod.value = quarter.id;
  else if (narrowPeriod.value === quarter.id) narrowPeriod.value = undefined;
}
const activeCompactPeriod = computed(
  () =>
    reportingPeriods.value.find(({ id }) => id === compactPeriod.value)?.id ??
    reportingPeriods.value.find(({ id }) => id === 'q2')?.id ??
    reportingPeriods.value[0]?.id,
);
const summaryGridPeriods = computed(() =>
  compact.value
    ? reportingPeriods.value.filter(
        ({ id }) => id === activeCompactPeriod.value,
      )
    : reportingPeriods.value,
);
watch(
  [narrowPeriod, gridApi, summaryGridPeriods],
  async ([expanded, element], _, onCleanup) => {
    if (!element || !quarters.value.length) return;
    let stale = false;
    onCleanup(() => (stale = true));
    await nextTick();
    const dimensions = ['rgCol', 'colPinEnd'] as const;
    const [plugin, stores] = await Promise.all([
      element.getPlugin(ColumnCollapsePlugin),
      Promise.all(dimensions.map((type) => element.getColumnStore(type))),
    ]);
    if (stale || !plugin || !element.isConnected) return;
    const expandedLabel = quarters.value.find(
      ({ id }) => id === expanded,
    )?.label;
    stores.forEach((store, index) => {
      for (const group of Object.values(store.get('groups') ?? {}).flat()) {
        if (group.collapsible)
          plugin.setGroupCollapsed(
            group,
            dimensions[index],
            group.name !== expandedLabel,
          );
      }
    });
  },
);
const gridPeriods = computed(() =>
  compact.value
    ? activeCompactPeriod.value === narrowPeriod.value
      ? [...summaryGridPeriods.value, ...expandedMonths.value]
      : summaryGridPeriods.value
    : periods.value,
);
const periodChoices = computed(() =>
  reportingPeriods.value.map(({ id, label }) => ({ value: id, label })),
);
const rows = computed(() =>
  statement.value
    ? model.report(
        report.value as StatementId,
        dataPeriods.value,
        options.value,
      )
    : [],
);
const parents = computed(
  () =>
    new Set(rows.value.flatMap((row) => (row.parentId ? [row.parentId] : []))),
);
const visible = computed(() =>
  visibleRows(rows.value, prefs.value.collapsed, prefs.value.query),
);
const source = computed(() => gridRows(visible.value, dataPeriods.value));
const byId = computed(() => new Map(rows.value.map((row) => [row.id, row])));
function selectionVisible(cell: StatementCell) {
  return (
    gridPeriods.value.some(({ id }) => id === cell.periodId) &&
    visible.value.some(({ id }) => id === cell.rowId) &&
    (!hiddenMeasures.value.includes(cell.measure) ||
      expandedMonths.value.some(({ id }) => id === cell.periodId))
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
  const period = summaryGridPeriods.value.find(({ id }) => id === 'q2');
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
    if (
      !hiddenMeasures.value.includes('actual') &&
      visible.value.some(({ id }) => id === defaultCell.rowId)
    )
      return defaultCell;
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
    periods: summaryGridPeriods.value,
    prefs: { ...statementPrefs.value, hidden: hiddenMeasures.value },
    currency: currency.value,
    parents: parents.value,
    toggle: toggleAccount,
    inspect,
    forecast,
    viewportWidth: viewportWidth.value,
    gridWidth: Math.floor(statementWidth.value),
    trends: accountTrends.value,
    monthsByQuarter: monthsByQuarter.value,
  }),
);
const reviewPopover = ref<InstanceType<typeof FinancialPopover>>();
const storedCloseStatuses = readLocal<unknown>('period-close-status', {});
const closeOverrides = ref<Record<string, CloseStatus>>(
  storedCloseStatuses && typeof storedCloseStatuses === 'object'
    ? Object.fromEntries(
        Object.entries(storedCloseStatuses).filter(
          (entry): entry is [string, CloseStatus] =>
            closeStatuses.includes(entry[1] as CloseStatus),
        ),
      )
    : {},
);
watch(closeOverrides, (value) => writeLocal('period-close-status', value));
const reviewPeriod = computed(() =>
  report.value === 'profit-loss'
    ? (summaryGridPeriods.value.find(({ id }) => id === 'ytd') ??
      summaryGridPeriods.value.findLast(({ end }) => end <= ACTUAL_THROUGH))
    : undefined,
);
interface ReviewItem {
  id: string;
  label: string;
  description: string;
  urgent: boolean;
  delta?: string;
  cell?: StatementCell;
  journalId?: string;
}
const reviewItems = computed<ReviewItem[]>(() => {
  const period = reviewPeriod.value;
  if (!period) return [];
  const exceptions: ReviewItem[] = [];
  const entry = model
    .drill('advertising', period, options.value, 'actual')
    .rows.find(({ type }) => type === 'Campaign true-up');
  if (entry)
    exceptions.push({
      id: entry.journalId,
      label: `Unusual entry from ${entry.counterparty}`,
      description: `${entry.date} · ${entry.journalId}`,
      urgent: true,
      delta: formatValue(entry.reportingAmount, {
        currency: currency.value,
        decimals: 2,
      }),
      cell: { rowId: entry.accountId, periodId: period.id, measure: 'actual' },
      journalId: entry.journalId,
    });
  for (const [id, label, owner, , , initial, entity] of closeSchedule) {
    if (entity && !entityIds.value.includes(entity)) continue;
    if (
      (closeOverrides.value[`${prefs.value.year}:${id}`] ?? initial) !== 'Late'
    )
      continue;
    exceptions.push({
      id: `close:${id}`,
      label: 'Close task is late',
      description: `${label} · ${owner}`,
      urgent: false,
    });
  }
  const variances = rows.value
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
          id: row.id,
          cell: {
            rowId: row.id,
            periodId: period.id,
            measure: 'variance' as const,
          },
          label: row.label,
          amount: Math.abs(cell.variance),
          urgent: Math.abs(cell.variancePercent ?? 0) >= 500,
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
    .slice(0, Math.max(0, 5 - exceptions.length))
    .map(({ rate, ...item }) => ({
      ...item,
      description:
        rate === '—' ? 'Unfavorable variance' : `Unfavorable · ${rate}`,
    }));
  return [...variances, ...exceptions];
});
function reviewIssue(item: ReviewItem) {
  reviewPopover.value?.closeWithFocus();
  if (!item.cell) {
    report.value = 'period-close';
    return;
  }
  revealAccount(item.cell.rowId);
  inspect(item.cell);
  if (item.journalId) detailJournal.value = { id: item.journalId };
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
  detailJournal.value = undefined;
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
  const [rows, regular, pinned] = await Promise.all([
    element.getVisibleSource(),
    visibleStatementColumns(element, 'rgCol'),
    visibleStatementColumns(element, 'colPinEnd'),
  ]);
  const column = cellKey(cell.periodId, cell.measure);
  const pinIndex = pinned.findIndex(({ prop }) => prop === column);
  const colType = pinIndex >= 0 ? 'colPinEnd' : 'rgCol';
  const x =
    pinIndex >= 0 ? pinIndex : regular.findIndex(({ prop }) => prop === column);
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
  if (report.value !== reportId) emit('reportChanged');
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
      visibleStatementColumns(grid, range.colType),
    ]);
    const visibleColumns = columns.slice(
      Math.min(range.x, range.x1),
      Math.max(range.x, range.x1) + 1,
    );
    const clipboard = rows
      .slice(Math.min(range.y, range.y1), Math.max(range.y, range.y1) + 1)
      .map((row) => visibleColumns.map(({ prop }) => row[prop]));
    if (!visibleColumns.length || !rows.length) {
      exportStatus.value = 'Select the report cells to copy.';
      return;
    }
    await navigator.clipboard.writeText(
      serializeDelimitedText(clipboard, '\t'),
    );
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
        visibleRows(rows.value, [], prefs.value.query),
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
  applyWorkflow(new URLSearchParams(location.search).get('workflow'));
}
function applyWorkflow(target: string | null) {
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
async function runPreviewWorkflow(
  target:
    | 'advertising-entries'
    | 'ebitda-bridge'
    | 'advertising-forecast'
    | 'pivot'
    | 'million-ledger'
    | 'export',
) {
  const reports = {
    'advertising-entries': 'profit-loss',
    'ebitda-bridge': 'profit-loss',
    'advertising-forecast': 'budget-forecast',
    pivot: 'pivot-analysis',
    'million-ledger': 'general-ledger',
    export: 'profit-loss',
  } as const;

  detail.value = undefined;
  detailJournal.value = undefined;
  selected.value = undefined;
  chart.value = false;
  bridge.value = false;
  choose(reports[target]);
  await nextTick();
  if (target === 'export') {
    await exportReport('workbook');
  } else if (target === 'advertising-forecast') {
    scenario.value = 'Advertising +15%';
    const rows = model
      .planning({ ...options.value, scenario: 'Base Case', overrides: {} })
      .filter(({ accountId }) => accountId === 'advertising');
    setOverrides(adjustForecast({}, rows, 1500));
  } else {
    applyWorkflow(target);
  }
}
defineExpose({ runPreviewWorkflow });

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
watch(
  overridesByScenario,
  (value) => {
    if (props.syncUrl !== false) writeLocal('planning-overrides', value);
  },
  { deep: true },
);
watch(scenario, (value) => {
  if (props.syncUrl !== false) writeLocal('scenario', value);
});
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
        v-if="highlights.length"
        class="fr-app-header workbook-typography"
        :data-rv-color-scheme="isDark ? 'dark' : 'light'"
      >
        <section class="fr-metrics" aria-label="Report highlights">
          <div
            v-for="item in highlights"
            :key="item.id"
            class="fr-metric-group"
          >
            <UiMetricTile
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
          </div>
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
          borderless
          class="fr-review-menu"
        >
          <div class="fr-menu-content fr-review-actions">
            <p>
              {{ reviewPeriod?.label }} ·
              {{ COMPARISON_LABELS[statementPrefs.comparison] }}
            </p>
            <UiButton
              v-for="item in reviewItems"
              :key="item.id"
              size="compact"
              variant="ghost"
              @click="reviewIssue(item)"
            >
              <span
                class="fr-review-severity"
                :class="{ 'is-urgent': item.urgent }"
                aria-hidden="true"
              />
              <span class="fr-review-label">
                <strong>{{ item.label }}</strong>
                <small>{{ item.description }}</small>
              </span>
              <span v-if="item.delta" class="fr-review-delta">{{
                item.delta
              }}</span>
            </UiButton>
          </div>
        </FinancialPopover>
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
    <div ref="reportCard" class="fr-report-card">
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
        :all-accounts-expanded="!prefs.collapsed.some((id) => parents.has(id))"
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
      >
        <template #summary>
          <div
            v-if="report === 'period-close'"
            ref="closeSummary"
            class="fr-close-summary-slot"
          />
        </template>
        <template #export>
          <FinancialPopover
            label="Export"
            class="fr-export-menu"
            data-fr-keep-grid-range
          >
            <template #control="{ open, toggle }">
              <UiIconButton
                class="fr-search-action"
                size="compact"
                label="Export"
                title="Export"
                :icon="downloadIcon"
                aria-haspopup="dialog"
                :aria-expanded="open"
                @click="toggle"
              />
            </template>
            <div class="fr-menu-content fr-export-actions">
              <UiButton
                class="fr-export-primary"
                size="compact"
                variant="ghost"
                aria-label="Excel workbook"
                :disabled="exportBusy"
                @click="exportReport('workbook')"
              >
                <UiSvgIcon :svg="tableCellsIcon" :size="14" />
                <span class="fr-export-workbook">
                  <strong>Excel workbook</strong>
                  <small
                    >Profit &amp; Loss, Balance Sheet, Cash Flow, Budget
                    Comparison, and Supporting Details</small
                  >
                </span>
              </UiButton>
              <div class="fr-export-formats">
                <UiButton
                  size="compact"
                  variant="ghost"
                  :disabled="exportBusy"
                  @click="exportReport('grid')"
                >
                  <span>Current report</span>
                  <small>.xlsx</small>
                </UiButton>
                <UiButton
                  size="compact"
                  variant="ghost"
                  @click="copyStatementSelection"
                >
                  <span>Copy selection</span>
                  <small aria-hidden="true">Full values</small>
                </UiButton>
                <UiButton
                  size="compact"
                  variant="ghost"
                  :disabled="exportBusy"
                  @click="exportReport('csv')"
                >
                  <span>Filtered data</span>
                  <small>.csv</small>
                </UiButton>
              </div>
              <p class="fr-export-format">
                Exports use full numeric values. Excel retains number formats.
              </p>
            </div>
          </FinancialPopover>
        </template>
      </ReportToolbar>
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
                  <span>FY{{ prefs.year }}</span>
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
              </div>
              <UiButton
                v-if="compact && contextCell"
                class="fr-mobile-inspect"
                size="compact"
                variant="ghost"
                data-fr-keep-grid-range
                @click="inspect(contextCell, $event)"
                >Inspect value</UiButton
              >
              <component
                :is="compact ? FinancialPopover : 'div'"
                v-bind="
                  compact ? { label: 'Report actions', borderless: true } : {}
                "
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
                    v-if="quarters.length"
                    :model-value="narrowPeriod ?? ''"
                    :source="[
                      { value: '', label: 'Period groups' },
                      ...quarters.map(({ id, label }) => ({
                        value: id,
                        label: label + ' months',
                      })),
                    ]"
                    label="Expand period into months"
                    :borderless="!compact"
                    @update:model-value="selectPeriodExpansion"
                  />
                  <UiButton
                    v-if="!compact"
                    size="compact"
                    variant="ghost"
                    :disabled="!contextCell"
                    @click="inspect(contextCell, $event)"
                    >Inspect value</UiButton
                  >
                  <UiButton
                    size="compact"
                    variant="ghost"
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
                    variant="ghost"
                    :aria-expanded="bridge"
                    @click="
                      bridge = !bridge;
                      chart = false;
                      detail = undefined;
                    "
                  >
                    {{ bridgeTitle }}
                  </UiButton>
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
                :row-size="compact ? 34 : 24"
                hide-attribution
                readonly
                range
                resize
                @afterfocus="focus"
                @beforefocuslost="beforeFocusLost"
                @aftercolumnresize="resize"
                @column-expand="periodExpansionChanged($event, true)"
                @column-collapse="periodExpansionChanged($event, false)"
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
              :initial-journal="detailJournal"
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
          v-model:overrides="closeOverrides"
          :dark="isDark"
          :entities="entityIds"
          :year="prefs.year"
          :summary-target="closeSummary"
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
