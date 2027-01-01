import test from 'node:test';
import assert from 'node:assert/strict';
import {
  accounts,
  report,
} from '../../../blog/budget-vs-actual-javascript/variance.mjs';

test('income and expense increases offset while unplanned charges affect profit', () => {
  const { rows, profit } = report('feb');
  assert.deepEqual(
    rows.map((row) => row.impact),
    [3000, -3000, 1000, -1600],
  );
  assert.deepEqual(
    rows.map((row) => row.rate),
    [0.06, -0.15, 0.2, null],
  );
  assert.equal(profit.impact, -600);
  assert.equal(profit.rate, -0.024);
});

test('each period reconciles and YTD rates use combined budgets', () => {
  const before = structuredClone(accounts);
  for (const period of ['feb', 'jan', 'ytd']) {
    const { rows, profit } = report(period);
    assert.equal(
      rows.reduce((sum, row) => sum + row.impact, 0),
      profit.actual - profit.budget,
    );
  }
  assert.equal(report('jan').profit.impact, 2800);
  assert.equal(report('ytd').profit.rate, 2200 / 58000);
  assert.equal(report('ytd').rows[0].rate, 5000 / 120000);
  assert.deepEqual(accounts, before);
});

test('reject missing amounts, double-signed expenses and unknown periods', () => {
  for (const feb of [undefined, [null, 100], [-50, 20], [0], [1.5, 2]]) {
    assert.throws(() => report('ytd', [{ ...accounts[1], feb }]), /Materials/);
  }
  assert.throws(() => report('mar'), /period/);
  assert.equal(report('feb', [accounts[1]]).profit.rate, null);
  assert.equal(report('jan').rows[3].impact, 0);
});

test('changing only February fees can bring profit back to plan', () => {
  const scenario = structuredClone(accounts);
  scenario[3].feb[1] = 1000;
  assert.equal(report('feb', scenario).profit.impact, 0);
  assert.equal(report('ytd', scenario).profit.impact, 2800);
  assert.deepEqual(report('jan', scenario), report('jan'));
  assert.equal(report('feb').profit.impact, -600);
});

test('reject empty input and unsafe sums or differences, even with valid individual amounts', () => {
  const max = Number.MAX_SAFE_INTEGER;
  assert.throws(() => report('feb', []), /No accounts/);
  assert.throws(
    () => report('ytd', [{ ...accounts[0], feb: [max, 0] }]),
    /safe integer/,
  );
  assert.throws(
    () =>
      report('feb', [
        { ...accounts[0], feb: [max, 0] },
        { ...accounts[1], feb: [0, 1] },
      ]),
    /safe integer/,
  );
  assert.throws(
    () => report('feb', [{ ...accounts[0], feb: [max, 0] }, accounts[0]]),
    /safe integer/,
  );
});

test('profit stays exact when income and costs arrive in a different order', () => {
  const max = Number.MAX_SAFE_INTEGER;
  const large = { line: 'Sales', kind: 'income', jan: [max, max] };
  const small = { line: 'Other income', kind: 'income', jan: [2, 2] };
  const cost = { line: 'Costs', kind: 'cost', jan: [3, 3] };
  for (const data of [[large, small, cost], [cost, small, large]]) {
    const { profit } = report('jan', data);
    assert.equal(profit.budget, max - 1);
    assert.equal(profit.actual, max - 1);
  }
});

test('closed ledger keeps unbudgeted actuals and counts each budget once', async () => {
  const { february } =
    await import('../../../blog/budget-vs-actual-javascript/ledger.mjs');
  const plan = new Map([
    [400, 50000],
    [510, 20000],
    [520, 5000],
  ]);
  const postings = [
    { id: '1', account: 400, amount: 53000 },
    { id: '2', account: 510, amount: 8000 },
    { id: '3', account: 510, amount: 8500 },
    { id: '4', account: 510, amount: 7000 },
    { id: '5', account: 510, amount: -500 },
    { id: '6', account: 520, amount: 4000 },
    { id: '7', account: 525, amount: 1600 },
  ];
  const result = february(plan, postings, true);
  assert.deepEqual(result.unplanned, [525]);
  assert.deepEqual(result.profit, report('feb').profit);
  assert.equal(february(plan, postings.slice(0, -1), true).profit.impact, 1000);
  assert.equal(february(plan, [], true).rows[0].actual, 0);
  assert.throws(() => february(plan, [], false), /complete/);
  assert.throws(() => february(plan, [], 'false'), /complete/);
  assert.throws(
    () => february(plan, [{ id: '8', account: 999, amount: 20 }], true),
    /Unmapped/,
  );
  assert.throws(
    () => february(plan, [{ id: '8', account: 510, amount: -1 }], true),
    /net actual/,
  );
  assert.throws(
    () => february(plan, [...postings, postings[1]], true),
    /Duplicate posting 2/,
  );
});

test('a late reversal preserves an exact net balance near the integer limit', async () => {
  const { february } =
    await import('../../../blog/budget-vs-actual-javascript/ledger.mjs');
  const max = Number.MAX_SAFE_INTEGER;
  const plan = new Map([[510, max]]);
  const postings = [
    { id: '1', account: 510, amount: max },
    { id: '2', account: 510, amount: 2 },
    { id: '3', account: 510, amount: -3 },
  ];
  assert.equal(february(plan, postings, true).rows[0].actual, max - 1);
  assert.equal(february(plan, postings, true).profit.impact, 1);
  assert.throws(() => february(plan, postings.slice(0, 2), true), /net actual/);
});
