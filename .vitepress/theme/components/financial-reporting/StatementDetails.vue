<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { useElementSize } from '@vueuse/core';
import RevoGrid from '@revolist/vue3-datagrid';
import {
  chevronDownIcon,
  closeIcon,
  ColumnStretchPlugin,
  renderCellAction,
  renderVisualCell,
} from '@revolist/revogrid-pro';
import {
  Badge as UiBadge,
  Button as UiButton,
  IconButton as UiIconButton,
  ProgressBar as UiProgressBar,
  ResizeHandle as UiResizeHandle,
  SegmentedControl as UiSegmentedControl,
  SvgIcon as UiSvgIcon,
  TextInput as UiTextInput,
} from '@revolist/ui/vue';
import type { ColumnRegular } from '@revolist/revogrid';
import FinancialSelect from './FinancialSelect.vue';
import StatementTrend from './StatementTrend.vue';
import {
  ENTITIES,
  balanceSheetPeriods,
  formatValue,
  type Currency,
  type LedgerRow,
  type createFinancialModel,
  type ReportOptions,
  type ReportPeriod,
  type ReportRow,
} from './finance';
import { explainStatement, rankVarianceDrivers } from './finance/explanation';
import { comparisonPeriod } from './finance/periods';
import type { Measure, Preferences, StatementId } from './report-state';
import { financialFormat, measureLabel } from './statement-grid';

const props = defineProps<{
  model: ReturnType<typeof createFinancialModel>;
  row: ReportRow;
  rows: readonly ReportRow[];
  period: ReportPeriod;
  measure: Measure;
  options: ReportOptions;
  prefs: Preferences;
  currency: Currency;
  dark: boolean;
  compact: boolean;
  view: StatementId;
  initialJournal?: { id: string };
}>();
const emit = defineEmits<{
  close: [];
  navigate: [rowId: string, measure: Measure];
  scopeEntity: [entityId: string];
}>();
const query = ref('');
const department = ref('');
const groupingOptions = [
  { value: 'department', label: 'Department' },
  { value: 'vendor', label: 'Vendor' },
  { value: 'country', label: 'Country' },
] as const;
type PostingGroup = (typeof groupingOptions)[number]['value'];
const groupBy = ref<PostingGroup>('vendor');
const groupFilter = ref('');
const postingLayout = ref<HTMLElement>();
const { width: postingLayoutWidth } = useElementSize(postingLayout);
const preferredPostingPaneWidth = ref<number>();
const postingPaneMinimum = 210;
const postingPaneMaximum = computed(() =>
  Math.max(
    postingPaneMinimum,
    Math.min(440, Math.floor(postingLayoutWidth.value) - 240),
  ),
);
const postingPaneWidth = computed(() =>
  Math.min(
    postingPaneMaximum.value,
    preferredPostingPaneWidth.value ??
      Math.max(
        postingPaneMinimum,
        Math.min(255, Math.round(postingLayoutWidth.value * 0.2)),
      ),
  ),
);
const entityCountries = new Map(
  ENTITIES.map(({ id, country }) => [id, country]),
);
function groupName(row: LedgerRow, group: PostingGroup) {
  if (group === 'department') return row.department;
  if (group === 'country')
    return (
      entityCountries.get(row.entity as (typeof ENTITIES)[number]['id']) ??
      row.entity
    );
  return row.counterparty;
}
const journal = ref('');
const journalTrigger = ref<HTMLElement>();
const journalPanel = ref<HTMLElement>();
const basis = ref<'actual' | 'comparison'>('actual');

