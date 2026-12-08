import type {
  PivotAxisViewport,
  PivotEngineCapabilities,
  PivotFilterExpression,
  PivotLoadRequest,
  PivotLoadResponse,
} from '@revolist/pivot';

export type SalesChannel = '' | 'Online' | 'Direct';
type SalesRow = {
  region: string;
  quarter: string;
  channel: Exclude<SalesChannel, ''>;
  sales: number;
};
type ReportCell = {
  __rowPath: string[];
  __columnPath: string[];
  __rowKind: 'leaf' | 'grandTotal';
  __columnKind: 'leaf' | 'grandTotal';
  revenue: number | null;
};
type AxisMember = {
  path: string[];
  kind: 'leaf' | 'grandTotal';
};

export type SalesResponse = Omit<PivotLoadResponse, 'data' | 'summary'> & {
  data: ReportCell[];
  summary: ReportCell[];
};

// Matches the seven authorized records in examples/pivot-workflows/sql-pivot.mjs.
const sales: SalesRow[] = [
  { region: 'North', quarter: '2026-Q1', channel: 'Direct', sales: 100 },
  { region: 'North', quarter: '2026-Q1', channel: 'Online', sales: 200 },
  { region: 'North', quarter: '2026-Q2', channel: 'Online', sales: 300 },
  { region: 'South', quarter: '2026-Q1', channel: 'Direct', sales: 200 },
  { region: 'South', quarter: '2026-Q2', channel: 'Online', sales: 400 },
  { region: 'West', quarter: '2026-Q1', channel: 'Online', sales: 50 },
  { region: 'West', quarter: '2026-Q2', channel: 'Direct', sales: 150 },
];

export const capabilities: PivotEngineCapabilities = {
  aggregation: true,
  filter: true,
  calculations: false,
  sort: false,
  drilldown: false,
  filterValues: false,
  fullExport: false,
  query: {
    version: 1,
    summaryTypes: ['sum'],
    summaryTypesByField: { sales: ['sum'] },
    allowedRowFields: ['region'],
    allowedColumnFields: ['quarter'],
    maxRowDepth: 1,
    maxColumnDepth: 1,
  },
};

function selectedChannels(filter: PivotFilterExpression | undefined) {
  if (!filter) return [];
  if (filter.length !== 3 || filter[0] !== 'channel') {
    throw new Error('This preview supports the sales-channel filter only.');
  }
  const values = filter[1] === '=' ? [filter[2]] : filter[2];
  if (
    !['=', 'in'].includes(filter[1]) ||
    !Array.isArray(values) ||
    !values.every((value) => value === 'Online' || value === 'Direct')
  ) {
    throw new Error('Choose Online, Direct or All channels.');
  }
  return values;
}

function axisWindow(members: AxisMember[], viewport: PivotAxisViewport) {
  const visible = members.slice(
    viewport.offset,
    viewport.offset + viewport.limit,
  );
  return {
    pathEncoding: 'semantic-v1' as const,
    paths: visible.map((member) => member.path),
    kinds: visible.map((member) => member.kind),
    offset: viewport.offset,
    limit: viewport.limit,
    returned: visible.length,
    totalCount: members.length,
  };
}

/** Browser-only response calculation for this fixed sales report; no SQL runs here. */
export function createSalesResponse(request: PivotLoadRequest): SalesResponse {
  const channels = selectedChannels(request.loadOptions.filter);
  const filtered = sales.filter(
    (row) => !channels.length || channels.includes(row.channel),
  );
  const members = (field: 'region' | 'quarter'): AxisMember[] =>
    [...new Set(filtered.map((row) => row[field]))]
      .sort()
      .map((value) => ({ path: [value], kind: 'leaf' }));
  const showTotals = request.uiState?.showTotalsPrior !== 'none';
  const columns = members('quarter');
  if (showTotals) columns.push({ path: [], kind: 'grandTotal' });
  const rowAxis = axisWindow(members('region'), request.viewport.rowAxis);
  const columnAxis = axisWindow(columns, request.viewport.columnAxis);

  function cell(
    rowPath: string[],
    columnPath: string[],
    rowKind: ReportCell['__rowKind'],
    columnKind: ReportCell['__columnKind'],
  ): ReportCell {
    const records = filtered.filter(
      (row) =>
        (!rowPath.length || row.region === rowPath[0]) &&
        (!columnPath.length || row.quarter === columnPath[0]),
    );
    return {
      __rowPath: rowPath,
      __columnPath: columnPath,
      __rowKind: rowKind,
      __columnKind: columnKind,
      revenue: records.length
        ? records.reduce((total, row) => total + row.sales, 0)
        : null,
    };
  }

  return {
    requestId: request.requestId,
    version: 1,
    data: rowAxis.paths.flatMap((rowPath) =>
      columnAxis.paths.map((columnPath, index) =>
        cell(rowPath, columnPath, 'leaf', columnAxis.kinds[index]),
      ),
    ),
    summary: showTotals
      ? columnAxis.paths.map((columnPath, index) =>
          cell([], columnPath, 'grandTotal', columnAxis.kinds[index]),
        )
      : [],
    rowAxis,
    columnAxis,
    meta: { cacheStatus: 'bypass' },
  };
}
