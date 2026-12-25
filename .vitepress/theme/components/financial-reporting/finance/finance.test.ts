import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ACTUAL_THROUGH,
  ENTITIES,
  FORECAST_MONTHS,
  MONTHS,
  PLAN_ACTUAL_MONTHS,
  balanceSheetPeriods,
  createFinancialModel,
  expandLedgerRow,
  formatValue,
  makeMonth,
  makePeriods,
  planningKey,
  translate,
} from './index.ts';
import type { ReportOptions, ReportPeriod, ReportRow } from './index.ts';

import { makeStatementBridge } from '../statement-bridge.ts';

import { FORECAST_PROFILE_KEY, forecastDriverKey } from './forecast.ts';
import { explainStatement } from './explanation.ts';

const model = createFinancialModel();
const [q1, q2, ytd, fy] = makePeriods('quarterly');
const scope: ReportOptions = { entities: ['gb', 'de'], currency: 'EUR' };
const rows = model.ledger(scope);
const get = (report: ReportRow[], id: string, period: ReportPeriod) =>
  report.find((row) => row.id === id)!.cells[period.id];

test('balance sheet opening uses the close before the window, including forecast months', () => {
  const options = { ...scope, comparison: 'previous-period' } as const;
  for (const [period, previousMonth] of [
    [q2, '2026-03'],
    [makeMonth('2026-09'), '2026-08'],
    [makePeriods('rolling').at(-1)!, '2025-06'],
  ] as const) {
    const openingPeriod = makeMonth(previousMonth);
    const opening = get(
      model.report('balance-sheet', [openingPeriod], scope),
      'cash',
      openingPeriod,
    ).actual;
    const cell = get(
      model.report('balance-sheet', [period], options),
      'cash',
      period,
    );
    assert.notEqual(opening, null);
    assert.equal(cell.comparison, opening);
    assert.equal(cell.variance, cell.actual! - opening!);
    assert.equal(
      model.drill('cash', period, options, 'comparison', 'balance-sheet').total,
      opening,
    );
  }
});

test('balance sheet presents each closing date once without changing the quarter window', () => {
  const periods = balanceSheetPeriods([q1, q2, ytd, fy]);
  assert.deepEqual(
    periods.map(({ id, label }) => [id, label]),
    [
      ['q1', 'As of 31 Mar 2026'],
      ['q2', 'As of 30 Jun 2026'],
      ['fy', 'As of 31 Dec 2026'],
    ],
  );
  assert.equal(periods[1].start, '2026-04');
});
const actual = (report: ReportRow[], id: string, period: ReportPeriod) =>
  get(report, id, period).actual!;

test('treasury postings use local minor units at the entity’s business scale', () => {
  const june = makeMonth('2026-06');
  const cashFlow = model.report('cash-flow', [june], {
    entities: ['us'],
    currency: 'USD',
  });
  assert.equal(actual(cashFlow, 'capex', june), -18_000_000);
  const balances = model.report('balance-sheet', [ytd, fy], {
    currency: 'USD',
  });
  assert.ok(actual(balances, 'cash', ytd) > 0);
  assert.ok(actual(balances, 'cash', fy) > 0);
});

for (const month of MONTHS) {
  test(`${month} reconciles income, closing balances and movements`, () => {
    const period = makeMonth(month);
    const [income, balance, cash] = (
      ['profit-loss', 'balance-sheet', 'cash-flow'] as const
    ).map((view) => model.report(view, [period], scope));
    const assets = actual(balance, 'total-assets', period);
    const liabilities = actual(balance, 'total-liabilities', period);
    const equity = actual(balance, 'total-equity', period);
    assert.ok(assets > 0);
    assert.equal(assets, liabilities + equity);
    assert.equal(
      actual(cash, 'closing-cash', period),
      actual(balance, 'cash', period),
    );
    assert.equal(
      actual(cash, 'net-income', period),
      actual(income, 'net-income', period),
    );
    const opening = actual(cash, 'opening-cash', period);
    const movement = actual(cash, 'net-cash-movement', period);
    assert.equal(
      opening + movement + actual(cash, 'fx-effect', period),
      actual(cash, 'closing-cash', period),
    );
    assert.equal(get(balance, 'balance-check', period).comparison, 0);
    assert.equal(get(cash, 'cash-check', period).comparison, 0);
  });
}

