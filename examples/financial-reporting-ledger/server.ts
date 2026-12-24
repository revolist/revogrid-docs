import { createServer, type ServerResponse } from 'node:http';
import { createFinancialModel } from '../../.vitepress/theme/components/financial-reporting/finance/index.ts';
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
const model = createFinancialModel();
const ledger = model.ledger();
const port = Number(process.env.MERIDIAN_LEDGER_PORT ?? '49471');
let cachedQuery = '';
let cachedProjection: ReturnType<typeof createLedgerProjection> | undefined;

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

const server = createServer((request, response) => {
  const url = new URL(request.url ?? '/', 'http://127.0.0.1');
  if (request.method !== 'GET' || url.pathname !== '/ledger') {
    write(response, 404, { error: 'Use GET /ledger' });
    return;
  }
  try {
    const size = integer(
      url.searchParams,
      'size',
      100_000,
      10_000,
      1_000_000,
    ) as LedgerSize;
    if (!ledgerSizes.includes(size)) throw new RangeError('Invalid size');
    const skip = integer(url.searchParams, 'skip', 0, 0, size);
    const limit = integer(url.searchParams, 'limit', 128, 1, 512);
    const search = url.searchParams.get('search')?.trim() ?? '';
    if (search.length > 80)
      throw new RangeError('Search must be 80 characters or fewer');
    const account = url.searchParams.get('account') ?? 'all';
    const accountIds = ledgerAccountFilter(account);
    const order = readOrder(url.searchParams);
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
    if (error instanceof RangeError) {
      write(response, 400, { error: error.message });
      return;
    }
    write(response, 500, { error: 'Ledger request failed' });
  }
});
server.listen(port, '127.0.0.1', () => {
  console.log(
    `Meridian data-provider reference listening at http://127.0.0.1:${port}/ledger`,
  );
});
