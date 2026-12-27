import assert from 'node:assert/strict';
import test from 'node:test';
import {
  fixture,
  mapInvoiceSlice,
  reconcile,
} from '../../../compare/flexmonster-reconciliation.mjs';

for (const [operation, approved, incorrect] of [
  ['sum', [190, 50, 240], [120, 120, 240]],
  ['average', [95, 50, 80], [120, 60, 80]],
]) {
  test(
    operation + ' catches region errors even when the total agrees',
    async () => {
      const wrong = await reconcile(operation, 'delivery');
      assert.deepEqual(
        wrong.map((row) => row.value),
        incorrect,
      );
      assert.deepEqual(
        wrong.map((row) => row.target),
        approved,
      );
      assert.deepEqual(
        wrong.map((row) => row.delta),
        incorrect.map((value, i) => value - approved[i]),
      );
      const fixed = await reconcile(operation, 'billing');
      assert.deepEqual(
        fixed.map((row) => row.value),
        approved,
      );
      assert.deepEqual(
        fixed.map((row) => row.delta),
        [0, 0, 0],
      );
    },
  );
}

test('rejects unknown fields or aggregations', () => {
  assert.throws(() => fixture('sum', 'customer'), /Unsupported mapping/);
  assert.throws(() => fixture('median', 'billing'), /Unsupported mapping/);
});

// Shape returned by Flexmonster getReport().slice for the local JSON example.
const saved = {
  rows: [{ uniqueName: 'Region' }],
  columns: [{ uniqueName: '[Measures]' }],
  measures: [{ uniqueName: 'Amount', aggregation: 'average' }],
};

test('maps the saved average without modifying the original slice', () => {
  const input = structuredClone(saved);
  const report = mapInvoiceSlice(input, 'billing');
  assert.deepEqual(input, saved);
  assert.deepEqual(report.fields, [
    { id: 'Region', sourceProp: 'billing' },
    { id: 'Amount', sourceProp: 'amount' },
  ]);
  assert.deepEqual(report.rows, ['Region']);
  assert.deepEqual(report.columns, []);
  assert.equal(report.measures[0].aggregator, 'avg');
});

test('rejects unsupported slice features instead of silently dropping them', () => {
  for (const slice of [
    null,
    { ...saved, reportFilters: [{ uniqueName: 'Year' }] },
    {
      ...saved,
      rows: [{ uniqueName: 'Region', filter: { members: ['North'] } }],
    },
    { ...saved, columns: [{ uniqueName: 'Year' }] },
    { ...saved, measures: [...saved.measures, { uniqueName: 'Tax' }] },
    { ...saved, measures: [{ ...saved.measures[0], formula: 'sum("Tax")' }] },
  ]) {
    assert.throws(
      () => mapInvoiceSlice(slice, 'billing'),
      /Unsupported mapping/,
    );
  }
});

test('replays the saved 2.9.145 slices and stops on a North-only report', async () => {
  const { readFile } = await import('node:fs/promises');
  const { invoiceSlice, reconcileSlice } =
    await import('../../../compare/flexmonster-reconciliation.mjs');
  const read = async (name) =>
    JSON.parse(
      await readFile(
        new URL(
          `../../../public/compare/flexmonster/${name}.json`,
          import.meta.url,
        ),
        'utf8',
      ),
    );
  for (const operation of ['sum', 'average']) {
    const slice = await read(operation);
    assert.deepEqual(invoiceSlice(operation), slice);
    const result = await reconcileSlice(slice, 'billing');
    assert.deepEqual(
      result.map((row) => row.delta),
      [0, 0, 0],
    );
  }
  const filtered = await read('filtered');
  assert.deepEqual(invoiceSlice('sum', true), filtered);
  await assert.rejects(
    reconcileSlice(filtered, 'billing'),
    /rows\[0\]\.filter/,
  );
});