test('two ledger legs balance in both currencies for every historical journal', () => {
  const sums = new Map<
    string,
    { local: number; reporting: number; legs: number }
  >();
  for (const row of rows) {
    const group = sums.get(row.journalId) ?? {
      local: 0,
      reporting: 0,
      legs: 0,
    };
    group.legs += 1;
    group.local += row.localAmount;
    group.reporting += row.reportingAmount;
    sums.set(row.journalId, group);
  }
  assert.ok(sums.size > 5000);
  for (const entry of sums.values())
    assert.deepEqual(entry, { local: 0, reporting: 0, legs: 2 });
});

test('each version of the synthetic generator is deterministic and seeded', () => {
  const period = makeMonth('2025-02');
  assert.deepEqual(
    model.ledger(scope, period),
    createFinancialModel().ledger(scope, period),
  );
  assert.notDeepEqual(
    model.ledger(scope, period),
    createFinancialModel(42).ledger(scope, period),
  );
});

test('quarterly activity sums months and equivalent YTD windows agree', () => {
  const months = ['2026-04', '2026-05', '2026-06'].map(makeMonth);
  const statement = model.report(
    'profit-loss',
    [q1, q2, ytd, ...months],
    scope,
  );
  for (const row of statement) {
    if (row.kind === 'ratio') continue;
    const monthly = months.reduce(
      (sum, period) => sum + (row.cells[period.id].actual ?? 0),
      0,
    );
    assert.equal(row.cells.q2.actual, monthly, row.label);
    assert.equal(
      row.cells.ytd.actual,
      (row.cells.q1.actual ?? 0) + monthly,
      row.label,
    );
  }
});

test('quarterly balance takes the closing month rather than summing stocks', () => {
  const months = ['2026-04', '2026-05', '2026-06'].map(makeMonth);
  const balance = model.report('balance-sheet', [q2, ...months], scope);
  assert.equal(
    actual(balance, 'total-assets', q2),
    actual(balance, 'total-assets', months[2]),
  );
  assert.notEqual(
    actual(balance, 'total-assets', q2),
    months.reduce(
      (sum, month) => sum + actual(balance, 'total-assets', month),
      0,
    ),
  );
});

test('P&L directly reconciles to filtered, translated ledger posts', () => {
  const options = { ...scope, departments: ['Marketing'] };
  const expected = model
    .ledger(options, q2)
    .filter((row) => row.accountId === 'advertising')
    .reduce((sum, row) => sum + row.reportingAmount, 0);
  const statement = model.report('profit-loss', [q2], options);
  assert.ok(expected > 0);
  assert.equal(actual(statement, 'advertising', q2), expected);
  const drill = model.drill('advertising', q2, options);
  assert.equal(
    drill.rows.reduce((sum, row) => sum + row.reportingAmount, 0),
    expected,
  );
  assert.ok(
    drill.rows.every(
      (row) =>
        row.department === 'Marketing' &&
        options.entities?.includes(row.entity),
    ),
  );
});

test('unusual advertising spend creates an unfavorable expense variance', () => {
  const may = makeMonth('2026-05');
  const options = { entities: ['us'] };
  const advertising = get(
    model.report('profit-loss', [may], options),
    'advertising',
    may,
  );
  const drill = model.drill('advertising', may, options);
  assert.ok(advertising.variance! > 0);
  assert.equal(advertising.favorable, false);
  assert.ok(
    drill.rows.some(
      (row) =>
        row.type === 'Campaign true-up' &&
        row.counterparty === 'Brightline Media',
    ),
  );
});