watch(
  basis,
  () => {
    journal.value = '';
    groupFilter.value = '';
  },
  { flush: 'sync' },
);
const panel = ref<HTMLElement>();
const isDelta = computed(
  () => props.measure === 'variance' || props.measure === 'variancePercent',
);
watch(
  () => [props.row.id, props.period.id, props.measure, props.initialJournal],
  () => {
    basis.value = props.measure === 'comparison' ? 'comparison' : 'actual';
    journal.value = props.initialJournal?.id ?? '';
    query.value = '';
    department.value = '';
    groupFilter.value = '';
  },
  { immediate: true },
);
watch(panel, async () => {
  await nextTick();
  (journalPanel.value ?? panel.value)?.focus();
});
const details = computed(() =>
  props.model.drill(
    props.row.id,
    props.period,
    props.options,
    basis.value,
    props.view,
  ),
);
const comparisonDate = computed(() => {
  if (props.view !== 'balance-sheet' || basis.value !== 'comparison') return;
  const period = comparisonPeriod(
    props.period,
    props.options.comparison ?? 'previous-period',
    props.view,
  );
  return balanceSheetPeriods([period])[0].label;
});
const journalRows = computed(() =>
  journal.value
    ? props.model
        .ledger({ currency: props.currency })
        .filter((entry) => entry.journalId === journal.value)
    : [],
);
const journalSummary = computed(() => {
  const [first] = journalRows.value;
  if (!first) return;
  let debits = 0;
  let credits = 0;
  for (const { reportingAmount } of journalRows.value) {
    if (reportingAmount >= 0) debits += reportingAmount;
    else credits -= reportingAmount;
  }
  return { first, debits, credits };
});

async function closeJournal() {
  journal.value = '';
  await nextTick();
  const target = journalTrigger.value?.isConnected
    ? journalTrigger.value
    : panel.value;
  target?.focus();
}

function navigate(rowId: string, measure: Measure) {
  emit('navigate', rowId, measure);
  void nextTick(() => panel.value?.focus({ preventScroll: true }));
}
const departments = computed(() =>
  [...new Set(details.value.rows.map((row) => row.department))].sort(),
);
const groups = computed(() => {
  const values = new Map<string, number>();
  for (const row of details.value.rows) {
    const name = groupName(row, groupBy.value);
    values.set(name, (values.get(name) ?? 0) + row.reportingAmount);
  }
  return [...values].sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
});
const matches = computed(() => {
  const needle = query.value.trim().toLocaleLowerCase();
  return details.value.rows.filter(
    (row) =>
      (!department.value || row.department === department.value) &&
      (!groupFilter.value ||
        groupName(row, groupBy.value) === groupFilter.value) &&
      (!needle ||
        [row.counterparty, row.description, row.reference, row.journalId].some(
          (value) => String(value).toLocaleLowerCase().includes(needle),
        )),
  );
});
watch(matches, (postings) => {
  if (
    journal.value &&
    !postings.some(({ journalId }) => journalId === journal.value)
  )
    journal.value = '';
});
const signedAmount = (
  value: number | null,
  kind: 'money' | 'percent' | 'points' = 'money',
) =>
  formatValue(value, {
    currency: props.currency,
    scale: 'units',
    decimals: 2,
    kind,
  });
const filteredTotal = computed(() =>
  matches.value.reduce((sum, row) => sum + row.reportingAmount, 0),
);
const postingDifference = computed(() => {
  const { rows, total, opening } = details.value;
  if (!rows.length || total === null) return null;
  const movement = rows.reduce((sum, row) => sum + row.reportingAmount, 0);
  return total - (opening ?? 0) - movement;
});
const displayedValue = computed(() =>
  financialFormat(
    props.row,
    props.period.id,
    props.measure,
    { ...props.prefs, scale: 'units', decimals: 2 },
    props.currency,
  ),
);
const forecast = computed(
  () => props.row.cells[props.period.id]?.basis === 'forecast',
);
const basisNames = computed(() => ({
  actual: measureLabel('actual', props.prefs, forecast.value, props.view),
  comparison: measureLabel(
    'comparison',
    props.prefs,
    forecast.value,
    props.view,
  ),
}));
const explanation = computed(() =>
  explainStatement(
    props.view,
    props.rows,
    props.row,
    props.period.id,
    props.measure,
    basisNames.value,
  ),
);
const drivers = computed(() => {
  if (!isDelta.value || props.row.kind === 'ratio') return [];
  if (explanation.value.drivers.length) return explanation.value.drivers;
  const variance = props.row.cells[props.period.id]?.variance;
  if (variance == null || props.row.kind !== 'account') return [];
  const entities = ENTITIES.filter(
    ({ id, region }) =>
      (!props.options.entities?.length ||
        props.options.entities.includes(id)) &&
      (!props.options.regions?.length ||
        props.options.regions.includes(region)),
  );
  if (entities.length < 2) return [];
  return rankVarianceDrivers(
    entities.flatMap(({ id, name }) => {
      const entityRow = props.model
        .report(props.view, [props.period], {
          ...props.options,
          entities: [id],
        })
        .find(({ id }) => id === props.row.id);
      const value = entityRow?.cells[props.period.id]?.variance;
      return value == null ? [] : [{ label: name, value, entityId: id }];
    }),
    variance,
  );
});
const largestDriver = computed(() =>
  Math.max(1, ...drivers.value.map(({ value }) => Math.abs(value))),
);
const percentDenominator = computed(() => {
  if (props.measure !== 'variancePercent' || props.row.kind === 'ratio')
    return undefined;
  const comparison = props.row.cells[props.period.id]?.comparison;
  return comparison == null ? null : Math.abs(comparison);
});
const trend = computed(() =>
  explanation.value.operands.length > 0
    ? props.model.statementTrend(
        props.view,
        props.row.id,
        props.period,
        props.options,
      )
    : [],
);
const showTrend = computed(() =>
  trend.value.some(
    ({ actual, comparison }) => actual != null || comparison != null,
  ),
);
async function openJournal(id: string, event: MouseEvent) {
  journalTrigger.value = event.currentTarget as HTMLElement;
  journal.value = id;
  await nextTick();
  journalPanel.value?.focus();
}

