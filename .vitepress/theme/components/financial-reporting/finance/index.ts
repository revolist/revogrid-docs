import { makePivot, makePlanning } from './analysis-data.ts';
import { generateJournal, mulDiv } from './generator.ts';
import { ACTUAL_THROUGH, comparisonPeriod } from './periods.ts';
import { STATEMENTS } from './statements.ts';
import {
  collect,
  isAvailable,
  ledgerLegs,
  matchesJournal,
  reportingCurrency,
  statementValues,
} from './valuation.ts';
import type { Version } from './valuation.ts';
import type {
  Comparison,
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

function versions(period: ReportPeriod, comparison: Comparison) {
  const previous =
    comparison === 'previous-year' || comparison === 'previous-period';
  return {
    actualVersion: 'blended' as Version,
    comparisonVersion: (previous ? 'actual' : comparison) as Version,
    compared: comparisonPeriod(period, comparison),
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
        period,
        options.comparison ?? 'budget',
      );
      const values = isAvailable(period, actualVersion)
        ? statementValues(
            view,
            collect(journals, period, options, actualVersion),
          )
        : undefined;
      const comparison = isAvailable(compared, comparisonVersion)
        ? statementValues(
            view,
            collect(journals, compared, options, comparisonVersion),
          )
        : undefined;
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
    ledger,
    drill,
    planning: (options: ReportOptions = {}) => makePlanning(options, journals),
    pivot: (options: ReportOptions = {}, period?: ReportPeriod) =>
      makePivot(journals, options, period),
  };
}

export type FinancialModel = ReturnType<typeof createFinancialModel>;
