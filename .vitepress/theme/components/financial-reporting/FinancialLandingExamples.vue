<script setup lang="ts">
import { computed, ref } from 'vue';
import { useData } from 'vitepress';
import { Button, SingleValueSlider, Stepper } from '@revolist/ui/vue';
import type { ColumnRegular } from '@revolist/revogrid';
import {
  createFinancialModel,
  formatValue,
  makeMonth,
  makePeriods,
  type ReportRow,
} from './finance';
import {
  landingAmountColumn as moneyColumn,
  landingRowClasses,
  landingVariance,
} from './landing-grid-columns';
import { changeConsolidatedPlan } from './planning-state';
import FinancialLandingGrid from './FinancialLandingGrid.vue';
import FinancialLandingWorkspace from './FinancialLandingWorkspace.vue';
import StatementTrend from './StatementTrend.vue';
import '@revolist/ui/styles.css';
import '../../styles/workbook-font.css';

const { isDark } = useData();
const model = createFinancialModel();
const options = { currency: 'USD', comparison: 'budget' } as const;
const [q1, q2] = makePeriods('quarterly', 2026);
const dollars = (value: number | null) =>
  formatValue(value, { currency: 'USD', decimals: 2 });
const thousands = (value: number | null) =>
  formatValue(value, { scale: 'thousands' });
function cell(rows: ReportRow[], id: string, period: string) {
  return rows.find((row) => row.id === id)!.cells[period];
}

const profitLoss = model.report('profit-loss', [q2], options);
const advertising = cell(profitLoss, 'advertising', q2.id);
const operating = cell(profitLoss, 'operating-expenses', q2.id);
const drill = model.drill('advertising', q2, options, 'actual');
const journalPosting =
  drill.rows.find(({ journalId }) => journalId === 'JE-015150') ??
  drill.rows[0];
const journal = model
  .ledger(options, q2)
  .filter(({ journalId }) => journalId === journalPosting.journalId);
const postingDifference =
  advertising.actual! -
  drill.rows.reduce((total, row) => total + row.reportingAmount, 0);
const journalDifference = journal.reduce(
  (total, row) => total + row.reportingAmount,
  0,
);

const steps = [
  { id: 'statement', label: 'Statement', description: 'Operating expenses' },
  { id: 'account', label: 'Account', description: 'Advertising' },
  {
    id: 'entries',
    label: 'Entries',
    description: `${drill.rows.length} posting lines`,
  },
  { id: 'journal', label: 'Journal', description: journalPosting.journalId },
] as const;
type Step = (typeof steps)[number]['id'];
const step = ref<Step>('statement');
const activeStep = computed(() =>
  steps.findIndex(({ id }) => id === step.value),
);
const descriptions: Record<Step, string> = {
  statement: `Operating expenses were ${dollars(operating.variance)} over budget in Q2 2026.`,
  account: `Advertising contributed ${dollars(advertising.variance)} to the overrun.`,
  entries: `The ${drill.rows.length} posting lines reconcile to ${dollars(drill.total)} with a ${dollars(postingDifference)} difference.`,
  journal: `The ${journalPosting.counterparty} journal shows both posting legs and a ${dollars(journalDifference)} difference between debits and credits.`,
};
function selectStep(value: string) {
  const match = steps.find(({ id }) => id === value);
  if (match) step.value = match.id;
}
function advance() {
  step.value = steps[(activeStep.value + 1) % steps.length].id;
}

const comparison = computed(() =>
  step.value === 'statement' ? operating : advertising,
);
const varianceRate = computed(() =>
  formatValue(comparison.value.variancePercent, { kind: 'percent' }),
);
const accountColumn: ColumnRegular = {
  prop: 'account',
  name: 'Account',
  size: 178,
  cellProperties: ({ model }) => ({
    class: landingRowClasses(model.kind),
    style: { paddingInlineStart: `${8 + (model.depth ?? 0) * 12}px` },
  }),
};
const profitColumns = [
  accountColumn,
  moneyColumn('actual', 'Actual'),
  moneyColumn('budget', 'Budget'),
  moneyColumn('variance', 'Variance'),
] satisfies ColumnRegular[];
const profitSource = computed(() =>
  profitLoss
    .filter(({ id }) =>
      [
        'revenue',
        'cost-of-revenue',
        'gross-profit',
        'operating-expenses',
        'sales',
        'advertising',
        'commissions',
        'ebitda',
      ].includes(id),
    )
    .map(({ id, label, depth, kind, cells }) => {
      const { actual, comparison, variance, favorable, variancePercent } =
        cells[q2.id];
      const focus =
        step.value === 'statement' ? 'operating-expenses' : 'advertising';
      return {
        account: label,
        depth,
        kind,
        focusColumn: id === focus ? 'actual' : undefined,
        actual: thousands(actual),
        budget: thousands(comparison),
        variance: thousands(variance),
        ...landingVariance(favorable, variancePercent),
      };
    }),
);

