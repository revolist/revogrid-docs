import type { PivotConfig } from '@revolist/pivot';

export const pivotConfig: PivotConfig = {
  dimensions: [
    { prop: 'region', name: 'Region' },
    { prop: 'product', name: 'Product' },
    { prop: 'month', name: 'Month' },
    { prop: 'revenue', name: 'Revenue (USD)' },
  ],
  rows: ['region', 'product'],
  columns: ['month'],
  values: [{ id: 'revenue', prop: 'revenue', aggregator: 'sum' }],
  collapsed: true,
  groupAggregations: true,
  totals: { grandTotal: true },
};