const reportingAmountColumn: ColumnRegular = {
  prop: 'reportingAmount',
  name: 'Reporting amount',
  size: 145,
  sortable: true,
  cellTemplate: (h, { model }) =>
    renderVisualCell(h, {
      kind: 'text',
      className: 'fr-number',
      text: signedAmount(model.reportingAmount),
    }),
};

const journalColumns: ColumnRegular[] = [
  { prop: 'date', name: 'Date', size: 103, sortable: true },
  {
    prop: 'journalId',
    name: 'Journal entry',
    size: 144,
    sortable: true,
    cellTemplate: (h, { model }) =>
      renderCellAction(h, {
        label: model.journalId,
        text: model.journalId,
        className: 'rv-btn-link fr-journal-link',
        onActivate: (event) => openJournal(model.journalId, event),
      }),
  },
  { prop: 'entity', name: 'Entity', size: 112, sortable: true },
  { prop: 'department', name: 'Department', size: 145, sortable: true },
  { prop: 'account', name: 'Account', size: 170 },
  {
    prop: 'counterparty',
    name: 'Vendor / customer',
    size: 164,
    sortable: true,
  },
  { prop: 'description', name: 'Description', size: 206 },
  { prop: 'currency', name: 'Currency', size: 92 },
  {
    prop: 'localAmount',
    name: 'Local amount',
    size: 125,
    sortable: true,
    cellTemplate: (h, { model }) =>
      renderVisualCell(h, {
        kind: 'text',
        className: 'fr-number',
        text: formatValue(model.localAmount, {
          currency: model.currency,
          scale: 'units',
          decimals: 2,
        }),
      }),
  },
  reportingAmountColumn,
  { prop: 'costCenter', name: 'Cost center', size: 110 },
  { prop: 'type', name: 'Transaction type', size: 143 },
  { prop: 'reference', name: 'Reference', size: 128 },
];
const mobilePostingColumns: ColumnRegular[] = [
  {
    prop: 'date',
    name: 'Date',
    size: 98,
    sortable: true,
    cellTemplate: (h, { model }) =>
      renderCellAction(h, {
        label: `${model.date} · Open journal ${model.journalId}`,
        text: model.date,
        className: 'rv-btn-link fr-journal-link',
        onActivate: (event) => openJournal(model.journalId, event),
      }),
  },
  { prop: 'counterparty', name: 'Vendor', size: 110, sortable: true },
  {
    ...reportingAmountColumn,
    name: 'Amount',
    size: 104,
  },
];
const compactPostingPlugins = [ColumnStretchPlugin];
const compactVendorColumn = 1;
const desktopPostingPlugins: typeof compactPostingPlugins = [];
</script>

