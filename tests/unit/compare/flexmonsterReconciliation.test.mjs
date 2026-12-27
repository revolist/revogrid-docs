import assert from 'node:assert/strict';
import test from 'node:test';
import {
  fixture,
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
        wrong.map((row) => row.delta === 0),
        [false, false, true],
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
