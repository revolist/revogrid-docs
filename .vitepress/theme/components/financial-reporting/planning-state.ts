import { evaluateRawValuesFormula } from '@revolist/revogrid-pro';
import { ACTUAL_THROUGH, FORECAST_MONTHS, planningKey } from './finance';
import type { FinancialModel, PlanningRow } from './finance';

export type Overrides = Record<string, number>;
type Edit = { row: PlanningRow; month: string; value: unknown };

interface History {
  undo: Overrides[];
  redo: Overrides[];
}

const modelHistories = new WeakMap<FinancialModel, Map<string, History>>();
const MAX_CENTS = 10_000_000_000;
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

function formulaValue(text: string, row: PlanningRow, month: string): unknown {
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
  row: PlanningRow,
  month: string,
): number | null {
  const text = String(value ?? '').trim();
  if (typeof value === 'string' && !text.startsWith('=')) {
    if (!DECIMAL.test(text)) return null;
    const [units, fraction = ''] = text.replaceAll(',', '').split('.');
    const cents = Number(units) * 100 + Number(fraction.padEnd(2, '0'));
    return Number.isSafeInteger(cents) && cents <= MAX_CENTS ? cents : null;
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
  return Number.isSafeInteger(cents) && cents <= MAX_CENTS ? cents : null;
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

export function increaseAdvertising(
  overrides: Readonly<Overrides>,
  rows: readonly PlanningRow[],
): Overrides {
  const changed = { ...overrides };
  for (const row of rows) {
    if (row.accountId !== 'advertising') continue;
    for (const month of FORECAST_MONTHS) {
      const proposed = Math.floor((row.values[month] * 115 + 50) / 100);
      if (proposed > MAX_CENTS)
        throw new RangeError(
          'The suggested amount exceeds the scenario limit.',
        );
      changed[planningKey(row.id, month)] = proposed;
    }
  }
  return changed;
}