<template>
  <aside
    ref="panel"
    class="fr-inspector"
    tabindex="-1"
    aria-label="Financial value details"
    @keydown.esc.stop="emit('close')"
  >
    <header class="fr-inspector-header">
      <div class="fr-detail-heading">
        <h2 v-if="compact">{{ row.label }}</h2>
        <nav
          v-if="!compact || explanation.ancestors.length"
          class="fr-detail-path"
          aria-label="Path to this value"
        >
          <template
            v-for="(ancestor, index) in explanation.ancestors"
            :key="ancestor.id"
          >
            <UiButton
              size="compact"
              variant="link"
              @click="navigate(ancestor.id, measure)"
              >{{ ancestor.label }}</UiButton
            >
            <UiSvgIcon
              v-if="!compact || index < explanation.ancestors.length - 1"
              className="fr-detail-chevron"
              :svg="chevronDownIcon"
              :size="9"
            />
          </template>
          <h2 v-if="!compact" aria-current="location">{{ row.label }}</h2>
        </nav>
        <p>
          {{ period.label }} ·
          {{
            measureLabel(
              measure,
              prefs,
              row.cells[period.id]?.basis === 'forecast',
              view,
            )
          }}
        </p>
      </div>
      <UiBadge
        v-if="postingDifference !== null && !compact"
        class="fr-posting-reconciliation"
        :variant="postingDifference === 0 ? 'accent' : 'neutral'"
        shape="rounded"
      >
        {{ postingDifference === 0 ? 'Reconciled:' : 'Check:' }}
        {{ details.rows.length.toLocaleString() }} postings, difference
        {{ signedAmount(postingDifference) }}
      </UiBadge>
      <UiIconButton
        class="fr-inspector-close"
        size="compact"
        variant="ghost"
        label="Close details"
        title="Close details"
        @click="emit('close')"
        ><UiSvgIcon :svg="closeIcon" :size="11"
      /></UiIconButton>
    </header>
    <div class="fr-inspector-content">
      <div class="fr-inspector-balances">
        <p class="fr-inspector-value">{{ displayedValue }}</p>
        <p v-if="comparisonDate">Comparison balance {{ comparisonDate }}</p>
        <p v-if="details.opening !== undefined">
          Opening balance {{ signedAmount(details.opening) }}
        </p>
      </div>
      <div
        v-if="explanation.operands.length"
        class="fr-explanation-layout"
        :class="{ 'fr-explanation-with-trend': showTrend }"
      >
        <section class="fr-explanation">
          <h3>Calculation breakdown</h3>
          <div
            class="fr-equation"
            role="group"
            aria-label="Calculation equation"
          >
            <span
              v-if="percentDenominator !== undefined"
              class="fr-equation-operator"
              >(</span
            >
            <template
              v-for="operand in explanation.operands"
              :key="operand.label"
            >
              <span v-if="operand.operator" class="fr-equation-operator">{{
                operand.operator
              }}</span>
              <UiButton
                v-if="operand.rowId || operand.basis"
                size="compact"
                :aria-pressed="
                  operand.basis ? basis === operand.basis : undefined
                "
                @click="
                  operand.basis
                    ? (basis = operand.basis)
                    : navigate(operand.rowId!, measure)
                "
              >
                <span class="fr-equation-tile">
                  <span>{{ operand.label }}</span>
                  <strong>{{
                    signedAmount(operand.value, operand.kind)
                  }}</strong>
                </span>
              </UiButton>
              <span v-else class="fr-equation-tile fr-equation-result">
                <span>{{ operand.label }}</span>
                <strong>{{ signedAmount(operand.value, operand.kind) }}</strong>
              </span>
            </template>
            <template v-if="percentDenominator !== undefined">
              <span class="fr-equation-operator">) ÷</span>
              <span class="fr-equation-tile fr-equation-result">
                <span>Absolute comparison</span>
                <strong>{{ signedAmount(percentDenominator) }}</strong>
              </span>
            </template>
            <span class="fr-equation-operator">=</span>
            <span
              class="fr-equation-tile fr-equation-result"
              :class="{
                'fr-equation-up':
                  isDelta && row.cells[period.id]?.favorable === true,
                'fr-equation-down':
                  isDelta && row.cells[period.id]?.favorable === false,
              }"
            >
              <span>{{
                isDelta
                  ? measureLabel(measure, prefs, forecast, view)
                  : row.label
              }}</span>
              <strong>{{ displayedValue }}</strong>
            </span>
          </div>
          <section
            v-if="drivers.length"
            class="fr-variance-drivers"
            aria-label="What drives it"
          >
            <h3>What drives it</h3>
            <component
              :is="driver.rowId || driver.entityId ? UiButton : 'div'"
              v-for="driver in drivers"
              :key="driver.label"
              class="fr-variance-driver"
              v-bind="
                driver.rowId || driver.entityId
                  ? { variant: 'ghost', size: 'compact' }
                  : {}
              "
              @click="
                driver.rowId
                  ? navigate(driver.rowId, 'variance')
                  : driver.entityId && emit('scopeEntity', driver.entityId)
              "
            >
              <span class="fr-variance-driver-content">
                <span>{{ driver.label }}</span>
                <UiProgressBar
                  className="fr-driver-progress"
                  :class="{
                    'fr-driver-unfavorable':
                      row.polarity === 'higher'
                        ? driver.value < 0
                        : row.polarity === 'lower' && driver.value > 0,
                  }"
                  :value="Math.abs(driver.value)"
                  :max="largestDriver"
                  aria-hidden="true"
                />
                <strong>{{ signedAmount(driver.value) }}</strong>
              </span>
            </component>
          </section>
        </section>
        <StatementTrend
          v-if="showTrend"
          :points="trend"
          :actual-label="forecast ? 'Actual / forecast' : basisNames.actual"
          :comparison-label="basisNames.comparison"
          :unit="row.kind === 'ratio' ? '%' : currency"
          :dark="dark"
        />
      </div>
      <template v-else-if="details.breakdown.length">
        <h3>Calculation breakdown</h3>
        <dl class="fr-breakdown">
          <template v-for="(line, index) in details.breakdown" :key="index"
            ><dt>{{ line.label }}</dt>
            <dd>{{ signedAmount(line.value) }}</dd></template
          >
        </dl>
      </template>
      <div v-if="details.rows.length" class="fr-posting-toolbar">
        <div class="fr-drill-controls">
          <UiTextInput
            :value="query"
            :on-value-change="(value) => (query = value)"
            aria-label="Vendor, reference or journal"
            placeholder="Search transactions"
          />
          <FinancialSelect
            v-model="department"
            label="Department"
            borderless
            :source="[
              { value: '', label: 'All departments' },
              ...departments.map((value) => ({ value, label: value })),
            ]"
          />
        </div>
        <p v-if="journal" role="status">
          Journal {{ journal }} · {{ journalRows.length }} posting lines
        </p>
        <p v-else role="status">
          {{ matches.length.toLocaleString() }} of
          {{ details.rows.length.toLocaleString() }} postings ·
          {{
            query || department || groupFilter
              ? 'Filtered movement'
              : 'Statement movement'
          }}
          {{ signedAmount(filteredTotal) }}
        </p>
      </div>
      <p v-if="!details.rows.length && !details.breakdown.length">
        No posted transactions for this value and reporting context.
      </p>
    </div>
    <div
      v-if="details.rows.length || matches.length"
      ref="postingLayout"
      class="fr-inspector-layout"
      :style="{ '--fr-posting-pane-width': `${postingPaneWidth}px` }"
    >
      <section
        v-if="groups.length && !journalSummary"
        class="fr-drill-groups"
        aria-label="Posting breakdown"
      >
        <UiSegmentedControl
          className="fr-drill-grouping"
          :value="groupBy"
          :options="[...groupingOptions]"
          aria-label="Group postings by"
          role="group"
          @change="
            groupBy = $event as PostingGroup;
            groupFilter = '';
          "
        />
        <UiButton
          v-for="[name, amount] in groups"
          :key="name"
          class="fr-drill-group"
          size="compact"
          variant="ghost"
          :aria-pressed="groupFilter === name"
          @click="groupFilter = groupFilter === name ? '' : name"
        >
          <span class="fr-drill-group-name" :title="name">{{ name }}</span>
          <span class="fr-drill-group-amount">{{ signedAmount(amount) }}</span>
        </UiButton>
      </section>
      <section
        v-if="journalSummary"
        ref="journalPanel"
        class="fr-drill-groups fr-journal-summary"
        aria-label="Selected journal"
        tabindex="-1"
        @keydown.esc.prevent.stop="closeJournal"
      >
        <UiButton size="compact" variant="link" @click="closeJournal">
          Back to transactions
        </UiButton>
        <h3>{{ journal }}</h3>
        <p>
          {{ journalSummary.first.date }} ·
          {{ journalSummary.first.counterparty }}
        </p>
        <dl class="fr-journal-lines">
          <div v-for="line in journalRows" :key="line.id">
            <dt>{{ line.account }}</dt>
            <dd>
              <span>{{ line.reportingAmount < 0 ? 'Credit' : 'Debit' }}</span>
              <strong>{{
                signedAmount(Math.abs(line.reportingAmount))
              }}</strong>
            </dd>
          </div>
        </dl>
        <p
          class="fr-journal-reconciliation"
          :class="{
            'fr-journal-out-of-balance':
              journalSummary.debits !== journalSummary.credits,
          }"
        >
          {{
            journalSummary.debits === journalSummary.credits
              ? 'Debits equal credits'
              : 'Journal out of balance'
          }}
        </p>
        <p>
          {{ journalSummary.first.description }}<br />
          {{ journalSummary.first.entityName }} ·
          {{ journalSummary.first.costCenter }}<br />
          Local amount
          {{
            formatValue(Math.abs(journalSummary.first.localAmount), {
              currency: journalSummary.first.currency,
              decimals: 2,
            })
          }}<br />
          {{ journalSummary.first.reference }}
        </p>
      </section>
      <UiResizeHandle
        v-if="!compact && matches.length && (groups.length || journalSummary)"
        :label="
          journalSummary ? 'Resize journal summary' : 'Resize posting breakdown'
        "
        :value="postingPaneWidth"
        :min="postingPaneMinimum"
        :max="postingPaneMaximum"
        :step="16"
        @change="preferredPostingPaneWidth = $event"
      />
      <RevoGrid
        v-if="matches.length"
        class="fr-drill-grid"
        :source="matches"
        :columns="compact ? mobilePostingColumns : journalColumns"
        :plugins="compact ? compactPostingPlugins : desktopPostingPlugins"
        :additional-data="{ stretch: compact ? compactVendorColumn : false }"
        :theme="dark ? 'darkCompact' : 'compact'"
        :row-size="29"
        hide-attribution
        readonly
        range
        resize
      />
      <p v-else-if="details.rows.length" class="fr-drill-grid-empty">
        No postings match this filter.
      </p>
    </div>
  </aside>
