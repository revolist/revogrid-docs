export const source = [
  { region: 'North', quarter: '2026-Q1', price: 10, quantity: 1, revenue: 10 },
  { region: 'South', quarter: '2026-Q1', price: 20, quantity: 3, revenue: 60 },
  { region: 'South', quarter: '2026-Q1', price: 20, quantity: 6, revenue: 120 },
  { region: 'South', quarter: '2026-Q2', price: 30, quantity: 2, revenue: 60 },
];
export function prepare(rows) {
  return rows.map((row) => {
    for (const field of ['price', 'quantity', 'revenue']) {
      if (row[field] !== null && !Number.isFinite(row[field])) {
        throw new TypeError(`${field} must be a finite number or null`);
      }
    }
    if (row.quantity !== null && row.quantity < 0) {
      throw new RangeError('This report requires nonnegative quantities');
    }
    const paired = row.price !== null && row.quantity !== null;
    if (paired && !Number.isFinite(row.price * row.quantity)) {
      throw new RangeError('Weighted amount must remain finite');
    }
    return {
      ...row,
      weightedAmount: paired ? row.price * row.quantity : null,
      eligibleQuantity: paired ? row.quantity : null,
    };
  });
}
export const report = {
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

export const periods = structuredClone(report);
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
