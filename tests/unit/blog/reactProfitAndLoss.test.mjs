import test from 'node:test';
import assert from 'node:assert/strict';
import {
  aprilAccounts,
  balances,
  base,
  formatCents,
  statement,
} from '../../../blog/react-profit-and-loss-statement/statement.ts';

test('moving packing changes margin by eight percentage points and preserves earnings', () => {
  const prior = statement(balances, { ...base, 5100: 'overhead' });
  const next = statement(balances, { ...base, 5100: 'direct' });
  assert.equal(prior.margin, 0.5);
  assert.equal(next.margin, 0.42);
  assert.equal(prior.net, 1_800_000);
  assert.equal(next.net, prior.net);
  assert.deepEqual(
    next.lines.map((row) => row.cents),
    [
      10_000_000, -5_800_000, 4_200_000, -2_000_000, 2_200_000, -400_000,
      1_800_000,
    ],
  );
});

test('missing mapping blocks the statement, then recovery works without mutating the source', () => {
  const before = structuredClone(balances);
  assert.deepEqual(statement(balances, base), {
    error: 'Map account 5100 before reporting.',
  });
  assert.equal(
    statement(balances, { ...base, 5100: 'direct' }).gross,
    4_200_000,
  );
  assert.deepEqual(balances, before);
});

test('suppress the ratio on zero sales and reject fractional cents or unsafe totals', () => {
  assert.equal(statement([{ account: '5000', cents: -5 }], base).margin, null);
  assert.ok(statement([{ account: '5000', cents: 1.5 }], base).error);
  assert.ok(
    statement(
      [
        { account: '4000', cents: Number.MAX_SAFE_INTEGER },
        { account: '5000', cents: 1 },
      ],
      base,
    ).error,
  );
});

test('negative sales suppress the ratio and unsafe line totals stop reporting', () => {
  assert.equal(statement([{ account: '4000', cents: -5 }], base).margin, null);
  const entries = [
    { account: '4000', cents: Number.MAX_SAFE_INTEGER },
    { account: '4001', cents: 1 },
  ];
  assert.match(
    statement(entries, { ...base, 4001: 'sales' }).error,
    /Subtotal exceeds the safe integer range/,
  );
});

test('signed balances produce the same exact totals in any order', () => {
  const entries = [
    { account: '4000', cents: Number.MAX_SAFE_INTEGER },
    { account: '4001', cents: 2 },
    { account: '4002', cents: -3 },
  ];
  const map = { ...base, 4001: 'sales', 4002: 'sales' };
  const result = statement(entries, map);
  assert.equal(result.net, Number.MAX_SAFE_INTEGER - 1);
  assert.deepEqual(statement([...entries].reverse(), map), result);
  assert.match(statement(entries.slice(0, 2), map).error, /safe integer/);
});

test('the close checklist catches omitted accounts, including an empty feed', () => {
  const map = { ...base, 5100: 'direct' };
  const partial = balances.filter((row) => row.account !== '5100');
  assert.equal(statement(partial, map).net, 2_600_000);
  assert.deepEqual(statement(partial, map, aprilAccounts), {
    error: 'Missing balance for account 5100. Restore the feed.',
  });
  assert.match(statement([], map, aprilAccounts).error, /4000/);
  assert.equal(statement(balances, map, aprilAccounts).net, 1_800_000);
});

test('zero activity is present and expense reversals retain their sign', () => {
  const map = { ...base, 5100: 'direct' };
  const zero = balances.map((row) =>
    row.account === '5100' ? { ...row, cents: 0 } : row,
  );
  assert.equal(statement(zero, map, aprilAccounts).net, 2_600_000);
  const refund = statement(
    balances.map((row) =>
      row.account === '5100' ? { ...row, cents: row.cents + 10000 } : row,
    ),
    map,
    aprilAccounts,
  );
  assert.equal(refund.gross, 4_210_000);
  assert.equal(refund.net, 1_810_000);
});

test('unknown accounts and invalid bucket names never yield partial results', () => {
  assert.match(statement([{ account: '9999', cents: 1 }], base).error, /9999/);
  assert.match(statement(balances, { ...base, 5100: 'other' }).error, /5100/);
});

test('duplicate monthly balances cannot count packing twice', () => {
  const doubled = [...balances, { ...balances[2] }];
  const result = statement(doubled, { ...base, 5100: 'direct' }, aprilAccounts);
  assert.match(result.error, /Duplicate balance for account 5100/);
  assert.equal(result.lines, undefined);
});

test('exact signed USD display from a penny to the safe-integer limit', () => {
  assert.equal(formatCents(-1), '-$0.01');
  assert.equal(formatCents(0), '$0.00');
  assert.equal(formatCents(199), '$1.99');
  assert.equal(formatCents(Number.MAX_SAFE_INTEGER), '$90,071,992,547,409.91');
  assert.equal(
    formatCents(-Number.MAX_SAFE_INTEGER),
    '-$90,071,992,547,409.91',
  );
  assert.throws(() => formatCents(1.5));
});
