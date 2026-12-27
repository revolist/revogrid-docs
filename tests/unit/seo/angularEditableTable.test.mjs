import test from 'node:test';
import assert from 'node:assert/strict';
import {
  drafts,
  initial,
  validate,
} from '../../../blog/angular-editable-table/stock.ts';

test('a blank stays distinct from a zero minimum', () => {
  const rows = drafts(initial);
  for (const raw of ['', ' ', '-1', '12x', '1e2', '2.5', '10000', null]) {
    rows[0].min = raw;
    assert.equal(validate(rows).values, null);
    assert.match(validate(rows).errors[0], /Bolts · Min needs/);
  }
  rows[0].min = ' 0 ';
  rows[0].max = '9999';
  assert.deepEqual(validate(rows).values[0], {
    sku: 'Bolts',
    min: 0,
    max: 9999,
  });
});

test('both cells must parse before checking the range and every row must pass', () => {
  const rows = drafts(initial);
  rows[0].min = '30';
  rows[1].min = '';
  rows[1].max = '2x';
  assert.equal(validate(rows).errors.length, 3);
  rows[0].min = '35';
  assert.match(validate(rows).errors[0], /must be below/);
  rows[0].max = '60';
  assert.equal(validate(rows).values, null);
  rows[1] = drafts(initial)[1];
  const saved = validate(rows).values;
  assert.equal(drafts(saved)[0].applied, '35–60');
  rows[0].min = '10';
  assert.equal(saved[0].min, 35);
  assert.equal(initial[0].min, 12);
});
