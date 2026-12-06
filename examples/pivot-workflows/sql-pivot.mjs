import { DatabaseSync } from 'node:sqlite';

const channels = new Set(['Direct', 'Online']);
const summary = { id: 'revenue', selector: 'sales', summaryType: 'sum' };

export const capabilities = {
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

export function createDatabase() {
  const db = new DatabaseSync(':memory:');
  db.exec(`
    CREATE TABLE sales (
      tenant TEXT NOT NULL, region TEXT NOT NULL, quarter TEXT NOT NULL,
      channel TEXT NOT NULL, sales INTEGER NOT NULL
    );
    CREATE INDEX sales_scope ON sales(tenant, channel, region, quarter);
  `);
  const insert = db.prepare('INSERT INTO sales VALUES (?, ?, ?, ?, ?)');
  for (const row of [
    ['demo', 'North', '2026-Q1', 'Direct', 100],
    ['demo', 'North', '2026-Q1', 'Online', 200],
    ['demo', 'North', '2026-Q2', 'Online', 300],
    ['demo', 'South', '2026-Q1', 'Direct', 200],
    ['demo', 'South', '2026-Q2', 'Online', 400],
    ['demo', 'West', '2026-Q1', 'Online', 50],
    ['demo', 'West', '2026-Q2', 'Direct', 150],
    ['other-tenant', 'Secret', '2099-Q9', 'Online', 9999],
  ])
    insert.run(...row);
  return db;
}

function requireCondition(condition, message) {
  if (!condition) throw new TypeError(message);
}

function assertKeys(value, allowed, label) {
  requireCondition(
    value && typeof value === 'object' && !Array.isArray(value),
    `${label} must be an object`,
  );
  requireCondition(
    Object.keys(value).every((key) => allowed.includes(key)),
    `Unsupported ${label} property`,
  );
}

function validateAxis(axis, maximum) {
  assertKeys(
    axis,
    ['offset', 'limit', 'expandedPaths', 'collapsedPaths'],
    'axis',
  );
  requireCondition(
    Number.isSafeInteger(axis.offset) && axis.offset >= 0,
    'Invalid offset',
  );
  requireCondition(
    Number.isSafeInteger(axis.limit) &&
      axis.limit >= 1 &&
      axis.limit <= maximum,
    'Invalid limit',
  );
  for (const name of ['expandedPaths', 'collapsedPaths']) {
    requireCondition(
      axis[name] === undefined ||
        (Array.isArray(axis[name]) && axis[name].length === 0),
      'This example does not expand hierarchies',
    );
  }
}

function validateSummary(value) {
  assertKeys(value, ['id', 'selector', 'summaryType'], 'summary');
  requireCondition(
    value.id === summary.id &&
      value.selector === summary.selector &&
      value.summaryType === summary.summaryType,
    'Only SUM(sales) as revenue is supported',
  );
}

function selectedChannels(filter) {
  if (filter === undefined) return [];
  requireCondition(
    Array.isArray(filter) && filter.length === 3 && filter[0] === 'channel',
    'Only a channel member filter is supported',
  );
  const selected =
    filter[1] === '=' ? [filter[2]] : filter[1] === 'in' ? filter[2] : null;
  requireCondition(
    Array.isArray(selected) &&
      selected.length > 0 &&
      selected.length <= 2 &&
      selected.every((value) => channels.has(value)),
    'Unsupported channel selection',
  );
  return [...new Set(selected)];
}

function validate(request) {
  assertKeys(
    request,
    [
      'requestId',
      'viewId',
      'fieldsVersion',
      'loadOptions',
      'viewport',
      'uiState',
    ],
    'request',
  );
  requireCondition(
    typeof request.requestId === 'string' &&
      request.requestId.length > 0 &&
      request.requestId.length <= 200,
    'Invalid requestId',
  );
  requireCondition(
    request.viewId === 'sales' && request.fieldsVersion === 'v1',
    'Unknown view or registry version',
  );
  const query = request.loadOptions;
  assertKeys(
    query,
    ['rows', 'columns', 'totalSummary', 'groupSummary', 'filter', 'sort'],
    'query',
  );
  for (const [name, selector] of [
    ['rows', 'region'],
    ['columns', 'quarter'],
  ]) {
    requireCondition(
      Array.isArray(query[name]) && query[name].length === 1,
      'This view has one fixed field on each axis',
    );
    assertKeys(query[name][0], ['selector', 'desc'], 'group');
    requireCondition(
      query[name][0].selector === selector && !query[name][0].desc,
      'Unsupported field or ordering',
    );
  }
  requireCondition(
    Array.isArray(query.totalSummary) && query.totalSummary.length === 1,
    'One measure is required',
  );
  validateSummary(query.totalSummary[0]);
  requireCondition(
    query.groupSummary === undefined ||
      (Array.isArray(query.groupSummary) && query.groupSummary.length <= 1),
    'Unsupported group summaries',
  );
  for (const value of query.groupSummary ?? []) validateSummary(value);
  requireCondition(
    query.sort === undefined ||
      (Array.isArray(query.sort) && query.sort.length === 0),
    'Custom sorting is unsupported',
  );
  assertKeys(request.viewport, ['rowAxis', 'columnAxis'], 'viewport');
  validateAxis(request.viewport.rowAxis, 50);
  validateAxis(request.viewport.columnAxis, 20);
  if (request.uiState) {
    assertKeys(
      request.uiState,
      [
        'showTotalsPrior',
        'rowHeaderLayout',
        'collapsedByDefault',
        'columnGroupsCollapsedByDefault',
        'hierarchyTotals',
      ],
      'UI state',
    );
    requireCondition(
      request.uiState.showTotalsPrior === undefined ||
        ['rows', 'columns', 'none'].includes(request.uiState.showTotalsPrior),
      'Invalid total placement',
    );
    requireCondition(
      request.uiState.rowHeaderLayout === undefined ||
        request.uiState.rowHeaderLayout === 'flat',
      'Only flat row headers are supported',
    );
    requireCondition(
      !request.uiState.collapsedByDefault &&
        !request.uiState.columnGroupsCollapsedByDefault,
      'Collapse is unsupported',
    );
    if (request.uiState.hierarchyTotals) {
      const totals = request.uiState.hierarchyTotals;
      requireCondition(
        totals.rowSubtotalLevels?.length === 0 &&
          totals.columnSubtotalLevels?.length === 0,
        'Subtotals are unsupported',
      );
      requireCondition(
        !totals.suppressSingleChildSubtotals &&
          !totals.suppressGrandTotalWhenSingleLeaf,
        'Total suppression is unsupported',
      );
    }
  }
  return selectedChannels(query.filter);
}

function windowMetadata(members, axis) {
  const window = members.slice(axis.offset, axis.offset + axis.limit);
  return {
    pathEncoding: 'semantic-v1',
    paths: window.map((member) => member.path),
    kinds: window.map((member) => member.kind),
    offset: axis.offset,
    limit: axis.limit,
    returned: window.length,
    totalCount: members.length,
  };
}

/** tenantId is trusted application context, never a property of request JSON. */
export function loadPivot(db, request, tenantId) {
  requireCondition(
    typeof tenantId === 'string' && tenantId.length > 0,
    'Authenticated tenant required',
  );
  const selected = validate(request);
  const where = `tenant = ?${selected.length ? ` AND channel IN (${selected.map(() => '?').join(', ')})` : ''}`;
  const parameters = [tenantId, ...selected];
  const showTotals = request.uiState?.showTotalsPrior !== 'none';

  db.exec('BEGIN');
  try {
    // Both axes and every total share this read transaction and WHERE scope.
    const rows = db
      .prepare(
        `SELECT DISTINCT region FROM sales WHERE ${where} ORDER BY region LIMIT 1001`,
      )
      .all(...parameters);
    const quarters = db
      .prepare(
        `SELECT DISTINCT quarter FROM sales WHERE ${where} ORDER BY quarter LIMIT 21`,
      )
      .all(...parameters);
    requireCondition(
      rows.length <= 1000 && quarters.length <= 20,
      'Example domain limit exceeded',
    );
    const rowAxis = windowMetadata(
      rows.map((row) => ({ path: [row.region], kind: 'leaf' })),
      request.viewport.rowAxis,
    );
    const columnMembers = quarters.map((row) => ({
      path: [row.quarter],
      kind: 'leaf',
    }));
    if (showTotals) columnMembers.push({ path: [], kind: 'grandTotal' });
    const columnAxis = windowMetadata(
      columnMembers,
      request.viewport.columnAxis,
    );

    const cell = (rowPath, columnPath, rowKind, columnKind) => {
      const predicates = [where];
      const values = [...parameters];
      if (rowPath.length) {
        predicates.push('region = ?');
        values.push(rowPath[0]);
      }
      if (columnPath.length) {
        predicates.push('quarter = ?');
        values.push(columnPath[0]);
      }
      const result = db
        .prepare(
          `SELECT SUM(sales) AS revenue FROM sales WHERE ${predicates.join(' AND ')}`,
        )
        .get(...values);
      return {
        __rowPath: rowPath,
        __columnPath: columnPath,
        __rowKind: rowKind,
        __columnKind: columnKind,
        revenue: result.revenue,
      };
    };

    const data = rowAxis.paths.flatMap((rowPath) =>
      columnAxis.paths.map((columnPath, index) =>
        cell(rowPath, columnPath, 'leaf', columnAxis.kinds[index]),
      ),
    );
    const totals = showTotals
      ? columnAxis.paths.map((columnPath, index) =>
          cell([], columnPath, 'grandTotal', columnAxis.kinds[index]),
        )
      : [];
    db.exec('COMMIT');
    return {
      requestId: request.requestId,
      version: 1,
      data,
      summary: totals,
      rowAxis,
      columnAxis,
      meta: { cacheStatus: 'bypass' },
    };
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export function exampleRequest(rowOffset = 0, filter) {
  return {
    requestId: 'example',
    viewId: 'sales',
    fieldsVersion: 'v1',
    loadOptions: {
      rows: [{ selector: 'region' }],
      columns: [{ selector: 'quarter' }],
      totalSummary: [summary],
      ...(filter ? { filter } : {}),
    },
    viewport: {
      rowAxis: { offset: rowOffset, limit: 1 },
      columnAxis: { offset: 0, limit: 20 },
    },
    uiState: { showTotalsPrior: 'rows' },
  };
}
