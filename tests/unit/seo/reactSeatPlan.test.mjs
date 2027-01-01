import test from 'node:test';
import assert from 'node:assert/strict';
import {
  initial,
  proposeSeats,
} from '../../../blog/best-react-spreadsheet-components/seatPlan.ts';

test('a reversed view updates Print by ID and keeps the original draft intact', () => {
  const visible = [...initial].reverse();
  const result = proposeSeats(initial, visible.at(-1).id, ' 9 ');
  assert.deepEqual(
    result.rows.map((row) => [row.id, row.seats]),
    [
      ['p', 9],
      ['c', 12],
      ['i', 10],
    ],
  );
  assert.equal(initial[0].seats, 8);
});
test('capacity includes other workshops, allows exactly 32 and recovers after rejection', () => {
  const full = proposeSeats(initial, 'p', 10).rows;
  assert.equal(full[0].seats, 10);
  assert.match(proposeSeats(full, 'c', 13).error, /33 seats/);
  assert.equal(full[1].seats, 12);
  assert.equal(proposeSeats(full, 'c', 0).rows[1].seats, 0);
});
test('empty, fractional, negative, oversized, non-scalar and stale edits are rejected', () => {
  for (const value of ['', ' ', '8.5', '-1', 33, '1e1', null, [1]]) {
    assert.match(proposeSeats(initial, 'p', value).error, /whole number/);
  }
  assert.match(
    proposeSeats(initial, 'deleted', 9).error,
    /no longer available/,
  );
});
