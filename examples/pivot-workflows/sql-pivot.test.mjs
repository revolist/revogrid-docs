import assert from 'node:assert/strict';
import test from 'node:test';
import { createDatabase, exampleRequest, loadPivot } from './sql-pivot.mjs';

test('SQL pages aggregate groups while global totals retain all authorized facts', () => {
  const db = createDatabase();
  try {
    const first = loadPivot(db, exampleRequest(0), 'demo');
    const second = loadPivot(db, exampleRequest(1), 'demo');
    assert.deepEqual(first.rowAxis.paths, [['North']]);
    assert.deepEqual(second.rowAxis.paths, [['South']]);
    assert.equal(first.rowAxis.totalCount, 3);
    assert.deepEqual(first.columnAxis.paths, [['2026-Q1'], ['2026-Q2'], []]);
    assert.deepEqual(
      first.data.map((cell) => cell.revenue),
      [300, 300, 600],
    );
    assert.deepEqual(
      first.summary.map((cell) => cell.revenue),
      [550, 850, 1400],
    );
    assert.deepEqual(second.summary, first.summary);
    assert.ok(!JSON.stringify(first).includes('Secret'));
    assert.ok(!JSON.stringify(first).includes('2099-Q9'));
  } finally {
    db.close();
  }
});

test('source filters change axes and whole-report totals before pagination', () => {
  const db = createDatabase();
  try {
    const response = loadPivot(
      db,
      exampleRequest(0, ['channel', 'in', ['Online']]),
      'demo',
    );
    assert.deepEqual(
      response.data.map((cell) => cell.revenue),
      [200, 300, 500],
    );
    assert.deepEqual(
      response.summary.map((cell) => cell.revenue),
      [250, 700, 950],
    );
    assert.equal(response.rowAxis.totalCount, 3);
  } finally {
    db.close();
  }
});

test('column windows include a bounded grand-total member', () => {
  const db = createDatabase();
  try {
    const request = exampleRequest();
    request.viewport.columnAxis = { offset: 2, limit: 1 };
    const response = loadPivot(db, request, 'demo');
    assert.deepEqual(response.columnAxis.paths, [[]]);
    assert.deepEqual(response.columnAxis.kinds, ['grandTotal']);
    assert.equal(response.columnAxis.totalCount, 3);
    assert.equal(response.summary[0].revenue, 1400);
  } finally {
    db.close();
  }
});

test('unsupported reports fail instead of returning plausible partial answers', () => {
  const db = createDatabase();
  try {
    for (const change of [
      (request) => {
        request.tenantId = 'other-tenant';
      },
      (request) => {
        request.loadOptions.rows[0].selector = 'private';
      },
      (request) => {
        request.loadOptions.totalSummary[0] = {
          id: 'revenue',
          selector: 'sales',
          summaryType: 'avg',
        };
      },
      (request) => {
        request.loadOptions.having = [];
      },
      (request) => {
        request.viewport.rowAxis.limit = 51;
      },
      (request) => {
        request.loadOptions.filter = ['channel', '=', "Online' OR 1=1 --"];
      },
    ]) {
      const request = structuredClone(exampleRequest());
      change(request);
      assert.throws(() => loadPivot(db, request, 'demo'));
    }
  } finally {
    db.close();
  }
});
