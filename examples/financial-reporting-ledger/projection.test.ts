import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { createFinancialModel } from '../../.vitepress/theme/components/financial-reporting/finance/index.ts';
import { ledgerAccountFilter } from '../../.vitepress/theme/components/financial-reporting/ledger/ledger-accounts.ts';
import {
  createLedgerProjection,
  ledgerMatches,
  ledgerSizes,
} from '../../.vitepress/theme/components/financial-reporting/ledger/ledger-projection.ts';

const source = createFinancialModel().ledger();
for (const size of ledgerSizes) {
  test(`requests only the final block of the ${size}-posting projection`, () => {
    const projection = createLedgerProjection(source, size);
    const result = projection.load(size - 15, 128);
    assert.equal(result.total, size);
    assert.equal(result.data.length, 15);
    assert.equal(result.hasMore, false);
    assert.deepEqual(result, projection.load(size - 15, 128));
  });
}

test('does not materialize out-of-range postings', () => {
  const projection = createLedgerProjection(source, 1_000_000);
  assert.deepEqual(projection.load(1_000_000, 128), {
    total: 1_000_000,
    data: [],
    hasMore: false,
  });
});

test('preserves local and reporting cents and balances every split journal', () => {
  const first = source[0];
  const journal = source.filter((row) => row.journalId === first.journalId);
  const projection = createLedgerProjection(journal, 10_000);
  const debit = new Map<string, number>();
  const credit = new Map<string, number>();
  const totalByOriginal = new Map<string, number>();
  for (let skip = 0; skip < 10_000; skip += 150) {
    for (const row of projection.load(skip, 150).data) {
      const bySide = row.reportingAmount < 0 ? credit : debit;
      bySide.set(row.journalId, row.reportingAmount);
      const originalId = row.id.slice(0, row.id.lastIndexOf('-'));
      totalByOriginal.set(
        originalId,
        (totalByOriginal.get(originalId) ?? 0) + row.localAmount,
      );
    }
  }
  assert.equal(debit.size, 5_000);
  assert.equal(credit.size, 5_000);
  for (const [id, amount] of debit)
    assert.equal((credit.get(id) ?? 0) + amount, 0);
  for (const row of journal)
    assert.equal(totalByOriginal.get(row.id), row.localAmount);
});

test('applies search to base postings before projecting any matching block', () => {
  const projection = createLedgerProjection(source, 100_000, ' Cash ');
  const page = projection.load(0, 128);
  assert.ok(page.total > 0 && page.total < 100_000);
  assert.ok(page.data.every((row) => ledgerMatches(row, 'cash')));
  const absent = createLedgerProjection(
    source,
    100_000,
    '___not-present___',
  ).load(0, 128);
  assert.deepEqual(absent, { total: 0, data: [], hasMore: false });
});

test('matches projected journal IDs and references without changing split amounts', () => {
  const size = 1_000_000;
  const projection = createLedgerProjection(source, size);
  const posting = projection.load(37, 1).data[0];
  const expected = projection.journal(posting.journalId);
  assert.equal(expected.length, 2);
  for (const identifier of [posting.journalId, posting.reference]) {
    const filtered = createLedgerProjection(
      source,
      size,
      identifier.toLowerCase(),
    );
    const page = filtered.load(0, 128);
    assert.equal(page.total, 2);
    assert.deepEqual(
      page.data,
      expected.toSorted((a, b) => a.id.localeCompare(b.id, 'en-US')),
    );
    assert.deepEqual(filtered.journal(posting.journalId), expected);
  }
  const absent = createLedgerProjection(
    source,
    size,
    `${source[0].journalId}-1000000`,
  );
  assert.equal(absent.load(0, 1).total, 0);
});

test('filters account groups and exact accounts without changing projected journal identity', () => {
  const size = 1_000_000;
  const accountIds = ledgerAccountFilter('sales');
  assert.deepEqual([...accountIds!].sort(), [
    'advertising',
    'commissions',
    'sales-operations',
  ]);
  const all = createLedgerProjection(source, size);
  const filtered = createLedgerProjection(source, size, '', accountIds);
  const first = filtered.load(0, 128);
  assert.ok(first.total > 128 && first.total < size);
  const last = filtered.load(first.total - 10, 128);
  assert.equal(last.data.length, 10);
  assert.ok(
    [...first.data, ...last.data].every(({ accountId }) =>
      accountIds!.has(accountId),
    ),
  );
  const posting = last.data[0];
  const exact = createLedgerProjection(
    source,
    size,
    posting.journalId,
    ledgerAccountFilter(posting.accountId),
  );
  assert.deepEqual(exact.load(0, 128).data, [posting]);
  const journal = exact.journal(posting.journalId);
  assert.deepEqual(journal, all.journal(posting.journalId));
  assert.equal(journal.length, 2);
  assert.equal(
    journal.reduce((amount, row) => amount + row.reportingAmount, 0),
    0,
  );
  assert.throws(() => ledgerAccountFilter('not-an-account'), /Invalid account/);
});

test('remote sort remains ordered across blocks', () => {
  const projection = createLedgerProjection(source, 500_000);
  const order = { date: 'asc', department: 'desc' } as const;
  const rows = [
    ...projection.load(555, 200, order).data,
    ...projection.load(755, 200, order).data,
  ];
  for (let index = 1; index < rows.length; index++) {
    const prior = rows[index - 1];
    const current = rows[index];
    assert.ok(prior.date <= current.date);
    if (prior.date === current.date)
      assert.ok(
        prior.department.localeCompare(current.department, 'en-US') >= 0,
      );
  }
  const desc = projection.load(0, 50, { date: 'desc' }).data;
  assert.ok(desc[0].date >= rows[0].date);
});