test('consolidated margin divides consolidated components', () => {
  const report = model.report('profit-loss', [q2], { currency: 'USD' });
  const consolidated = actual(report, 'gross-margin', q2);
  assert.equal(
    consolidated,
    Math.round(
      (10_000 * actual(report, 'gross-profit', q2)) /
        actual(report, 'revenue', q2),
    ),
  );
  const singleMargins = ENTITIES.map(({ id }) =>
    actual(
      model.report('profit-loss', [q2], { entities: [id] }),
      'gross-margin',
      q2,
    ),
  );
  assert.notEqual(
    consolidated,
    Math.round(
      singleMargins.reduce((sum, margin) => sum + margin, 0) /
        singleMargins.length,
    ),
  );
  assert.equal(get(report, 'gross-margin', q2).variancePercent, null);
});

test('filtered empty revenue makes gross margin unavailable', () => {
  const report = model.report('profit-loss', [q2], {
    departments: ['Marketing'],
  });
  assert.equal(get(report, 'gross-margin', q2).actual, null);
});

test('previous year uses corresponding historical window and leaves missing data blank', () => {
  const period = makePeriods('quarterly', 2025)[1];
  const previous = makePeriods('quarterly', 2024)[1];
  const report = model.report('profit-loss', [period], {
    comparison: 'previous-year',
  });
  const previousReport = model.report('profit-loss', [previous], {
    comparison: 'previous-year',
  });
  assert.equal(
    get(report, 'revenue', period).comparison,
    actual(previousReport, 'revenue', previous),
  );
  assert.equal(get(previousReport, 'revenue', previous).comparison, null);
});

test('previous period uses a same-length window', () => {
  const report = model.report('profit-loss', [q1, q2], {
    comparison: 'previous-period',
  });
  assert.equal(
    get(report, 'revenue', q2).comparison,
    actual(report, 'revenue', q1),
  );
});

test('local currency requires one legal entity and preserves native amounts', () => {
  assert.throws(
    () => model.report('profit-loss', [q1], { currency: 'local' }),
    RangeError,
  );
  const localRows = model.ledger({ entities: ['gb'], currency: 'local' }, q1);
  assert.ok(
    localRows.every(
      (row) =>
        row.localAmount === row.reportingAmount && row.currency === 'GBP',
    ),
  );
  const translated = model.ledger({ entities: ['gb'], currency: 'EUR' }, q1);
  assert.ok(
    translated.every(
      (row) => row.reportingAmount === translate(row.localAmount, 'GBP', 'EUR'),
    ),
  );
  assert.equal(translate(10_000, 'GBP', 'EUR'), 11_659);
});

test('budget and forecast variance drill alerts preserve the underlying values', () => {
  const statement = model.report('profit-loss', [fy], scope);
  const selected = get(statement, 'gross-margin', fy);
  const details = model.drill('gross-margin', fy, scope, 'variance');
  assert.equal(details.total, selected.variance);
  assert.equal(details.rows.length, 0);
  assert.deepEqual(
    details.breakdown.map((part) => part.value),
    [selected.actual, selected.comparison, selected.variance],
  );
  const margin = model.drill('gross-margin', q2, scope);
  assert.equal(margin.rows.length, 0);
  assert.deepEqual(
    margin.breakdown.map((part) => part.label),
    ['Gross Profit', 'Revenue'],
  );
});

test('balance account drill reconciles opening and transaction movement to closing', () => {
  const drill = model.drill('payables', q2, scope, 'actual', 'balance-sheet');
  assert.ok(drill.rows.length > 0);
  assert.equal(
    drill.total,
    drill.opening! +
      drill.rows.reduce((sum, row) => sum + row.reportingAmount, 0),
  );
});

