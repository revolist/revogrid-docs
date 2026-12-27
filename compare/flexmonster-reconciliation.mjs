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

// Accept exactly the fields exercised by this example. Extra properties can
// change the result (e.g. a row filter), so leave other slices for review.
function hasKeys(object, keys) {
  return (
    object != null &&
    Object.keys(object).length === keys.length &&
    keys.every((key) => Object.hasOwn(object, key))
  );
}

function singleField(fields, name, keys = ['uniqueName']) {
  return (
    Array.isArray(fields) &&
    fields.length === 1 &&
    hasKeys(fields[0], keys) &&
    fields[0].uniqueName === name
  );
}

export function mapInvoiceSlice(slice, region) {
  if (slice?.rows?.[0] && Object.hasOwn(slice.rows[0], 'filter')) {
    throw new Error(
      'Unsupported mapping: rows[0].filter requires a member filter.',
    );
  }
  if (
    !['billing', 'delivery'].includes(region) ||
    !hasKeys(slice, ['rows', 'columns', 'measures']) ||
    !singleField(slice.rows, 'Region') ||
    !singleField(slice.columns, '[Measures]') ||
    !singleField(slice.measures, 'Amount', ['uniqueName', 'aggregation']) ||
    !['sum', 'average'].includes(slice.measures[0].aggregation)
  ) {
    throw new Error('Unsupported mapping for the invoice report');
  }
  const names = { Region: region, Amount: 'amount' };
  const [dimension] = slice.rows;
  const [measure] = slice.measures;
  return {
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
}

export function invoiceSlice(aggregation, northOnly = false) {
  return {
    rows: [
      northOnly
        ? { uniqueName: 'Region', filter: { members: ['region.[north]'] } }
        : { uniqueName: 'Region' },
    ],
    columns: [{ uniqueName: '[Measures]' }],
    measures: [{ uniqueName: 'Amount', aggregation }],
  };
}

export function fixture(aggregation, region) {
  const slice = invoiceSlice(aggregation);
  return { slice, report: mapInvoiceSlice(slice, region) };
}

export async function reconcile(aggregation, region) {
  return reconcileSlice(invoiceSlice(aggregation), region);
}

// Only the three sample invoices and their approved totals are in scope.
export async function reconcileSlice(slice, region) {
  const report = mapInvoiceSlice(slice, region);
  const aggregation = slice.measures[0].aggregation;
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
    if (
      !column ||
      model.source.length !== 2 ||
      model.pinnedBottomSource.length !== 1
    ) {
      throw new Error('Expected two regions and one grand total');
    }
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
