import assert from 'node:assert/strict';
import { once } from 'node:events';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { test } from 'node:test';
import { parse } from 'csv-parse';
import type { LedgerRow } from '../../.vitepress/theme/components/financial-reporting/finance/types.ts';
import { createLedgerServer } from './server.ts';

async function withServer(run: (base: URL) => Promise<void>) {
  const server = createLedgerServer();
  await once(server.listen(0, '127.0.0.1'), 'listening');
  const address = server.address();
  assert(address && typeof address !== 'string');
  try {
    await run(new URL(`http://127.0.0.1:${address.port}`));
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
}

async function readJsonPage(url: URL) {
  const response = await fetch(url);
  assert.equal(response.status, 200);
  return (await response.json()) as {
    data: LedgerRow[];
    total: number;
    hasMore: boolean;
  };
}

async function readCsv(
  response: Response,
  accept: (row: Record<string, string>) => void,
  header?: (columns: string[]) => void,
) {
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type') ?? '', /^text\/csv/);
  assert.equal(
    response.headers.get('content-disposition'),
    'attachment; filename="meridian-ledger.csv"',
  );
  assert(response.body);
  await pipeline(
    Readable.fromWeb(response.body),
    parse({
      columns(columns: string[]) {
        header?.(columns);
        return columns;
      },
    }),
    async (records) => {
      for await (const row of records) accept(row);
    },
  );
}

test('filtered million-posting CSV agrees with JSON across page boundaries', async () => {
  await withServer(async (base) => {
    const query =
      '?size=1000000&account=advertising&search=networks&order=date:desc&order=counterparty:asc';
    const expected: LedgerRow[] = [];
    const jsonUrl = new URL(`/ledger${query}&limit=512`, base);
    let page;
    do {
      jsonUrl.searchParams.set('skip', String(expected.length));
      page = await readJsonPage(jsonUrl);
      expected.push(...page.data);
    } while (page.hasMore);
    assert(expected.length > 512 && expected.length < 1_000_000);
    assert.equal(expected.length, page.total);

    let index = 0;
    await readCsv(await fetch(new URL(`/ledger.csv${query}`, base)), (row) => {
      const posting = expected[index++];
      assert(posting);
      assert.equal(row['Posting ID'], posting.id);
      assert.equal(row['Journal entry'], posting.journalId);
      assert.equal(row.Date, posting.date);
      assert.equal(row.Counterparty, posting.counterparty);
      assert.equal(row['Local currency'], posting.currency);
      assert.equal(row['Reporting currency'], 'USD');
      assert.equal(row['Local amount'], (posting.localAmount / 100).toFixed(2));
      assert.equal(
        row['Reporting amount'],
        (posting.reportingAmount / 100).toFixed(2),
      );
    });
    assert.equal(index, expected.length);
  });
});

test('CSV shares query validation and emits a header for no matches', async () => {
  await withServer(async (base) => {
    for (const query of ['size=42', 'account=missing', 'order=bogus:asc']) {
      for (const path of ['/ledger', '/ledger.csv']) {
        const response = await fetch(new URL(`${path}?${query}`, base));
        assert.equal(response.status, 400);
        assert.equal(typeof (await response.json()).error, 'string');
      }
    }
    const partial = await fetch(new URL('/ledger.csv?limit=1', base));
    assert.equal(partial.status, 400);
    await partial.json();
    let header: string[] | undefined;
    await readCsv(
      await fetch(new URL('/ledger.csv?search=___absent___', base)),
      () => assert.fail('Unexpected posting'),
      (columns) => {
        header = columns;
      },
    );
    assert(header?.includes('Posting ID'));
  });
});

test('the HTTP provider serves subsequent requests after a cancelled download', async () => {
  await withServer(async (base) => {
    const abort = new AbortController();
    const response = await fetch(new URL('/ledger.csv?size=1000000', base), {
      signal: abort.signal,
    });
    assert(response.body);
    const reader = response.body.getReader();
    assert.equal((await reader.read()).done, false);
    abort.abort();
    await assert.rejects(reader.read(), { name: 'AbortError' });
    const page = await readJsonPage(new URL('/ledger?limit=2', base));
    assert.equal(page.data.length, 2);
  });
});

test(
  'streams and reconciles every posting in the million-posting CSV',
  { skip: process.env.MERIDIAN_TEST_MILLION !== '1' },
  async (t) => {
    await withServer(async (base) => {
      const query = '?size=1000000&order=date:desc';
      const first = await readJsonPage(
        new URL(`/ledger${query}&limit=1`, base),
      );
      const last = await readJsonPage(
        new URL(`/ledger${query}&skip=999999&limit=1`, base),
      );
      let total = 0;
      let reportingCents = 0n;
      let lastId: string | undefined;
      const start = performance.now();
      await readCsv(
        await fetch(new URL(`/ledger.csv${query}`, base)),
        (row) => {
          if (total === 0) assert.equal(row['Posting ID'], first.data[0].id);
          total++;
          reportingCents += BigInt(row['Reporting amount'].replace('.', ''));
          lastId = row['Posting ID'];
        },
      );
      assert.equal(total, 1_000_000);
      assert.equal(total, first.total);
      assert.equal(lastId, last.data[0].id);
      assert.equal(reportingCents, 0n);
      t.diagnostic(
        `Streamed and independently parsed ${total.toLocaleString('en-US')} postings in ${((performance.now() - start) / 1000).toFixed(2)} s`,
      );
    });
  },
);