test('forecast edits roll into EBITDA, income, cash and equity with budget unchanged', () => {
  const options = { entities: ['us'], scenario: 'Base Case' };
  const row = model
    .planning(options)
    .find((item) => item.accountId === 'advertising')!;
  const july = FORECAST_MONTHS[0];
  const amount = row.values[july];
  const delta = Math.round(amount * 0.15);
  const overrides = { [planningKey(row.id, july)]: amount + delta };
  const edit = { ...options, overrides };
  const baseline = model.report('profit-loss', [q2, fy], options);
  const forecast = model.report('profit-loss', [q2, fy], edit);
  assert.equal(
    actual(forecast, 'ebitda', fy),
    actual(baseline, 'ebitda', fy) - delta,
  );
  assert.equal(
    actual(forecast, 'net-income', fy),
    actual(baseline, 'net-income', fy) - delta,
  );
  assert.deepEqual(
    get(forecast, 'advertising', q2),
    get(baseline, 'advertising', q2),
  );
  assert.equal(
    get(forecast, 'advertising', fy).comparison,
    get(baseline, 'advertising', fy).comparison,
  );
  assert.equal(
    actual(model.report('balance-sheet', [fy], edit), 'balance-check', fy),
    0,
  );
  assert.equal(
    actual(model.report('cash-flow', [fy], edit), 'cash-check', fy),
    0,
  );
  assert.deepEqual(
    model.report('profit-loss', [q2, fy], { ...edit, overrides: {} }),
    baseline,
  );
});

test('scenario progression and plan locks apply uniformly', () => {
  const pessimistic = model.report('profit-loss', [q2, fy], {
    scenario: 'Conservative',
  });
  const optimistic = model.report('profit-loss', [q2, fy], {
    scenario: 'Optimistic',
    overrides: { 'us:advertising:2026-06': 1 },
  });
  assert.ok(
    actual(optimistic, 'net-income', fy) >
      actual(pessimistic, 'net-income', fy),
  );
  assert.equal(
    actual(optimistic, 'net-income', q2),
    actual(pessimistic, 'net-income', q2),
  );
  assert.ok(
    model
      .planning()
      .every((row) =>
        Object.keys(row.values).every((month) => month > ACTUAL_THROUGH),
      ),
  );
});

test('pivot additive financial measures independently reconcile to statement', () => {
  const pivot = model.pivot(scope, ytd);
  const report = model.report('profit-loss', [ytd], scope);
  const sum = (id: 'revenue' | 'grossProfit' | 'ebitda' | 'netIncome') =>
    pivot.reduce((total, fact) => total + Math.round(fact[id] * 100), 0);
  for (const [pivotId, reportId] of [
    ['revenue', 'revenue'],
    ['grossProfit', 'gross-profit'],
    ['ebitda', 'ebitda'],
    ['netIncome', 'net-income'],
  ] as const) {
    assert.equal(sum(pivotId), actual(report, reportId, ytd));
  }
});

test('sampling a journal into display chunks preserves both legs and full totals', () => {
  const journal = rows.slice(0, 2);
  const splits = journal.flatMap((leg) =>
    Array.from({ length: 17 }, (_, index) => expandLedgerRow(leg, index, 17)),
  );
  assert.equal(new Set(splits.map((row) => row.id)).size, 34);
  assert.equal(new Set(splits.map((row) => row.journalId)).size, 17);
  for (const id of new Set(splits.map((row) => row.journalId))) {
    assert.equal(
      splits
        .filter((row) => row.journalId === id)
        .reduce((sum, row) => sum + row.reportingAmount, 0),
      0,
    );
  }
  assert.equal(
    splits.slice(0, 17).reduce((sum, row) => sum + row.reportingAmount, 0),
    journal[0].reportingAmount,
  );
});

test('presentation preserves cent precision, accounting negatives, and percentage points', () => {
  assert.equal(
    formatValue(-123456789, { currency: 'USD', decimals: 2 }),
    '($1,234,567.89)',
  );
  assert.equal(
    formatValue(123456789, { scale: 'millions', decimals: 2 }),
    '1.23',
  );
  assert.equal(formatValue(210, { kind: 'points', decimals: 2 }), '2.10 pp');
  assert.equal(formatValue(0, { zeroAsDash: true }), '—');
  assert.equal(formatValue(null), '—');
});

