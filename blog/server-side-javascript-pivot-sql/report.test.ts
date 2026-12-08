import assert from 'node:assert/strict';
import test from 'node:test';
import type { PivotLoadRequest } from '@revolist/pivot';
import {
  createDatabase,
  exampleRequest,
  loadPivot,
} from '../../examples/pivot-workflows/sql-pivot.mjs';
import { createSalesResponse } from './report.ts';

test('browser report matches SQLite for every region and sales channel', () => {
  const db = createDatabase();
  try {
    for (const channel of ['', 'Online', 'Direct']) {
      for (let offset = 0; offset < 3; offset += 1) {
        const request = exampleRequest(
          offset,
          channel ? ['channel', 'in', [channel]] : undefined,
        ) as PivotLoadRequest;
        assert.deepEqual(
          createSalesResponse(request),
          loadPivot(db, request, 'demo'),
          `${channel || 'All channels'}, region offset ${offset}`,
        );
      }
    }
  } finally {
    db.close();
  }
});

test('a later row page keeps the whole-report total', () => {
  const first = createSalesResponse(exampleRequest(0));
  const last = createSalesResponse(exampleRequest(2));
  assert.deepEqual(first.rowAxis.paths, [['North']]);
  assert.deepEqual(last.rowAxis.paths, [['West']]);
  assert.deepEqual(last.summary, first.summary);
  assert.equal(last.summary.at(-1)?.revenue, 1400);
});

test('a missing channel/quarter combination stays null, matching SQL SUM', () => {
  const response = createSalesResponse(
    exampleRequest(2, ['channel', '=', 'Direct']),
  );
  assert.deepEqual(
    response.data.map((cell) => cell.revenue),
    [null, 150, 150],
  );
  assert.deepEqual(
    response.summary.map((cell) => cell.revenue),
    [300, 150, 450],
  );
});
