export const invoices = [
  { id: 'A', billing: 'North', delivery: 'North', amount: 120 },
  { id: 'B', billing: 'North', delivery: 'South', amount: 70 },
  { id: 'C', billing: 'South', delivery: 'South', amount: 50 },
];

// Published business rules, independent of the selected target mapping.
const expected = {
  sum: { North: 190, South: 50, Total: 240 },
  average: { North: 95, South: 50, Total: 80 },
};

// A single flat dimension and measure. Never apply this to an arbitrary report.
export function fixture(aggregation, region) {
  if (
    !['billing', 'delivery'].includes(region) ||
    !['sum', 'average'].includes(aggregation)
  ) {
    throw new Error('Unsupported mapping');
  }
  const slice = {
    rows: [{ uniqueName: 'Region' }],
    columns: [{ uniqueName: '[Measures]' }],
    measures: [{ uniqueName: 'Amount', aggregation }],
  };
  const names = { Region: region, Amount: 'amount' };
  const [dimension] = slice.rows;
  const [measure] = slice.measures;
  const report = {
    kind: 'revogrid:pivot.report',
    version: 1,
    aggregationSemantics: 'local',
    fields: [dimension, measure].map(({ uniqueName }) => ({
      id: uniqueName,
      sourceProp: names[uniqueName],
    })),
    rows: [dimension.uniqueName],
    columns: [],
    filters: [],
    measures: [
      {
        id: 'amount-by-region',
        fieldId: measure.uniqueName,
        aggregator: measure.aggregation === 'average' ? 'avg' : 'sum',
        label: 'Invoice amount',
      },
    ],
    totals: { grandTotal: true },
  };
  return { slice, report };
}

export async function reconcile(aggregation, region) {
  const { report } = fixture(aggregation, region);
  const { createPivotController } = await import('@revolist/pivot/headless');
  const controller = createPivotController({
    report,
    source: invoices.map((row) => ({ ...row })),
  });
  try {
    const outcome = await controller.refresh();
    if (outcome.status !== 'committed') throw new Error('Pivot refresh failed');
    const model = controller.getSnapshot().view.model;
    const column = model.columns
      .flatMap((c) => c.children ?? [c])
      .find((c) => c.name === 'Invoice amount');
    const actual = new Map(
      model.source.map((row) => [row[region], row[column.prop]]),
    );
    actual.set('Total', model.pinnedBottomSource[0][column.prop]);
    return Object.entries(expected[aggregation]).map(([label, target]) => {
      const value = actual.get(label);
      if (!Number.isFinite(value)) throw new Error('Missing numeric result');
      return { label, target, value, delta: value - target };
    });
  } finally {
    controller.dispose();
  }
}
