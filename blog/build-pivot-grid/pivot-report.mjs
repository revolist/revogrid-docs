export const fields = ['region', 'product', 'revenue'].map((prop) => ({
  id: prop,
  source: { kind: 'physical', prop },
}));

export function createReport(region = '', transpose = false) {
  return {
    kind: 'revogrid:pivot.report',
    version: 2,
    fields,
    rows: [transpose ? 'product' : 'region'],
    columns: [transpose ? 'region' : 'product'],
    filters: ['region'],
    memberFilters: region ? [{ fieldId: 'region', selection: [region] }] : [],
    measures: [
      {
        id: 'revenue-sum',
        fieldId: 'revenue',
        aggregator: 'sum',
        label: 'Revenue',
      },
    ],
    totals: { grandTotal: true },
  };
}

export async function applyReport(pivot, region, transpose) {
  const committed = await pivot.importPivotReport(
    createReport(region, transpose),
    { reportVersion: 2 },
  );
  if (!committed) throw new Error('Pivot report did not commit.');
}