test('selected subtotal and cash bridge movements exactly reconcile in a filtered reporting currency', () => {
  const income = model.report('profit-loss', [q2], scope);
  for (const [selected, expected] of [
    ['ebitda', 'ebitda'],
    ['net-income', 'net-income'],
    ['research', 'research'],
    ['advertising', 'ebitda'],
  ]) {
    const bridge = makeStatementBridge(
      income,
      q2.id,
      'variance',
      'Budget',
      selected,
    );
    assert.ok(bridge);
    const cell = get(income, expected, q2);
    assert.deepEqual(
      bridge.summary.map((metric) => metric.cents),
      [cell.comparison, cell.actual, cell.variance],
    );
    assert.equal(
      bridge.steps.slice(0, -1).reduce((sum, step) => sum + step.cents, 0),
      cell.variance,
    );
    assert.equal(bridge.steps.at(-1)?.cents, cell.variance);
  }
  const cash = model.report('cash-flow', [q2], scope);
  const bridge = makeStatementBridge(cash, q2.id, 'cash', 'Budget');
  assert.ok(bridge);
  const opening = actual(cash, 'opening-cash', q2);
  const closing = actual(cash, 'closing-cash', q2);
  assert.deepEqual(
    bridge.summary.map((metric) => metric.cents),
    [opening, closing - opening, closing],
  );
  assert.equal(
    bridge.steps.slice(0, -1).reduce((sum, step) => sum + step.cents, 0),
    closing,
  );
  assert.equal(bridge.steps.at(-1)?.cents, closing);
  assert.equal(
    makeStatementBridge(income, 'unavailable', 'variance', 'Budget'),
    undefined,
  );
});

test('planning shows each closed month at transaction precision and retains open months separately', () => {
  const options = { entities: ['us'], currency: 'local' } as const;
  const advertising = model
    .planning(options)
    .find((row) => row.accountId === 'advertising')!;
  assert.deepEqual(Object.keys(advertising.historical), PLAN_ACTUAL_MONTHS);
  assert.deepEqual(Object.keys(advertising.values), FORECAST_MONTHS);
  for (const month of PLAN_ACTUAL_MONTHS) {
    assert.equal(
      advertising.historical[month],
      model.drill('advertising', makeMonth(month), options).total,
    );
  }
});

test('entity planning projection uses the same translated posting cents as the statements', () => {
  const month = FORECAST_MONTHS[0];
  const period = makeMonth(month);
  for (const entity of ENTITIES) {
    for (const currency of ['USD', 'EUR', 'GBP'] as const) {
      const options = { entities: [entity.id], currency };
      for (const row of model.planning(options)) {
        const input = row.values[month] + 117;
        const forecast = model
          .report('profit-loss', [period], {
            ...options,
            overrides: { [planningKey(row.id, month)]: input },
          })
          .find((line) => line.id === row.accountId)!;
        assert.equal(
          model.forecastAccountAmount(row, month, input, currency),
          forecast.cells[month].actual,
        );
      }
    }
  }
});

