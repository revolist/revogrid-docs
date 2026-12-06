import assert from 'node:assert/strict';
import { createPivotController } from '@revolist/pivot/headless';
import { committed, value, closeTo, print } from './model-values.mjs';

const source = [
  { region: 'North', quarter: '2026-Q1', price: 10, quantity: 1, revenue: 10 },
  { region: 'South', quarter: '2026-Q1', price: 20, quantity: 3, revenue: 60 },
  { region: 'South', quarter: '2026-Q1', price: 20, quantity: 6, revenue: 120 },
  { region: 'South', quarter: '2026-Q2', price: 30, quantity: 2, revenue: 60 },
];
function prepare(rows) {
  return rows.map((row) => {
    for (const field of ['price', 'quantity', 'revenue']) {
      assert.ok(
        row[field] === null ||
          (typeof row[field] === 'number' && Number.isFinite(row[field])),
        `${field} must be a finite number or null`,
      );
    }
    assert.ok(
      row.quantity === null || row.quantity >= 0,
      'This report requires nonnegative quantities',
    );
    const paired = row.price !== null && row.quantity !== null;
    assert.ok(
      !paired || Number.isFinite(row.price * row.quantity),
      'Weighted amount must remain finite',
    );
    return {
      ...row,
      weightedAmount: paired ? row.price * row.quantity : null,
      eligibleQuantity: paired ? row.quantity : null,
    };
  });
}
const report = {
  kind: 'revogrid:pivot.report',
  version: 1,
  aggregationSemantics: 'local',
  fields: [
    ...[
      'region',
      'quarter',
      'revenue',
      'weightedAmount',
      'eligibleQuantity',
    ].map((id) => ({ id, sourceProp: id })),
  ],
  rows: ['region'],
  columns: [],
  filters: [],
  measures: [
    { id: 'revenue', fieldId: 'revenue', aggregator: 'sum', label: 'Revenue' },
    {
      id: 'share',
      fieldId: 'revenue',
      aggregator: 'sum',
      label: 'Share',
      calculation: { type: 'percentOfGrandTotal' },
    },
    {
      id: 'weighted-amount',
      fieldId: 'weightedAmount',
      aggregator: 'sum',
      label: 'Weighted amount',
    },
    {
      id: 'eligible-quantity',
      fieldId: 'eligibleQuantity',
      aggregator: 'sum',
      label: 'Eligible quantity',
    },
    {
      id: 'weighted-price',
      fieldId: 'weightedAmount',
      aggregator: 'sum',
      label: 'Weighted price',
      calculation: {
        type: 'formula',
        expression: {
          type: 'binary',
          operator: '/',
          left: { type: 'measure', id: 'weighted-amount' },
          right: { type: 'measure', id: 'eligible-quantity' },
        },
      },
    },
  ],
  totals: { grandTotal: true },
};

const controller = createPivotController({ report, source: prepare(source) });
try {
  await committed(controller.refresh());
  const model = controller.getSnapshot().view.model;
  const table = model.source.map((row) => ({
    Region: row.region,
    Revenue: value(model, row, 'Revenue'),
    Share: value(model, row, 'Share'),
    'Weighted price': value(model, row, 'Weighted price'),
  }));
  print(table);
  const north = model.source.find((row) => row.region === 'North');
  const south = model.source.find((row) => row.region === 'South');
  assert.equal(value(model, north, 'Revenue'), 10);
  assert.equal(value(model, south, 'Revenue'), 240);
  closeTo(value(model, north, 'Share'), 0.04);
  closeTo(value(model, south, 'Share'), 0.96);
  closeTo(value(model, north, 'Weighted price'), 10);
  closeTo(value(model, south, 'Weighted price'), 240 / 11);
  closeTo(
    value(model, model.pinnedBottomSource[0], 'Weighted price'),
    250 / 12,
  );
  print(`Grand total weighted price: ${250 / 12}`);
} finally {
  controller.dispose();
}

const periods = structuredClone(report);
periods.rows = ['quarter'];
periods.measures = [
  { id: 'revenue', fieldId: 'revenue', aggregator: 'sum', label: 'Revenue' },
  {
    id: 'running',
    fieldId: 'revenue',
    aggregator: 'sum',
    label: 'Revenue to date',
    calculation: { type: 'runningTotal', axis: 'rows', fieldId: 'quarter' },
  },
  {
    id: 'growth',
    fieldId: 'revenue',
    aggregator: 'sum',
    label: 'Change',
    calculation: {
      type: 'percentDifferenceFrom',
      axis: 'rows',
      fieldId: 'quarter',
      base: 'previous',
    },
  },
];
periods.totals = { grandTotal: false };
const sequence = createPivotController({
  report: periods,
  source: prepare(source),
});
try {
  await committed(sequence.refresh());
  const model = sequence.getSnapshot().view.model;
  print(
    model.source.map((row) => ({
      Quarter: row.quarter,
      Revenue: value(model, row, 'Revenue'),
      'Revenue to date': value(model, row, 'Revenue to date'),
      Change: value(model, row, 'Change'),
    })),
  );
  const q1 = model.source.find((row) => row.quarter === '2026-Q1');
  const q2 = model.source.find((row) => row.quarter === '2026-Q2');
  assert.equal(value(model, q1, 'Revenue to date'), 190);
  assert.equal(value(model, q2, 'Revenue to date'), 250);
  assert.equal(value(model, q1, 'Change'), null);
  closeTo(value(model, q2, 'Change'), (60 - 190) / 190);
} finally {
  sequence.dispose();
}

// A missing price must exclude its weight from the paired denominator.
const paired = createPivotController({
  report,
  source: prepare([
    ...source,
    {
      region: 'North',
      quarter: '2026-Q2',
      price: null,
      quantity: 100,
      revenue: null,
    },
  ]),
});
try {
  await committed(paired.refresh());
  const model = paired.getSnapshot().view.model;
  closeTo(
    value(model, model.pinnedBottomSource[0], 'Weighted price'),
    250 / 12,
  );
} finally {
  paired.dispose();
}
print(
  'Weighted totals, paired null handling, percentages and running totals verified.',
);
