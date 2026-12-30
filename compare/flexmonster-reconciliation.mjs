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

// Extra properties can change the result, so accept only the fixture shapes.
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

export function mapInvoiceSlice(
  slice,
  region,
  { confirmNorthFilter = false } = {},
) {
  const dimension = slice?.rows?.[0];
  const hasFilter = dimension && Object.hasOwn(dimension, 'filter');
  if (hasFilter) {
    const filter = dimension.filter;
    if (
      !confirmNorthFilter ||
      region !== 'billing' ||
      !hasKeys(filter, ['members']) ||
      !Array.isArray(filter.members) ||
      filter.members.length !== 1 ||
      filter.members[0] !== 'region.[north]'
    ) {
      throw new Error(
        'Unsupported mapping: rows[0].filter needs a reviewed member mapping.',
      );
    }
  }
  if (
    !['billing', 'delivery'].includes(region) ||
    !hasKeys(slice, ['rows', 'columns', 'measures']) ||
    !singleField(
      slice.rows,
      'Region',
      hasFilter ? ['uniqueName', 'filter'] : ['uniqueName'],
    ) ||
    !singleField(slice.columns, '[Measures]') ||
    !singleField(slice.measures, 'Amount', ['uniqueName', 'aggregation']) ||
    !['sum', 'average'].includes(slice.measures[0].aggregation)
  ) {
    throw new Error('Unsupported mapping for the invoice report');
  }
  const names = { Region: region, Amount: 'amount' };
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
    ...(hasFilter && {
      memberFilters: [{ fieldId: 'Region', selection: ['North'] }],
    }),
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

// Supply the source and its independent reference together for a new dataset.
export async function reconcileSlice(slice, region, dataset, options) {
  const report = mapInvoiceSlice(slice, region, options);
  const aggregation = slice.measures[0].aggregation;
  const selection = report.memberFilters?.[0].selection;
  const fixture = expected[aggregation];
  const { source, approved } = dataset ?? {
    source: invoices,
    approved: selection
      ? { North: fixture.North, Total: fixture.North }
      : fixture,
  };
  if (
    !Array.isArray(source) ||
    !source.length ||
    !approved ||
    !Object.hasOwn(approved, 'Total') ||
    !Object.values(approved).every(Number.isFinite)
  ) {
    throw new Error(
      'Provide invoices and approved regional amounts with a Total',
    );
  }
  const regions = Object.keys(approved).filter((name) => name !== 'Total');
  if (
    source.some(
      (row) =>
        typeof row?.[region] !== 'string' ||
        !Number.isFinite(row.amount) ||
        ((selection?.includes(row[region]) ?? true) &&
          !regions.includes(row[region])),
    )
  ) {
    throw new Error('Check invoice amounts and approved region names');
  }
  const { createPivotController } = await import('@revolist/pivot/headless');
  const controller = createPivotController({
    report,
    source: source.map((row) => ({ ...row })),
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
      model.source.length !== regions.length ||
      model.pinnedBottomSource.length !== 1
    ) {
      throw new Error('Expected every approved region and one grand total');
    }
    const actual = new Map(
      model.source.map((row) => [row[region], row[column.prop]]),
    );
    actual.set('Total', model.pinnedBottomSource[0][column.prop]);
    return Object.entries(approved).map(([label, target]) => {
      const value = actual.get(label);
      if (!Number.isFinite(value)) throw new Error('Missing numeric result');
      return { label, target, value, delta: value - target };
    });
  } finally {
    controller.dispose();
  }
}
