import test from 'node:test';
import assert from 'node:assert/strict';
import {
  balances,
  base,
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

test('negative sales suppress the ratio and unsafe bucket sums stop reporting', () => {
  assert.equal(statement([{ account: '4000', cents: -5 }], base).margin, null);
  const entries = [
    { account: '4000', cents: Number.MAX_SAFE_INTEGER },
    { account: '4000', cents: 1 },
  ];
  assert.match(statement(entries, base).error, /4000/);
});