const postingColumns = [
  { prop: 'date', name: 'Date', size: 94 },
  { prop: 'journal', name: 'Journal', size: 98 },
  { prop: 'account', name: 'Vendor', size: 158 },
  moneyColumn('amount', 'Amount', 108),
];
const postingSource = drill.rows.map((row) => ({
  date: row.date,
  journal: row.journalId,
  account: row.counterparty,
  amount: dollars(row.reportingAmount),
  focusColumn:
    row.journalId === journalPosting.journalId ? 'amount' : undefined,
}));
const journalColumns = [
  { ...accountColumn, size: 210 },
  moneyColumn('debit', 'Debit', 115),
  moneyColumn('credit', 'Credit', 115),
];
const journalSource = journal.map((row) => ({
  account: row.account,
  debit: row.reportingAmount >= 0 ? dollars(row.reportingAmount) : '—',
  credit: row.reportingAmount < 0 ? dollars(-row.reportingAmount) : '—',
}));

const closingColumns = [
  accountColumn,
  moneyColumn('prior', 'Mar 2026'),
  moneyColumn('current', 'Jun 2026'),
  moneyColumn('change', 'Change'),
];
const cashColumns = [
  accountColumn,
  moneyColumn('prior', 'Q1 2026'),
  moneyColumn('current', 'Q2 2026'),
  moneyColumn('change', 'Change'),
];
function comparePeriods(rows: ReportRow[], ids: string[], selected: string) {
  return ids.map((id) => {
    const row = rows.find((item) => item.id === id)!;
    const prior = row.cells[q1.id].actual;
    const current = row.cells[q2.id].actual;
    return {
      account: row.label,
      prior: thousands(prior),
      current: thousands(current),
      change: thousands(
        prior === null || current === null ? null : current - prior,
      ),
      kind: row.kind,
      focusColumn: id === selected ? 'current' : undefined,
    };
  });
}
const balanceSource = comparePeriods(
  model.report('balance-sheet', [q1, q2], options),
  [
    'total-assets',
    'cash',
    'receivables',
    'total-liabilities',
    'total-equity',
    'balance-check',
  ],
  'balance-check',
);
const cashSource = comparePeriods(
  model.report('cash-flow', [q1, q2], options),
  [
    'opening-cash',
    'operating-activities',
    'investing-activities',
    'financing-activities',
    'net-cash-movement',
    'closing-cash',
  ],
  'closing-cash',
);

const months = makePeriods('monthly', 2026);
const forecastMonths = months.slice(6);
const july = makeMonth('2026-07');
const forecastOptions = { ...options, scenario: 'Base Case' };
const baseline = model.report('profit-loss', forecastMonths, forecastOptions);
const adjustment = ref(0);
const advertisingPlan = model
  .planning(forecastOptions)
  .filter(({ accountId }) => accountId === 'advertising');
const adjusted = computed(() => adjustment.value !== 0);
const revised = computed(() => {
  if (!adjusted.value) return baseline;
  const changes = forecastMonths.map(({ id }) => {
    const original = cell(baseline, 'advertising', id).actual!;
    const amount = Math.round(original * (1 + adjustment.value / 100));
    return {
      entities: advertisingPlan,
      month: id,
      value: (amount / 100).toFixed(2),
      inputs: { baseline: { [id]: original }, historical: {} },
    };
  });
  const result = changeConsolidatedPlan(model, {}, changes, 'USD');
  return model.report('profit-loss', forecastMonths, {
    ...forecastOptions,
    overrides: result.changes,
  });
});
const forecastSource = computed(() =>
  ['advertising', 'operating-expenses', 'ebitda', 'net-income'].map((id) => {
    const row = baseline.find((item) => item.id === id)!;
    const original = row.cells[july.id].actual!;
    const scenario = adjusted.value
      ? cell(revised.value, id, july.id).actual!
      : original;
    const change = scenario - original;
    const favorable =
      change === 0 || row.polarity === 'neutral'
        ? null
        : row.polarity === 'higher'
          ? change > 0
          : change < 0;
    const variancePercent = original
      ? (change / Math.abs(original)) * 10_000
      : null;
    return {
      account: row.label,
      kind: row.kind,
      original: dollars(original),
      scenario: dollars(scenario),
      variance: dollars(change),
      focusColumn:
        adjusted.value && id === 'advertising' ? 'scenario' : undefined,
      ...landingVariance(favorable, variancePercent),
    };
  }),
);
const forecastColumns = [
  accountColumn,
  moneyColumn('original', 'Baseline', 130),
  moneyColumn('scenario', 'Scenario', 130),
  moneyColumn('variance', 'Change', 130),
];
const outlook = computed(() =>
  forecastMonths.map(({ id, label }) => ({
    label,
    actual: cell(revised.value, 'ebitda', id).actual,
    comparison: cell(baseline, 'ebitda', id).actual,
  })),
);
const ebitdaChange = computed(
  () =>
    cell(revised.value, 'ebitda', july.id).actual! -
    cell(baseline, 'ebitda', july.id).actual!,
);
</script>