test('forecast assumptions flow through statements and ledgers without changing closed periods or budget', () => {
  const july = makeMonth('2026-07');
  const august = makeMonth('2026-08');
  const june = makeMonth('2026-06');
  const planOptions = {
    entities: ['us'],
    scenario: 'Board plan',
    overrides: {
      [FORECAST_PROFILE_KEY]: 1,
      [forecastDriverKey('subscription-growth', july.id)]: 1500,
      [forecastDriverKey('cost-inflation', july.id)]: 1000,
    },
  };
  const expected = model.report('profit-loss', [june, july, august], {
    entities: ['us'],
    scenario: 'Optimistic',
  });
  const result = model.report('profit-loss', [june, july, august], planOptions);
  assert.equal(
    actual(result, 'enterprise-subscriptions', july),
    Math.round(actual(expected, 'enterprise-subscriptions', july) * 1.15),
  );
  assert.equal(
    actual(result, 'advertising', july),
    Math.round(actual(expected, 'advertising', july) * 1.1),
  );
  assert.equal(
    actual(result, 'depreciation', july),
    actual(expected, 'depreciation', july),
  );
  assert.equal(
    actual(result, 'enterprise-subscriptions', june),
    actual(expected, 'enterprise-subscriptions', june),
  );
  assert.equal(
    actual(result, 'enterprise-subscriptions', august),
    actual(expected, 'enterprise-subscriptions', august),
  );
  assert.equal(
    get(result, 'enterprise-subscriptions', july).comparison,
    get(expected, 'enterprise-subscriptions', july).comparison,
  );
  const local = model
    .planning(planOptions)
    .find(({ accountId }) => accountId === 'enterprise-subscriptions')!;
  assert.equal(
    local.values[july.id],
    actual(result, 'enterprise-subscriptions', july),
  );
  const explicit = model.report('profit-loss', [july], {
    ...planOptions,
    overrides: {
      ...planOptions.overrides,
      [planningKey(local.id, july.id)]: 120_051,
    },
  });
  assert.equal(actual(explicit, 'enterprise-subscriptions', july), 120_051);
  assert.equal(
    actual(model.report('cash-flow', [july], planOptions), 'net-income', july),
    actual(result, 'net-income', july),
  );
});

test('working-capital components reconcile to operating cash and the posting drill-through', () => {
  const componentIds = [
    'working-receivables',
    'working-inventory-prepaids',
    'working-payables-accruals',
  ];
  const cash = model.report('cash-flow', [q2], scope);
  const componentTotal = componentIds.reduce(
    (sum, id) => sum + actual(cash, id, q2),
    0,
  );
  assert.equal(actual(cash, 'working-capital', q2), componentTotal);
  assert.equal(
    model.drill('working-capital', q2, scope, 'actual', 'cash-flow').breakdown
      .length,
    componentIds.length,
  );
  for (const id of componentIds) {
    const component = model.drill(id, q2, scope, 'actual', 'cash-flow');
    assert.equal(
      component.rows.reduce((sum, entry) => sum + entry.reportingAmount, 0),
      actual(cash, id, q2),
    );
  }
  assert.equal(
    actual(cash, 'closing-cash', q2),
    actual(model.report('balance-sheet', [q2], scope), 'cash', q2),
  );
});
test('variance driver ranking reconciles signed EBITDA contributions', () => {
  const rows = model.report('profit-loss', [q2], scope);
  const row = rows.find(({ id }) => id === 'ebitda')!;
  const { drivers } = explainStatement(
    'profit-loss',
    rows,
    row,
    q2.id,
    'variance',
    { actual: 'Actual', comparison: 'Budget' },
  );
  assert.ok(drivers.length > 1);
  assert.equal(
    drivers.reduce((sum, { value }) => sum + value, 0),
    row.cells[q2.id].variance,
  );
  for (const [index, driver] of drivers.entries()) {
    if (!driver.rowId) continue;
    if (index > 0)
      assert.ok(Math.abs(drivers[index - 1].value) >= Math.abs(driver.value));
    const source = rows.find(({ id }) => id === driver.rowId)!;
    const factor = source.polarity === 'lower' ? -1 : 1;
    assert.equal(driver.value, source.cells[q2.id].variance! * factor);
  }
});

test('variance trends use the comparable monthly offsets within the selected period', () => {
  const options = { ...scope, comparison: 'previous-period' as const };
  const rows = model.report('profit-loss', [q2], options);
  const expected = rows.find(({ id }) => id === 'revenue')!.cells[q2.id];
  const trend = model.statementTrend('profit-loss', 'revenue', q2, options);
  assert.equal(trend.length, 12);
  assert.equal(trend[0].label, 'Jul 2025');
  const months = trend.slice(-3);
  assert.deepEqual(
    months.map(({ label }) => label),
    ['Apr 2026', 'May 2026', 'Jun 2026'],
  );
  assert.equal(
    months.reduce((sum, { actual }) => sum + actual!, 0),
    expected.actual,
  );
  assert.equal(
    months.reduce((sum, { comparison }) => sum + comparison!, 0),
    expected.comparison,
  );
});
