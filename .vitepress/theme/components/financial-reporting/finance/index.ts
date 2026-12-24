import { makePivot, makePlanning } from './analysis-data.ts';
import {
  generateJournal,
  mulDiv,
  splitAmount,
  type Journal,
} from './generator.ts';
import {
  ACTUAL_THROUGH,
  MONTHS,
  comparisonPeriod,
  makeMonth,
  monthCount,
  monthsBetween,
  shiftMonth,
} from './periods.ts';
import { STATEMENTS, workingCapitalComponents } from './statements.ts';
import {
  collect,
  isAvailable,
  ledgerLegs,
  planningId,
  planningKey,
  translate,
  matchesJournal,
  reportingCurrency,
  statementValues,
} from './valuation.ts';
import type { Version } from './valuation.ts';
import type {
  Comparison,
  Currency,
  PlanningRow,
  DrillResult,
  LedgerRow,
  Measure,
  ReportCell,
  ReportOptions,
  ReportPeriod,
  ReportRow,
  ReportView,
} from './types.ts';

export * from './types.ts';
export {
  ACCOUNT_LABELS,
  DEPARTMENTS,
  ENTITIES,
  SCENARIOS,
} from './accounts.ts';
export {
  ACTUAL_THROUGH,
  FIRST_MONTH,
  FORECAST_MONTHS,
  LAST_MONTH,
  MONTHS,
  PLAN_ACTUAL_MONTHS,
  balanceSheetPeriods,
  makeMonth,
  makePeriods,
  monthsBetween,
} from './periods.ts';
export { formatValue } from './format.ts';
export type { DisplayScale } from './format.ts';
export {
  expandLedgerRow,
  planningKey,
  reportingCurrency,
  translate,
  USD_RATES,
} from './valuation.ts';

function versions(
  view: ReportView,
  period: ReportPeriod,
  comparison: Comparison,
) {
  const previous =
    comparison === 'previous-year' || comparison === 'previous-period';
  return {
    actualVersion: 'blended' as Version,
    comparisonVersion: (view === 'balance-sheet' &&
    comparison === 'previous-period'
      ? 'blended'
      : previous
        ? 'actual'
        : comparison) as Version,
    compared: comparisonPeriod(period, comparison, view),
  };
}

function toCell(
  actual: number | null,
  comparison: number | null,
  basis: ReportCell['basis'],
  polarity: ReportRow['polarity'],
  isRatio: boolean,
): ReportCell {
  const variance =
    actual === null || comparison === null ? null : actual - comparison;
  const signChanged =
    actual !== null &&
    comparison !== null &&
    actual !== 0 &&
    Math.sign(actual) !== Math.sign(comparison);
  const variancePercent =
    variance !== null && comparison && !isRatio && !signChanged
      ? mulDiv(variance, 10_000, Math.abs(comparison))
      : null;
  let favorable: boolean | null = null;
  if (variance && polarity !== 'neutral')
    favorable = polarity === 'higher' ? variance > 0 : variance < 0;
  return { actual, comparison, variance, variancePercent, favorable, basis };
}

