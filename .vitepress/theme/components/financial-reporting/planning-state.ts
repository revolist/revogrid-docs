import { evaluateRawValuesFormula } from '@revolist/revogrid-pro';
import { ACTUAL_THROUGH, FORECAST_MONTHS, planningKey } from './finance';
import {
  forecastDriverKey,
  MAX_FORECAST_CENTS,
  type ForecastDriver,
} from './finance/forecast';
import { mulDiv } from './finance/generator';
import type { Currency, FinancialModel, PlanningRow } from './finance';

export type Overrides = Record<string, number>;
type Edit = { row: PlanningRow; month: string; value: unknown };

interface History {
  undo: Overrides[];
  redo: Overrides[];
}

const modelHistories = new WeakMap<FinancialModel, Map<string, History>>();

const DECIMAL = /^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/;
const EXPRESSION =
  /^(?:(?:BASELINE|ACTUAL|ROUND|SUM|MIN|MAX|ABS)|[0-9+\-*/()., %])+$/i;
const FORECAST_KEYS: ReadonlySet<string> = new Set(FORECAST_MONTHS);

export function historyFor(model: FinancialModel, scenario: string): History {
  let scenarios = modelHistories.get(model);
  if (!scenarios) {
    scenarios = new Map();
    modelHistories.set(model, scenarios);
  }
  let history = scenarios.get(scenario);
  if (!history) {
    history = { undo: [], redo: [] };
    scenarios.set(scenario, history);
  }
  return history;
}

type FormulaInputs = Pick<PlanningRow, 'baseline' | 'historical'>;

function formulaValue(
  text: string,
  row: FormulaInputs,
  month: string,
): unknown {
  const expression = text.slice(1).trim();
  if (expression.length > 120 || !EXPRESSION.test(expression)) return null;
  try {
    return evaluateRawValuesFormula(`=${expression.toUpperCase()}`, [], [], {
      names: [
        {
          name: 'BASELINE',
          kind: 'constant',
          value: row.baseline[month] / 100,
        },
        {
          name: 'ACTUAL',
          kind: 'constant',
          value: row.historical[ACTUAL_THROUGH] / 100,
        },
      ],
    });
  } catch {
    return null;
  }
}

function toCents(
  value: unknown,
  row: FormulaInputs,
  month: string,
): number | null {
  const text = String(value ?? '').trim();
  if (typeof value === 'string' && !text.startsWith('=')) {
    if (!DECIMAL.test(text)) return null;
    const [units, fraction = ''] = text.replaceAll(',', '').split('.');
    const cents = Number(units) * 100 + Number(fraction.padEnd(2, '0'));
    return Number.isSafeInteger(cents) && cents <= MAX_FORECAST_CENTS
      ? cents
      : null;
  }
  const normalized = text.startsWith('=')
    ? formulaValue(text, row, month)
    : value;
  if (
    typeof normalized !== 'number' ||
    !Number.isFinite(normalized) ||
    normalized < 0
  )
    return null;
  const cents = Math.round(normalized * 100);
  return Number.isSafeInteger(cents) && cents <= MAX_FORECAST_CENTS
    ? cents
    : null;
}

type ConsolidatedEdit = {
  entities: readonly PlanningRow[];
  month: string;
  value: unknown;
  inputs: FormulaInputs;
};