</template>

<style scoped>
.fr-inspector :is(strong, h2, h3) {
  font-weight: 500;
}
.fr-inspector-header {
  position: sticky;
  inset-block-start: 0;
  z-index: 1;
  flex: none;
  min-height: 32px;
  padding-block: 3px;
}
.fr-inspector-header :deep(.fr-inspector-close) {
  --rv-icon-action-size: 26px;
  --rv-icon-button-size: 26px;
}
.fr-inspector-balances {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 8px;
}
.fr-inspector-content {
  padding-block: 3px;
}
.fr-inspector-content .fr-inspector-value {
  font-weight: 400;
}
.fr-posting-reconciliation {
  flex: none;
  margin-inline-start: auto;
  white-space: nowrap;
}

@media (min-width: 641px) {
  .fr-inspector-content:has(> .fr-posting-toolbar):not(
      :has(> .fr-explanation-layout, > .fr-breakdown, > .fr-delta-details)
    ) {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 12px;
  }
  .fr-inspector-layout > .fr-drill-groups {
    flex-basis: var(--fr-posting-pane-width);
  }
  .fr-inspector-layout:has(.rv-resize-handle) > .fr-drill-groups {
    border-inline-end: 0;
  }
}

.fr-posting-toolbar {
  display: flex;
  flex: 1 1 auto;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 4px 12px;
  min-width: 0;
}
.fr-drill-controls {
  display: grid;
  grid-template-columns: minmax(0, 174px) max-content;
  align-items: center;
  gap: 7px;
  width: fit-content;
  max-width: 100%;
}
.fr-drill-groups:has(.fr-drill-grouping) {
  overflow-x: hidden;
}
.fr-drill-groups :deep(.fr-drill-grouping) {
  width: 100%;
  min-width: 0;
  flex: none;
}
.fr-drill-groups :deep(.fr-drill-grouping button) {
  flex: 1 1 auto;
  min-width: 0;
  padding-inline: 4px;
  font-size: 11px;
}
.fr-drill-groups :deep(.fr-drill-group) {
  display: grid;
  grid-template-columns: minmax(0, 1fr) max-content;
  gap: 5px;
  width: 100%;
  min-width: 0;
  text-align: start;
  font-size: 11px;
}
.fr-drill-group-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.fr-drill-group-amount {
  text-align: end;
  font-weight: 400;
  font-variant-numeric: tabular-nums;
}