<template>
  <div
    class="fr-landing-examples fr-report-palette"
    :data-rv-color-scheme="isDark ? 'dark' : 'light'"
  >
    <section
      id="journal-trace"
      class="fr-landing-band fr-landing-wrap"
      aria-labelledby="fr-trace-title"
    >
      <header class="fr-landing-section-heading">
        <h2 id="fr-trace-title">Budget vs Actual Variance Analysis</h2>
        <p>
          Why did advertising run over budget? Trace the Q2 variance from
          operating expenses to a journal entry.
        </p>
      </header>
      <div class="fr-landing-workbench workbook-typography vp-raw">
        <div class="fr-landing-stepper vp-raw">
          <Stepper
            label="Trace the Advertising overrun"
            :steps="steps"
            :value="step"
            :on-value-change="selectStep"
            appearance="dots"
            orientation="horizontal"
          />
        </div>
        <div class="fr-landing-trace-grid">
          <section
            class="fr-landing-pane"
            aria-label="Profit and Loss statement"
          >
            <header>
              <h3>Profit &amp; Loss</h3>
              <span>{{ q2.label }} · USD thousands</span>
            </header>
            <FinancialLandingGrid
              label="Q2 Profit and Loss"
              :source="profitSource"
              :columns="profitColumns"
              fit
              :height="254"
            />
          </section>
          <div class="fr-landing-story" aria-live="polite">
            <Transition name="fr-stage" mode="out-in">
              <section
                :key="step"
                class="fr-landing-pane"
                :aria-label="steps[activeStep].label"
              >
                <header>
                  <h3>{{ steps[activeStep].label }}</h3>
                  <span>{{ q2.label }}</span>
                </header>
                <p class="fr-landing-story-description">
                  {{ descriptions[step] }}
                </p>
                <FinancialLandingGrid
                  v-if="step === 'entries'"
                  label="Advertising postings"
                  :source="postingSource"
                  :columns="postingColumns"
                  :height="160"
                />
                <FinancialLandingGrid
                  v-else-if="step === 'journal'"
                  label="Journal debit and credit"
                  :source="journalSource"
                  :columns="journalColumns"
                  :height="100"
                />
                <div v-else class="fr-landing-comparison">
                  <div class="fr-landing-comparison-result">
                    <span>Over budget</span>
                    <strong>{{ dollars(comparison.variance) }}</strong>
                    <small>{{ varianceRate }} above plan</small>
                  </div>
                  <dl class="fr-landing-figures">
                    <div>
                      <dt>Actual spend</dt>
                      <dd>{{ dollars(comparison.actual) }}</dd>
                    </div>
                    <div>
                      <dt>Budget</dt>
                      <dd>{{ dollars(comparison.comparison) }}</dd>
                    </div>
                  </dl>
                </div>
              </section>
            </Transition>
          </div>
        </div>
        <footer class="fr-landing-workbench-footer">
          <Button
            size="compact"
            variant="ghost"
            href="/demo/financial-reporting?report=profit-loss&amp;workflow=advertising-entries"
            >Open Advertising entries</Button
          >
          <Button size="compact" @click="advance">{{
            activeStep === steps.length - 1
              ? 'Replay walkthrough'
              : `Next: ${steps[activeStep + 1].label}`
          }}</Button>
        </footer>
      </div>
    </section>

    <section
      id="bridge"
      class="fr-landing-band fr-landing-soft"
      aria-labelledby="fr-bridge-title"
    >
      <div class="fr-landing-wrap">
        <header class="fr-landing-section-heading">
          <h2 id="fr-bridge-title">Interactive P&amp;L and EBITDA Analysis</h2>
          <p>
            What moved EBITDA? Compare actual and budgeted amounts by account to
            find the biggest drivers.
          </p>
        </header>
        <FinancialLandingWorkspace kind="bridge" :model="model" />
      </div>
    </section>

    <section
      id="forecast-example"
      class="fr-landing-band fr-landing-wrap"
      aria-labelledby="fr-forecast-title"
    >
      <header class="fr-landing-section-heading">
        <h2 id="fr-forecast-title">
          Financial Forecasting and Scenario Planning
        </h2>
        <p>
          What if we spend 15% more? Adjust advertising spend from July through
          December and compare EBITDA and net income with the original forecast.
        </p>
      </header>
      <section
        class="fr-landing-pane fr-landing-forecast-pane workbook-typography vp-raw"
        aria-label="Forecast example"
      >
        <header>
          <h3>Budget &amp; Forecast</h3>
          <span>{{ july.label }} · USD</span>
        </header>
        <div class="fr-landing-forecast-layout">
          <div class="fr-landing-forecast-controls">
            <label for="fr-forecast-adjustment">Advertising adjustment</label>
            <SingleValueSlider
              id="fr-forecast-adjustment"
              v-model="adjustment"
              aria-label="Advertising adjustment"
              :aria-value-text="`${adjustment}%`"
              :min="-30"
              :max="30"
              :step="1"
            />
            <span aria-hidden="true">{{ adjustment }}%</span>
            <Button size="compact" @click="adjustment = adjusted ? 0 : 15">{{
              adjusted ? 'Reset scenario' : 'Increase Advertising by 15%'
            }}</Button>
            <Button
              size="compact"
              variant="link"
              class-name="fr-landing-forecast-link"
              href="/demo/financial-reporting?report=budget-forecast"
              >Open Budget &amp; Forecast</Button
            >
          </div>
          <ClientOnly>
            <StatementTrend
              class="fr-landing-forecast-trend"
              :points="outlook"
              actual-label="Scenario EBITDA"
              comparison-label="Baseline EBITDA"
              unit="USD"
              :dark="isDark"
            />
          </ClientOnly>
        </div>
        <FinancialLandingGrid
          label="July forecast scenario"
          :source="forecastSource"
          :columns="forecastColumns"
          :height="142"
        />
        <p class="fr-landing-forecast-impact" role="status">
          {{
            adjusted
              ? `EBITDA change ${dollars(ebitdaChange)}`
              : 'Base Case forecast'
          }}
        </p>
      </section>
    </section>
    <section
      id="pivot"
      class="fr-landing-band fr-landing-soft"
      aria-labelledby="fr-pivot-title"
    >
      <div class="fr-landing-wrap">
        <header class="fr-landing-section-heading">
          <h2 id="fr-pivot-title">Financial Reporting with Pivot Tables</h2>
          <p>
            Can I see it by region instead? Move a field or change the preset to
            update the pivot grid and chart together.
          </p>
        </header>
        <FinancialLandingWorkspace kind="pivot" :model="model" />
      </div>
    </section>

    <section
      id="ledger"
      class="fr-landing-band fr-landing-wrap"
      aria-labelledby="fr-ledger-title"
    >
      <header class="fr-landing-section-heading">
        <h2 id="fr-ledger-title">General Ledger and Journal Drill-Down</h2>
        <p>
          Where is one invoice among a million lines? Search a separate
          million-posting ledger simulation by invoice or jump to a posting
          number. The grid loads rows as you scroll.
        </p>
      </header>
      <FinancialLandingWorkspace kind="ledger" :model="model" />
    </section>

    <div class="fr-landing-band fr-landing-wrap fr-landing-paired">
      <section
        id="currency"
        class="fr-landing-outcome"
        aria-labelledby="fr-currency-title"
      >
        <h2 id="fr-currency-title">Multi-Currency Financial Reporting</h2>
        <p>
          How does revenue look in another currency? Switch between USD, EUR and
          GBP to compare Q2 revenue across four entities.
        </p>
        <FinancialLandingWorkspace kind="currency" :model="model" />
      </section>
      <section
        id="close"
        class="fr-landing-outcome"
        aria-labelledby="fr-close-title"
      >
        <h2 id="fr-close-title">Financial Close and Board Reporting</h2>
        <p>
          Will the report be ready in time for the board? Update late tasks on
          the Gantt timeline. Use <a href="#fr-export">Export to Excel</a> in
          the preview to download the report.
        </p>
        <FinancialLandingWorkspace kind="close" :model="model" />
      </section>
    </div>

    <details class="rv-disclosure fr-landing-wrap fr-landing-extra-statements">
      <summary
        class="rv-disclosure-summary rv-disclosure-summary--compact rg-btn rg-btn-secondary"
      >
        Explore the Balance Sheet and Cash Flow
      </summary>
      <div class="fr-landing-band fr-landing-wrap fr-landing-paired">
        <section
          id="balance-sheet-example"
          class="fr-landing-outcome"
          aria-labelledby="fr-balance-title"
        >
          <h2 id="fr-balance-title">See what changed on the balance sheet</h2>
          <p>
            Compare March and June closing balances. Start with Cash and Cash
            Equivalents, then check that assets equal liabilities plus equity.
          </p>
          <section class="fr-landing-pane">
            <header>
              <h3>Balance Sheet</h3>
              <span>USD thousands</span>
            </header>
            <FinancialLandingGrid
              label="Balance Sheet closing balances"
              :source="balanceSource"
              :columns="closingColumns"
              fit
              :height="198"
            />
            <footer>
              <Button
                size="compact"
                variant="link"
                href="/demo/financial-reporting?report=balance-sheet"
                >Explore the balance sheet</Button
              >
            </footer>
          </section>
        </section>
        <section
          id="cash-flow-example"
          class="fr-landing-outcome"
          aria-labelledby="fr-cash-title"
        >
          <h2 id="fr-cash-title">Explain where cash moved</h2>
          <p>
            Compare operating, investing, and financing cash flow. Match the Q2
            closing cash figure to June cash on the balance sheet.
          </p>
          <section class="fr-landing-pane">
            <header>
              <h3>Cash Flow</h3>
              <span>USD thousands</span>
            </header>
            <FinancialLandingGrid
              label="Quarterly cash flow"
              :source="cashSource"
              :columns="cashColumns"
              fit
              :height="198"
            />
            <footer>
              <Button
                size="compact"
                variant="link"
                href="/demo/financial-reporting?report=cash-flow"
                >Explore cash flow</Button
              >
            </footer>
          </section>
        </section>
      </div>
    </details>
  </div>
