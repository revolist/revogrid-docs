import { createServer, type ServerResponse } from 'node:http';
import { pipeline } from 'node:stream/promises';
import { createFinancialModel } from '../../.vitepress/theme/components/financial-reporting/finance/index.ts';
import type { LedgerRow } from '../../.vitepress/theme/components/financial-reporting/finance/types.ts';
import { ledgerAccountFilter } from '../../.vitepress/theme/components/financial-reporting/ledger/ledger-accounts.ts';
import {
  createLedgerProjection,
  ledgerSizes,
  type LedgerOrder,
  type LedgerSize,
} from '../../.vitepress/theme/components/financial-reporting/ledger/ledger-projection.ts';

const sortable = new Set([
  'date',
  'entityName',
  'department',
  'account',
  'counterparty',
]);
const exportBatchSize = 512;

function write(response: ServerResponse, status: number, body: unknown) {
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  });
  response.end(JSON.stringify(body));
}

function integer(
  query: URLSearchParams,
  key: string,
  fallback: number,
  min: number,
  max: number,
) {
  const raw = query.get(key);
  const number = raw === null ? fallback : Number(raw);
  if (!Number.isSafeInteger(number) || number < min || number > max) {
    throw new RangeError(`Invalid ${key}`);
  }
  return number;
}

function readOrder(query: URLSearchParams): LedgerOrder {
  const values = query.getAll('order');
  if (values.length > 3) throw new RangeError('Use at most three sort fields');
  return Object.fromEntries(
    values.map((value) => {
      const [field, direction, extra] = value.split(':');
      if (
        !sortable.has(field) ||
        extra !== undefined ||
        (direction !== 'asc' && direction !== 'desc')
      ) {
        throw new RangeError('Invalid order');
      }
      return [field, direction];
    }),
  );
}

function readQuery(query: URLSearchParams) {
  const size = integer(query, 'size', 100_000, 10_000, 1_000_000) as LedgerSize;
  if (!ledgerSizes.includes(size)) throw new RangeError('Invalid size');
  const search = query.get('search')?.trim() ?? '';
  if (search.length > 80)
    throw new RangeError('Search must be 80 characters or fewer');
  const account = query.get('account') ?? 'all';
  return {
    size,
    search,
    account,
    accountIds: ledgerAccountFilter(account),
    order: readOrder(query),
  };
}

function csvLine(values: string[]) {
  return `${values.map((value) => `"${value.replaceAll('"', '""')}"`).join(',')}\r\n`;
}

const csvColumns: ReadonlyArray<readonly [string, (row: LedgerRow) => string]> =
  [
    ['Posting ID', (row) => row.id],
    ['Date', (row) => row.date],
    ['Journal entry', (row) => row.journalId],
    ['Account', (row) => row.account],
    ['Account ID', (row) => row.accountId],
    ['Entity', (row) => row.entityName],
    ['Region', (row) => row.region],
    ['Department', (row) => row.department],
    ['Cost center', (row) => row.costCenter],
    ['Counterparty', (row) => row.counterparty],
    ['Description', (row) => row.description],
    ['Type', (row) => row.type],
    ['Reference', (row) => row.reference],
    ['Local currency', (row) => row.currency],
    ['Local amount', (row) => (row.localAmount / 100).toFixed(2)],
    ['Reporting currency', () => 'USD'],
    ['Reporting amount', (row) => (row.reportingAmount / 100).toFixed(2)],
  ];

function* csvChunks(
  projection: ReturnType<typeof createLedgerProjection>,
  order: LedgerOrder,
) {
  yield csvLine(csvColumns.map(([name]) => name));
  let skip = 0;
  while (true) {
    const page = projection.load(skip, exportBatchSize, order);
    if (page.data.length)
      yield page.data
        .map((row) => csvLine(csvColumns.map(([, value]) => value(row))))
        .join('');
    if (!page.hasMore) return;
    skip += page.data.length;
  }
}

export function createLedgerServer() {
  const ledger = createFinancialModel().ledger({ currency: 'USD' });
  let cachedQuery = '';
  let cachedProjection: ReturnType<typeof createLedgerProjection> | undefined;

  return createServer(async (request, response) => {
    const url = new URL(request.url ?? '/', 'http://127.0.0.1');
    const csv = url.pathname === '/ledger.csv';
    if (request.method !== 'GET' || (!csv && url.pathname !== '/ledger')) {
      write(response, 404, { error: 'Use GET /ledger or GET /ledger.csv' });
      return;
    }
    try {
      const { size, search, account, accountIds, order } = readQuery(
        url.searchParams,
      );
      if (csv) {
        if (url.searchParams.has('skip') || url.searchParams.has('limit'))
          throw new RangeError('CSV exports all matches without skip or limit');
        const projection = createLedgerProjection(
          ledger,
          size,
          search,
          accountIds,
        );
        response.writeHead(200, {
          'content-type': 'text/csv; charset=utf-8',
          'content-disposition': 'attachment; filename="meridian-ledger.csv"',
          'cache-control': 'no-store',
        });
        await pipeline(csvChunks(projection, order), response);
        return;
      }

      const skip = integer(url.searchParams, 'skip', 0, 0, size);
      const limit = integer(url.searchParams, 'limit', 128, 1, 512);
      const key = JSON.stringify([size, search, account]);
      if (key !== cachedQuery || !cachedProjection) {
        cachedProjection = createLedgerProjection(
          ledger,
          size,
          search,
          accountIds,
        );
        cachedQuery = key;
      }
      write(response, 200, cachedProjection.load(skip, limit, order));
    } catch (error) {
      if (response.destroyed) return;
      if (response.headersSent) {
        response.destroy();
      } else if (error instanceof RangeError) {
        write(response, 400, { error: error.message });
      } else {
        write(response, 500, { error: 'Ledger request failed' });
      }
    }
  });
}

if (import.meta.main) {
  const port = Number(process.env.MERIDIAN_LEDGER_PORT ?? '49471');
  createLedgerServer().listen(port, '127.0.0.1', () => {
    console.log(
      `Meridian data-provider reference listening at http://127.0.0.1:${port}/ledger`,
    );
  });
}