export function createFinancialModel(seed = 20261223) {
  const journals = generateJournal(seed);

  let forecastPostings: Map<string, Journal[]> | undefined;

  function forecastAccountAmount(
    row: PlanningRow,
    month: string,
    localCents: number,
    currency: Currency,
  ) {
    if (!forecastPostings) {
      forecastPostings = new Map();
      for (const journal of journals) {
        const account = journal.account?.id;
        if (
          journal.month <= ACTUAL_THROUGH ||
          !account ||
          (account !== journal.debit && account !== journal.credit)
        )
          continue;
        const key = planningKey(
          planningId(journal.entity.id, account),
          journal.month,
        );
        const postings = forecastPostings.get(key) ?? [];
        postings.push(journal);
        forecastPostings.set(key, postings);
      }
    }
    const postings = forecastPostings.get(planningKey(row.id, month)) ?? [];
    return postings.reduce(
      (total, posting) =>
        total +
        translate(
          mulDiv(
            splitAmount(localCents, posting.piece, posting.pieces),
            posting.fraction,
          ),
          row.currency,
          currency,
        ),
      0,
    );
  }

  function ledger(
    options: ReportOptions = {},
    period?: ReportPeriod,
  ): LedgerRow[] {
    const currency = reportingCurrency(options);
    return journals.flatMap((journal) => {
      if (journal.month > ACTUAL_THROUGH || !matchesJournal(journal, options))
        return [];
      if (
        period &&
        (journal.month < period.start || journal.month > period.end)
      )
        return [];
      return ledgerLegs(journal, journal.amount, currency);
    });
  }

  let indexedByMonth: Map<string, Journal[]> | undefined;

  function reportJournals(view: ReportView, period: ReportPeriod) {
    if (view !== 'profit-loss') return journals;
    if (!indexedByMonth) {
      indexedByMonth = new Map();
      for (const journal of journals) {
        const batch = indexedByMonth.get(journal.month) ?? [];
        batch.push(journal);
        indexedByMonth.set(journal.month, batch);
      }
    }
    const index = indexedByMonth;
    return monthsBetween(period.start, period.end).flatMap(
      (month) => index.get(month) ?? [],
    );
  }

  function valuesAt(
    view: ReportView,
    period: ReportPeriod,
    options: ReportOptions,
    version: Version,
  ) {
    if (!isAvailable(period, version)) return;
    return statementValues(
      view,
      collect(reportJournals(view, period), period, options, version),
    );
  }

  function report(
    view: ReportView,
    periods: readonly ReportPeriod[],
    options: ReportOptions = {},
  ): ReportRow[] {
    const definitions = STATEMENTS[view];
    const rows = definitions.map(
      ({ id, label, parentId, depth, kind, polarity }) => ({
        id,
        label,
        parentId,
        depth,
        kind,
        polarity,
        cells: {} as Record<string, ReportCell>,
      }),
    );
    for (const period of periods) {
      const { actualVersion, comparisonVersion, compared } = versions(
        view,
        period,
        options.comparison ?? 'budget',
      );
      const values = valuesAt(view, period, options, actualVersion);
      const comparison = valuesAt(view, compared, options, comparisonVersion);
      const basis = period.end > ACTUAL_THROUGH ? 'forecast' : 'actual';
      for (const row of rows) {
        row.cells[period.id] = toCell(
          values?.get(row.id) ?? null,
          comparison?.get(row.id) ?? null,
          basis,
          row.polarity,
          row.kind === 'ratio',
        );
      }
    }
    return rows;
  }

  function statementTrend(
    view: ReportView,
    rowId: string,
    period: ReportPeriod,
    options: ReportOptions = {},
  ) {
    const comparison = options.comparison ?? 'budget';
    const { actualVersion, comparisonVersion, compared } = versions(
      view,
      period,
      comparison,
    );
    const offset = 1 - monthCount(compared.start, period.start);
    const minimumStart = shiftMonth(period.end, -5);
    const start = minimumStart < period.start ? minimumStart : period.start;
    const openingBalance =
      view === 'balance-sheet' && comparison === 'previous-period';
    const opening = openingBalance
      ? (valuesAt(view, compared, options, comparisonVersion)?.get(rowId) ??
        null)
      : null;

    return MONTHS.filter((month) => month >= start && month <= period.end).map(
      (month) => {
        const point = makeMonth(month);
        const counterpart = makeMonth(shiftMonth(month, offset));
        return {
          label: point.label,
          actual:
            valuesAt(view, point, options, actualVersion)?.get(rowId) ?? null,
          comparison: openingBalance
            ? opening
            : (valuesAt(view, counterpart, options, comparisonVersion)?.get(
                rowId,
              ) ?? null),
        };
      },
    );
  }

  function drill(
    rowId: string,
    period: ReportPeriod,
    options: ReportOptions = {},
    measure: Measure = 'actual',
    view: ReportView = 'profit-loss',
  ): DrillResult {
    const definition = STATEMENTS[view].find((item) => item.id === rowId);
    if (!definition) return { total: null, rows: [], breakdown: [] };
    const reportRows = report(view, [period], options);
    const selected = reportRows.find((row) => row.id === rowId)!.cells[
      period.id
    ];
    const total = selected[measure];
    if (measure === 'variance' || measure === 'variancePercent') {
      return {
        total,
        rows: [],
        breakdown: [
          {
            label: selected.basis === 'forecast' ? 'Forecast' : 'Actual',
            value: selected.actual,
          },
          { label: 'Comparison', value: selected.comparison },
          { label: 'Difference', value: selected.variance },
        ],
      };
    }
    const { compared, comparisonVersion } = versions(
      view,
      period,
      options.comparison ?? 'budget',
    );
    const chosenPeriod = measure === 'comparison' ? compared : period;
    const version = measure === 'comparison' ? comparisonVersion : 'blended';
    const historical =
      version !== 'budget' &&
      version !== 'forecast' &&
      chosenPeriod.end <= ACTUAL_THROUGH;
    const rowsForBreakdown =
      definition.ratio ?? definition.terms?.map(([id]) => id) ?? [];
    const breakdown = rowsForBreakdown.flatMap((id) => {
      const part = reportRows.find((row) => row.id === id);
      return part
        ? [{ label: part.label, value: part.cells[period.id][measure] }]
        : [];
    });
    const workingComponent =
      view === 'cash-flow' &&
      workingCapitalComponents.find(({ id }) => id === rowId);
    if (workingComponent && historical && total !== null) {
      const accounts = new Set<string>(workingComponent.accounts);
      const rows = ledger(options, chosenPeriod)
        .filter((entry) => accounts.has(entry.accountId))
        .map((entry) => ({
          ...entry,
          localAmount: -entry.localAmount,
          reportingAmount: -entry.reportingAmount,
        }));
      return {
        total,
        rows,
        breakdown: [
          { label: 'Cash impact of operating balance movements', value: total },
        ],
      };
    }
    if (
      total === null ||
      !historical ||
      view === 'cash-flow' ||
      definition.kind === 'calculated' ||
      definition.kind === 'ratio'
    ) {
      if (!breakdown.length && total !== null) {
        const detail = collect(journals, chosenPeriod, options, version);
        if (rowId === 'current-period-earnings')
          breakdown.push({
            label: 'Fiscal-year-to-date profit',
            value: detail.fiscalEarnings,
          });
        else if (rowId === 'retained-earnings')
          breakdown.push({
            label: 'Prior-year earnings less cumulative dividends',
            value: total,
          });
        else breakdown.push({ label: 'Modeled amount', value: total });
      }
      return { total, rows: [], breakdown };
    }
    const leaves = new Set<string>();
    function visit(id: string) {
      const item = STATEMENTS[view].find((candidate) => candidate.id === id);
      if (item?.terms) item.terms.forEach(([child]) => visit(child));
      else if (item?.kind === 'account') leaves.add(id);
    }
    visit(rowId);
    if (view === 'balance-sheet' && definition.kind !== 'account')
      return { total, rows: [], breakdown };

    const sign = (row: LedgerRow) => {
      if (view === 'profit-loss')
        return row.accountId === 'interest-income' ||
          definition.polarity === 'higher'
          ? -1
          : 1;
      return [
        'payables',
        'accrued-expenses',
        'short-term-debt',
        'long-term-debt',
        'other-liabilities',
        'share-capital',
      ].includes(row.accountId)
        ? -1
        : 1;
    };
    const rows = ledger(options, chosenPeriod)
      .filter((row) => leaves.has(row.accountId))
      .map((row) => ({
        ...row,
        localAmount: row.localAmount * sign(row),
        reportingAmount: row.reportingAmount * sign(row),
      }));
    const opening =
      view === 'balance-sheet'
        ? (total ?? 0) - rows.reduce((sum, row) => sum + row.reportingAmount, 0)
        : undefined;
    return { total, rows, opening, breakdown };
  }

  return {
    report,
    statementTrend,
    forecastAccountAmount,
    ledger,
    drill,
    planning: (options: ReportOptions = {}) => makePlanning(options, journals),
    pivot: (options: ReportOptions = {}, period?: ReportPeriod) =>
      makePivot(journals, options, period),
  };
}

export type FinancialModel = ReturnType<typeof createFinancialModel>;