</template>

<style scoped>
.fr-landing-examples {
  --rv-ui-accent: var(--vp-c-brand-1);
  --rv-ui-accent-text: var(--vp-c-brand-1);
}
.fr-landing-examples :deep(.rv-stepper) {
  max-inline-size: none;
}
.fr-landing-stepper :deep(.rv-stepper-list) {
  margin: 0;
  padding: 0;
  list-style: none;
}
.fr-landing-stepper :deep(.rv-stepper-list > li + li) {
  margin: 0;
}
.fr-landing-pane {
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--rg-border);
  border-radius: 12px;
  background: var(--fr-surface);
}
.fr-landing-workbench {
  --revo-grid-font-size: 12px;
  --revo-grid-header-font-size: 12px;

  min-width: 0;
  overflow: hidden;
  margin-top: 16px;
  padding-block: clamp(8px, 1.2vw, 16px) clamp(6px, 1vw, 12px);
  border-radius: 16px;
}
.fr-landing-stepper {
  padding: 16px clamp(10px, 3vw, 32px);
}
.fr-landing-stepper :deep([data-part='step-label']) {
  font-size: 12px;
}
.fr-landing-trace-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: 1px;
  overflow: hidden;
  margin-inline: clamp(10px, 1.7vw, 24px);
  border: 1px solid var(--rg-border);
  border-radius: 10px;
  background: var(--fr-line) padding-box;
}
.fr-landing-trace-grid .fr-landing-pane {
  border: 0;
  border-radius: 0;
}
.fr-landing-trace-grid .fr-landing-pane header {
  min-height: 44px;
  padding-inline: 16px;
}
.fr-landing-paired {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(18px, 3vw, 36px);
}
.fr-landing-outcome {
  display: flex;
  flex-direction: column;
  min-width: 0;
  scroll-margin-top: 84px;
}
.fr-landing-outcome h2 {
  font-size: clamp(22px, 2.45vw, 31px);
}
.fr-landing-outcome > p {
  color: var(--vp-c-text-2);
}
.fr-landing-outcome > :is(.fr-landing-pane, .fr-landing-workspace) {
  margin-top: auto;
}
@media (min-width: 861px) {
  .fr-landing-outcome .fr-landing-workspace {
    display: flex;
    flex-direction: column;
    flex: 1;
  }
  .fr-landing-outcome .fr-landing-workspace > footer {
    margin-top: auto;
  }
}
.fr-landing-pane header,
.fr-landing-pane footer,
.fr-landing-workbench-footer {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 6px 12px;
  padding: 8px 12px;
}
.fr-landing-pane header {
  background: var(--fr-surface);
  border-bottom: 1px solid var(--fr-line);
}
.fr-landing-pane footer {
  border-top: 1px solid var(--fr-line);
}
.fr-landing-pane header h3 {
  margin: 0;
  font-size: 15px;
  line-height: 1.4;
  font-weight: 500;
}
.fr-landing-trace-grid .fr-landing-pane header h3 {
  font-size: 13px;
}
.fr-landing-pane header span {
  color: var(--vp-c-text-2);
  font-size: 12px;
}
.fr-landing-story {
  min-width: 0;
}
.fr-landing-story .fr-landing-pane {
  min-height: 100%;
}
.fr-landing-story-description {
  margin: 12px 0;
  padding: 0 16px;
  font-size: 13px;
  line-height: 1.5;
}
.fr-landing-comparison {
  padding: 2px 16px 16px;
}
.fr-landing-comparison-result {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 1px 10px;
  align-items: center;
  border-radius: 8px;
  padding: 10px;
  color: var(--fr-down);
  background: var(--fr-down-bg);
}
.fr-landing-comparison-result strong {
  grid-column: 1;
  font-size: clamp(21px, 2.7vw, 30px);
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
}
.fr-landing-comparison-result small {
  grid-column: 2;
  grid-row: 2;
}
.fr-landing-figures {
  display: flex;
  flex-wrap: wrap;
  gap: 16px 32px;
  margin: 0;
  padding: 14px 0 0;
}
.fr-landing-figures dt {
  color: var(--vp-c-text-2);
  font-size: 13px;
}
.fr-landing-figures dd {
  margin: 0;
  font-variant-numeric: tabular-nums;
  font-size: 19px;
  font-weight: 500;
}
.fr-landing-workbench-footer {
  padding: 12px clamp(10px, 1.7vw, 24px);
}
.fr-landing-forecast-pane {
  --revo-grid-font-size: 13px;
  --revo-grid-header-font-size: 13px;

  font-size: 13px;
  line-height: 1.5;
}
.fr-landing-forecast-pane header h3 {
  font-size: inherit;
}
.fr-landing-forecast-layout {
  display: grid;
  grid-template-columns: minmax(205px, 1fr) minmax(0, 3fr);
  border-bottom: 1px solid var(--fr-line);
}
.fr-landing-forecast-controls {
  display: grid;
  align-content: start;
  justify-items: start;
  gap: 12px;
  padding: 16px;
}
.fr-landing-forecast-controls :deep([role='slider']),
.fr-landing-forecast-controls :deep(input[type='range']) {
  accent-color: var(--vp-c-brand-1);
  max-width: 100%;
}
.fr-landing-forecast-controls :deep(.fr-landing-forecast-link) {
  padding-inline: 0;
}
.fr-landing-forecast-trend :deep(h3) {
  justify-content: center;
  margin: 0 0 8px;
  font-size: inherit;
  text-align: center;
}
@media (max-width: 760px) {
  .fr-landing-forecast-layout {
    grid-template-columns: minmax(0, 1fr);
  }
}
.fr-landing-forecast-impact {
  margin: 0;
  padding: 8px 16px;
  color: var(--vp-c-text-2);
  border-top: 1px solid var(--fr-line);
  font-variant-numeric: tabular-nums;
}
.fr-stage-enter-active,
.fr-stage-leave-active {
  transition:
    opacity 140ms ease,
    transform 140ms ease;
}
.fr-stage-enter-from {
  opacity: 0;
  transform: translateY(4px);
}
.fr-stage-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
@media (max-width: 860px) {
  .fr-landing-trace-grid,
  .fr-landing-paired {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 520px) {
  .fr-landing-stepper {
    padding: 0 0 8px;
  }
  .fr-landing-stepper
    :deep([data-part='step-label'] > :not([data-part='title'])) {
    display: none;
  }
  .fr-landing-stepper :deep([data-part='step-label']) {
    font-size: 11px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .fr-stage-enter-active,
  .fr-stage-leave-active {
    transition: none;
  }
}
</style>