.fr-inspector-header > .fr-detail-heading {
  min-width: 0;
  flex-direction: row;
  flex-wrap: wrap;
}
.fr-detail-path {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 6px;
}
.fr-detail-path :deep(.rv-btn) {
  padding-inline: 0;
  min-height: 23px;
}
.fr-detail-path :deep(.fr-detail-chevron) {
  flex: none;
  transform: rotate(-90deg);
  color: var(--fr-muted);
}
.fr-explanation-layout {
  display: grid;
  min-width: 0;
}
.fr-explanation-with-trend {
  grid-template-columns: minmax(0, 3fr) minmax(270px, 2fr);
  border: 1px solid var(--fr-line);
  border-radius: 6px;
}
.fr-explanation {
  padding: 8px 12px;
}
.fr-equation {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
  margin-block-start: 7px;
}
.fr-equation-tile {
  display: grid;
  justify-items: start;
  text-align: start;
  gap: 3px;
  padding: 4px 2px;
}
.fr-equation-tile > span {
  color: var(--fr-muted);
  font-size: 11px;
}
.fr-equation-tile strong,
.fr-variance-driver-content strong,
.fr-journal-lines strong {
  font-variant-numeric: tabular-nums;
}
.fr-equation-result {
  padding: 5px 8px;
  border-radius: 5px;
  background: var(--fr-sheet);
}
.fr-equation-up {
  color: var(--fr-up);
  background: var(--fr-up-bg);
}
.fr-equation-down {
  color: var(--fr-down);
  background: var(--fr-down-bg);
}
.fr-equation-operator {
  color: var(--fr-muted);
  font-weight: 500;
}
.fr-variance-drivers {
  display: grid;
  gap: 3px;
  margin-top: 12px;
}
.fr-variance-driver {
  min-width: 0;
  width: 100%;
}
.fr-variance-driver-content {
  display: grid;
  width: 100%;
  min-width: 0;
  grid-template-columns: minmax(0, 1fr) minmax(26px, 0.5fr) minmax(72px, auto);
  align-items: center;
  text-align: start;
  gap: 8px;
}
.fr-variance-driver-content > span:first-child {
  overflow: hidden;
  text-overflow: ellipsis;
}
.fr-variance-driver-content strong {
  justify-self: end;
}
.fr-variance-driver-content :deep(.fr-driver-progress) {
  --rv-progress-bar-height: 3px;
}
.fr-variance-driver-content :deep(.fr-driver-unfavorable) {
  --rv-progress-bar-fill: var(--fr-down);
}
.fr-journal-summary h3,
.fr-journal-summary p {
  margin: 0;
}
.fr-journal-summary h3 {
  font-size: 12px;
}
.fr-journal-summary p {
  color: var(--fr-muted);
  font-size: 11px;
}
.fr-journal-summary .fr-journal-reconciliation {
  color: var(--fr-accent);
  padding-block: 4px;
}
.fr-journal-summary .fr-journal-out-of-balance {
  color: var(--fr-down);
}
.fr-journal-lines {
  display: grid;
  margin: 4px 0 0;
}
.fr-journal-lines > div {
  display: flex;
  justify-content: space-between;
  gap: 6px;
  padding-block: 5px;
  border-block-start: 1px solid var(--fr-line);
}
.fr-journal-lines dd {
  display: flex;
  flex-wrap: wrap;
  justify-content: end;
  gap: 3px;
  margin: 0;
}
.fr-journal-lines dd span {
  color: var(--fr-muted);
}
@media (max-width: 760px) {
  .fr-explanation-with-trend {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 640px) {
  .fr-journal-summary {
    flex-basis: 110px;
  }
}
</style>
