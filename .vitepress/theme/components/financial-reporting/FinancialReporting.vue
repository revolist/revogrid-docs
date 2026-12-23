<script setup lang="ts">
import {
  computed,
  defineAsyncComponent,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue';
import { useData } from 'vitepress';
import RevoGrid from '@revolist/vue3-datagrid';
import { Button as UiButton } from '@revolist/ui/vue';
import type { ColumnRegular, FocusAfterRenderEvent } from '@revolist/revogrid';
import { ExportExcelPlugin } from '@revolist/revogrid-pro';
import { hasAnalyticsConsent } from '../../analyticsConsent';
import { trackSiteAnalytics } from '../../siteAnalytics';
import Icon from '../../home-v2/FontAwesomeSvgIcon.vue';
import {
  ACTUAL_THROUGH,
  createFinancialModel,
  ENTITIES,
  makePeriods,
  SCENARIOS,
  type Currency,
  type ReportOptions,
  type ReportPeriod,
} from './finance';
import ReportToolbar from './ReportToolbar.vue';
import StatementDetails from './StatementDetails.vue';
import {
  cellKey,
  financialFormat,
  fromCell,
  gridRows,
  measureLabel,
  statementColumns,
  visibleRows,
  type StatementCell,
} from './statement-grid';
import {
  REPORTS,
  readLocal,
  useReportState,
  writeLocal,
  type ReportId,
  type StatementId,
} from './report-state';
import '@revolist/ui/styles.css';
import './financial-reporting.css';

const Planning = defineAsyncComponent(() => import('./PlanningWorkspace.vue'));
const Pivot = defineAsyncComponent(() => import('./PivotWorkspace.vue'));
const Ledger = defineAsyncComponent(() => import('./LedgerWorkspace.vue'));
const Chart = defineAsyncComponent(() => import('./StatementChart.vue'));
const { isDark } = useData();
const model = createFinancialModel();
const state = useReportState();
const { report, preferences: prefs, viewNames } = state;
const root = ref<HTMLElement>();
const statementGrid = ref<{ $el: HTMLRevoGridElement }>();
const gridApi = computed(() => statementGrid.value?.$el);
const chart = ref(false);
const detail = ref<StatementCell>();
const selected = ref<StatementCell>();
const built = ref(false);
const fullscreen = ref(false);
const exportBusy = ref(false);
const exportStatus = ref('');
const viewStatus = ref('');
const scenario = ref('Base Case');
const overridesByScenario = ref<Record<string, Record<string, number>>>({});
const narrowPeriod = ref<string>();
const viewportWidth = ref(
  typeof window === 'undefined' ? 1440 : window.innerWidth,
);
const scenarioNames = computed(() => [
  ...new Set([...SCENARIOS, ...Object.keys(overridesByScenario.value)]),
]);
const plugins = [ExportExcelPlugin];

const reportTitle = computed(
  () => REPORTS.find(([id]) => id === report.value)?.[1] ?? 'Profit & Loss',
);
const statement = computed(() =>
  ['profit-loss', 'balance-sheet', 'cash-flow'].includes(report.value),
);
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
  comparison: prefs.value.comparison,
  scenario: scenario.value,
  overrides: overridesByScenario.value[scenario.value],
}));
const reportingPeriods = computed(() =>
  makePeriods(prefs.value.mode, prefs.value.year),
);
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
const periods = computed(() => {
  const expanded = reportingPeriods.value.find(
    (period) => period.id === narrowPeriod.value,
  );
  if (!expanded) return reportingPeriods.value;
  return makePeriods('monthly', prefs.value.year).filter(
    (period) => period.start >= expanded.start && period.end <= expanded.end,
  );
});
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
const detailRow = computed(
  () => detail.value && byId.value.get(detail.value.rowId),
);
const detailPeriod = computed(
  () =>
    detail.value &&
    periods.value.find((period) => period.id === detail.value?.periodId),
);
const forecast = (period: ReportPeriod) => period.end > ACTUAL_THROUGH;
const columns = computed(() =>
  statementColumns({
    periods: periods.value,
    prefs: { ...prefs.value },
    currency: currency.value,
    parents: parents.value,
    toggle: toggleAccount,
    inspect,
    forecast,
    viewportWidth: viewportWidth.value,
  }),
);
const highlights = computed(() => {
  const ids =
    report.value === 'balance-sheet'
      ? ['total-assets', 'total-liabilities', 'total-equity']
      : report.value === 'cash-flow'
        ? ['opening-cash', 'net-cash-movement', 'closing-cash']
        : ['revenue', 'gross-margin', 'ebitda', 'net-income'];
  const period =
    periods.value.find((item) => item.id === 'ytd') ?? periods.value.at(-1);
  if (!period) return [];
  return ids.flatMap((id) => {
    const row = byId.value.get(id);
    return row
      ? [
          {
            id,
            label: row.label,
            value: financialFormat(
              row,
              period.id,
              'actual',
              prefs.value,
              currency.value,
            ),
            period: period.label,
          },
        ]
      : [];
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
const chartSeries = computed(() =>
  periods.value.flatMap((period) =>
    (['actual', 'comparison', 'variance'] as const)
      .filter((measure) => !prefs.value.hidden.includes(measure))
      .map((measure) => ({
        prop: cellKey(period.id, measure),
        label: `${period.label} ${measureLabel(measure, prefs.value, forecast(period))}`,
      })),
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
function inspect(cell?: StatementCell) {
  if (!cell) return;
  detail.value = cell;
  track('drill_down_opened');
}
async function closeDetails() {
  const cell = detail.value;
  detail.value = undefined;
  const element = gridApi.value;
  if (!cell || !element) return;
  await nextTick();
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
  viewStatus.value = state.saveView(name)
    ? 'View saved on this browser.'
    : 'Use a name different from the preset names.';
}
function setOverrides(value: Record<string, number>) {
  overridesByScenario.value = {
    ...overridesByScenario.value,
    [scenario.value]: value,
  };
  track('forecast_edited');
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
        periods: periods.value,
        currency: currency.value,
      });
    } else exportCsv(rows.value, periods.value, prefs.value);
    exportStatus.value = 'Download ready.';
    track(type === 'csv' ? 'csv_export_completed' : 'excel_export_completed');
  } catch (error) {
    exportStatus.value =
      error instanceof Error ? error.message : 'The download failed.';
  } finally {
    exportBusy.value = false;
  }
}
function syncViewport() {
  viewportWidth.value = window.innerWidth;
}
function syncFullscreen() {
  fullscreen.value = document.fullscreenElement === root.value;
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
    chart.value = false;
  },
);
watch(overridesByScenario, (value) => writeLocal('planning-overrides', value), {
  deep: true,
});
watch(scenario, (value) => writeLocal('scenario', value));
onMounted(() => {
  overridesByScenario.value = readLocal('planning-overrides', {});
  scenario.value = readLocal('scenario', 'Base Case');
  window.addEventListener('popstate', state.syncReport);
  window.addEventListener('resize', syncViewport);
  document.addEventListener('fullscreenchange', syncFullscreen);
  track('showcase_opened');
});
onBeforeUnmount(() => {
  window.removeEventListener('popstate', state.syncReport);
  window.removeEventListener('resize', syncViewport);
  document.removeEventListener('fullscreenchange', syncFullscreen);
});
</script>

<template>
  <main
    ref="root"
    class="fr-app"
    :class="{ 'fr-app--full': fullscreen }"
    aria-label="Meridian Group Financial Reporting"
  >
    <header class="fr-app-header">
      <div class="fr-brand">
        <span class="fr-brand-mark" aria-hidden="true">M</span>
        <div>
          <p>Meridian Group</p>
          <h1>Financial Reporting</h1>
        </div>
      </div>
      <div class="fr-header-actions">
        <UiButton size="compact" :aria-expanded="built" @click="built = !built"
          ><Icon name="code" /> How it’s built</UiButton
        >
        <UiButton size="compact" @click="toggleFullscreen"
          ><Icon name="expand" />
          {{ fullscreen ? 'Exit fullscreen' : 'Open fullscreen' }}</UiButton
        >
        <a class="fr-trial" href="/trial" @click="track('trial_clicked')"
          >Start free trial <Icon name="arrowRight"
        /></a>
      </div>
    </header>
    <nav class="fr-tabs vp-raw" aria-label="Financial reports">
      <a
        v-for="[id, label] in REPORTS"
        :key="id"
        :href="`?report=${id}`"
        :aria-current="id === report ? 'page' : undefined"
        @click.exact.prevent="choose(id)"
        >{{ label }}</a
      >
    </nav>
    <section v-if="built" class="fr-built" aria-label="How it’s built">
      <div>
        <strong>{{ reportTitle }}</strong>
        <p v-if="statement">
          RevoGrid handles pinned columns, grouped headers, selection, and
          virtualization. The application computes statements, currency
          translation, variance rules and journal reconciliation.
          Current-statement XLSX uses RevoGrid Pro’s Excel plugin.
        </p>
        <p v-else-if="report === 'budget-forecast'">
          RevoGrid handles spreadsheet input. The planning model stores scenario
          assumptions by account, entity and month and recalculates forecast
          statements.
        </p>
        <p v-else-if="report === 'pivot-analysis'">
          RevoGrid Pivot groups and aggregates financial facts derived from the
          reporting model.
        </p>
        <p v-else>
          The General Ledger uses virtual grid rendering and bounded data
          access. The posted ledger reconciles to the statements.
        </p>
      </div>
      <div class="fr-built-links">
        <a href="/demo/financial-reporting">Implementation guide</a>
        <a
          href="https://github.com/revolist/revogrid-docs/tree/main/.vitepress/theme/components/financial-reporting"
          >View source</a
        >
        <a href="/guide/">View documentation</a
        ><a
          href="mailto:contact@revolist.eu?subject=RevoGrid%20enterprise%20review"
          @click="track('sales_clicked')"
          >Contact sales</a
        >
      </div>
    </section>
    <ReportToolbar
      v-model="prefs"
      :view-names="viewNames"
      :statement="statement"
      :fixed-planning="report === 'budget-forecast'"
      :status="viewStatus"
      :scenario="scenario"
      :scenario-names="scenarioNames"
      @scenario="scenario = $event"
      @apply="state.applyView"
      @save="saveView"
      @reset="state.reset"
      @expand="expand"
    />
    <template v-if="statement">
      <section
        v-if="highlights.length"
        class="fr-metrics"
        aria-label="Report highlights"
      >
        <div v-for="item in highlights" :key="item.id" class="fr-metric">
          <span>{{ item.label }}</span><strong>{{ item.value }}</strong
          ><small>{{ item.period }}</small>
        </div>
      </section>
      <div class="fr-workspace">
        <section class="fr-statement" :aria-label="reportTitle">
          <header class="fr-statement-header">
            <div class="fr-statement-title">
              <h2>{{ reportTitle }}</h2>
              <span
                >{{ currency }} · {{ prefs.scale }} · FY{{ prefs.year }}</span
              >
            </div>
            <div class="fr-actions">
              <label
                v-if="prefs.mode === 'quarterly' && report === 'profit-loss'"
                class="fr-field fr-month-picker"
              >
                <select
                  v-model="narrowPeriod"
                  aria-label="Expand period into months"
                >
                  <option :value="undefined">Period groups</option>
                  <option
                    v-for="period in reportingPeriods"
                    :key="period.id"
                    :value="period.id"
                  >
                    {{ period.label }} months
                  </option>
                </select>
              </label>
              <UiButton
                size="compact"
                :disabled="!selected"
                @click="inspect(selected)"
                >Inspect value</UiButton
              >
              <span @mouseup.prevent @touchend.prevent>
                <UiButton
                  size="compact"
                  :disabled="!selected && !chart"
                  :aria-expanded="chart"
                  @click="
                    chart = !chart;
                    if (chart) track('chart_created');
                  "
                  ><Icon name="chartColumn" /> Chart</UiButton
                >
              </span>
              <details class="fr-menu fr-export-menu">
                <summary><Icon name="arrowDown" /> Export</summary>
                <div class="fr-popover">
                  <UiButton
                    size="compact"
                    :disabled="exportBusy"
                    @click="exportReport('grid')"
                    >Visible statement (.xlsx)</UiButton
                  >
                  <UiButton
                    size="compact"
                    :disabled="exportBusy"
                    @click="exportReport('workbook')"
                    >Financial workbook (.xlsx)</UiButton
                  >
                  <UiButton
                    size="compact"
                    :disabled="exportBusy"
                    @click="exportReport('csv')"
                    >Full statement (.csv)</UiButton
                  >
                </div>
              </details>
            </div>
          </header>
          <div class="fr-grid-area">
            <RevoGrid
              v-if="visible.length"
              ref="statementGrid"
              :source="source"
              :columns="columns"
              :plugins="plugins"
              :theme="isDark ? 'darkCompact' : 'compact'"
              :row-size="32"
              hide-attribution
              readonly
              range
              resize
              @afterfocus="focus"
              @aftercolumnresize="resize"
            />
            <p v-else role="status" class="fr-empty">
              No accounts match your search.
            </p>
          </div>
          <Chart
            v-if="chart && gridApi"
            :grid="gridApi"
            :series="chartSeries"
            :dark="isDark"
            @close="chart = false"
          />
        </section>
        <StatementDetails
          v-if="detail && detailRow && detailPeriod"
          :row="detailRow"
          :period="detailPeriod"
          :measure="detail.measure"
          :model="model"
          :view="report as StatementId"
          :options="options"
          :prefs="prefs"
          :currency="currency"
          :dark="isDark"
          @close="closeDetails"
        />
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
        :model="model"
        :options="options"
        :dark="isDark"
        :period="periodScope"
      />
      <Ledger
        v-else
        :model="model"
        :options="options"
        :dark="isDark"
        :period="periodScope"
      />
    </div>
  </main>
</template>
