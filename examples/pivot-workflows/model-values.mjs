import assert from 'node:assert/strict';

export function leaves(columns) {
  return columns.flatMap((column) =>
    column.children ? leaves(column.children) : [column],
  );
}

export function value(model, row, label) {
  const column = leaves(model.columns).find(
    (candidate) => candidate.name === label,
  );
  assert.ok(column && 'prop' in column, `Missing column: ${label}`);
  return row[column.prop];
}

export async function committed(operation) {
  const outcome = await operation;
  assert.equal(outcome.status, 'committed', JSON.stringify(outcome));
  return outcome;
}

export function closeTo(actual, expected) {
  assert.ok(
    typeof actual === 'number' && Math.abs(actual - expected) < 1e-10,
    `Expected ${expected}, received ${actual}`,
  );
}

export function print(value) {
  process.stdout.write(
    `${typeof value === 'string' ? value : JSON.stringify(value, null, 2)}\n`,
  );
}
