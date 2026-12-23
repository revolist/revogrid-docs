import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ACTUAL_THROUGH,
  ENTITIES,
  FORECAST_MONTHS,
  MONTHS,
  createFinancialModel,
  expandLedgerRow,
  formatValue,
  makeMonth,
  makePeriods,
  planningKey,
  translate,
} from './index.ts';
import type { ReportOptions, ReportPeriod, ReportRow } from './index.ts';

const model = createFinancialModel();
const [q1, q2, ytd, fy] = makePeriods('quarterly');
const scope: ReportOptions = { entities: ['gb', 'de'], currency: 'EUR' };
const rows = model.ledger(scope);
const get = (report: ReportRow[], id: string, period: ReportPeriod) =>
  report.find((row) => row.id === id)!.cells[period.id];
const actual = (report: ReportRow[], id: string, period: ReportPeriod) =>
  get(report, id, period).actual!;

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
