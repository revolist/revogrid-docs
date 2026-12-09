export const report = {
  kind: 'revogrid:pivot.report',
  version: 1,
  aggregationSemantics: 'local',
  fields: [
    { id: 'region', sourceProp: 'region' },
    { id: 'sales', sourceProp: 'sales' },
  ],
  rows: ['region'],
  columns: [],
  filters: [],
  measures: [
    { id: 'sales-total', fieldId: 'sales', aggregator: 'sum', label: 'Sales' },
    {
      id: 'order-average',
      fieldId: 'sales',
      aggregator: 'avg',
      label: 'Average order',
    },
  ],
  totals: { grandTotal: true },
};
export const source = [
  { region: 'North', sales: 10 },
  { region: 'South', sales: 20 },
  { region: 'South', sales: 20 },
  { region: 'South', sales: 20 },
];