export function changeConsolidatedPlan(
  model: FinancialModel,
  overrides: Readonly<Overrides>,
  edits: readonly ConsolidatedEdit[],
  currency: Currency,
) {
  const changes = { ...overrides };
  let rounded = false;
  for (const { entities, month, value, inputs } of edits) {
    if (!FORECAST_KEYS.has(month) || !entities.length)
      throw new RangeError('Select an editable forecast account and month.');
    const requested = toCents(value, inputs, month);
    if (requested === null)
      throw new RangeError(
        'Enter an amount from 0 to 100,000,000 with up to two decimals, or a supported formula.',
      );

    // A matching-currency entity can absorb residual cents without FX rounding.
    const ordered = [...entities].sort(
      (a, b) =>
        Number(a.currency === currency) - Number(b.currency === currency),
    );
    const contributions = ordered.map((row) =>
      model.forecastAccountAmount(row, month, row.values[month], currency),
    );
    let remainingWeight = contributions.reduce(
      (sum, amount) => sum + amount,
      0,
    );
    if (requested === remainingWeight) continue;
    let remaining = requested;
    for (const [index, row] of ordered.entries()) {
      const current = contributions[index];
      const share = remainingWeight
        ? mulDiv(remaining, current, remainingWeight)
        : Math.round(remaining / (ordered.length - index));
      const amountAt = (local: number) =>
        model.forecastAccountAmount(row, month, local, currency);
      if (share > amountAt(MAX_FORECAST_CENTS))
        throw new RangeError(
          'The allocated amount exceeds the scenario limit for a legal entity.',
        );
      let low = 0;
      let high = MAX_FORECAST_CENTS;
      while (low < high) {
        const middle = Math.floor((low + high) / 2);
        if (amountAt(middle) < share) low = middle + 1;
        else high = middle;
      }
      const ceiling = amountAt(low);
      if (low > 0) {
        const floor = amountAt(low - 1);
        // Keep earlier allocations below their share so rounding stays non-negative.
        if (
          ceiling > share &&
          (index < ordered.length - 1 || share - floor <= ceiling - share)
        )
          low--;
      }
      const result = amountAt(low);
      if (result !== current) changes[planningKey(row.id, month)] = low;
      remaining -= result;
      remainingWeight -= current;
    }
    rounded ||= remaining !== 0;
  }
  return { changes, rounded };
}

export function applyForecastDriver(
  overrides: Overrides,
  driver: ForecastDriver,
  month: string,
  value: unknown,
) {
  const text = String(value ?? '')
    .trim()
    .replace(/%$/, '');
  if (!FORECAST_KEYS.has(month) || !/^[+-]?\d+(?:\.\d{1,2})?$/.test(text))
    throw new RangeError(
      'Enter an assumption as a percentage with up to two decimals.',
    );
  const basisPoints = Math.round(Number(text) * 100);
  if (basisPoints < -10_000 || basisPoints > 100_000)
    throw new RangeError('Enter an assumption from −100% to 1,000%.');
  const key = forecastDriverKey(driver, month);
  if (basisPoints) overrides[key] = basisPoints;
  else delete overrides[key];
}

export function changePlan(
  overrides: Readonly<Overrides>,
  edits: readonly Edit[],
): Overrides {
  const changed = { ...overrides };
  for (const { row, month, value } of edits) {
    if (!FORECAST_KEYS.has(month))
      throw new RangeError(
        'Historical actuals are protected. Paste into forecast months only.',
      );
    const cents = toCents(value, row, month);
    if (cents === null)
      throw new RangeError(
        'Enter an amount from 0 to 100,000,000 with up to two decimals, or a supported formula.',
      );
    if (row.values[month] !== cents)
      changed[planningKey(row.id, month)] = cents;
  }
  return changed;
}

export function adjustForecast(
  overrides: Readonly<Overrides>,
  rows: readonly PlanningRow[],
  basisPoints: number,
): Overrides {
  if (
    !Number.isInteger(basisPoints) ||
    basisPoints < -10_000 ||
    basisPoints > 100_000
  ) {
    throw new RangeError('Enter an adjustment from −100% to 1,000%.');
  }
  const changed = { ...overrides };
  for (const row of rows) {
    for (const month of FORECAST_MONTHS) {
      const proposed = Math.round(
        (row.values[month] * (10_000 + basisPoints)) / 10_000,
      );
      if (proposed > MAX_FORECAST_CENTS)
        throw new RangeError(
          'The suggested amount exceeds the scenario limit.',
        );
      if (proposed !== row.values[month])
        changed[planningKey(row.id, month)] = proposed;
    }
  }
  return changed;
}
