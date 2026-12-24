# HTTP ledger data-provider reference

Start the read-only local server from the docs checkout with Node 24.

```sh
node examples/financial-reporting-ledger/server.ts
curl 'http://127.0.0.1:49471/ledger?size=1000000&skip=999980&limit=20&order=date:desc'
curl --fail 'http://127.0.0.1:49471/ledger.csv?size=1000000&account=advertising&search=networks&order=date:desc&order=counterparty:asc' -o meridian-ledger.csv
```

The example accepts one of four sizes, a zero-based offset, a bounded page size,
optional search, an account ID or group such as `advertising` or `sales`, and
up to three ordered sort fields. It calls the same
deterministic journal projection as the browser demo. The 10,000-posting
fixture can sample source journal pairs. Larger sizes split each source journal
across smaller paired postings with integer minor units. An account filter
matches posting lines and preserves the original projection's journal IDs
and split amounts.

Return its JSON result from the RevoGrid Pro `InfinityScrollPlugin` loader. Serve
the reference via a same-origin development proxy when calling it from the
frontend. Forward the loader’s abort signal to `fetch`.

```ts
const config = {
  chunkSize: 128,
  loadData: async (
    skip,
    limit,
    order,
    _single,
    _multi,
    _quick,
    _time,
    _ast,
    _execution,
    context,
  ) => {
    const query = new URLSearchParams({
      size: '1000000',
      skip: String(skip),
      limit: String(limit),
    });
    for (const [field, direction] of Object.entries(order ?? {})) {
      query.append('order', `${field}:${direction}`);
    }
    const response = await fetch(`/ledger?${query}`, {
      signal: context?.signal,
    });
    if (!response.ok)
      throw new Error(`Ledger request failed (${response.status})`);
    return response.json();
  },
} satisfies Partial<InfinityScrollConfig>;
```

## Download all matching postings

`GET /ledger.csv` uses the same `size`, `search`, `account`, and repeated
`order` arguments as `GET /ledger`. It returns every matching posting as a
downloadable CSV and rejects `skip` and `limit`. The amount fields use two
decimal places in their original currency units. Each row identifies its local
currency and the reference's USD reporting currency.

The server validates the query before sending the attachment. It generates
512 postings at a time from the immutable synthetic book and streams them as
the client reads. A disconnect stops the stream without collecting the entire
export in memory. An empty query result still has the CSV header.

This local HTTP reference uses its own synthetic book and does not inherit the
showcase's report filters. A production service needs authenticated ledger
scope, application-defined query validation, database indexes, and a stable
snapshot shared by the grid and the export.

Run the parity, validation, and cancellation tests with Node 24. Set
`MERIDIAN_TEST_MILLION=1` to also download and independently parse every record
from the 1,000,000-posting fixture, checking the first and last posting against
the paged API and reconciling the signed reporting amounts to zero.

```sh
node --test examples/financial-reporting-ledger/{projection,server}.test.ts
MERIDIAN_TEST_MILLION=1 node --test examples/financial-reporting-ledger/server.test.ts
```

One local run on Node 24.22.1 and macOS 27.2.1 took 30.95 seconds from the
download request through CSV parsing and reconciliation. It excludes server
startup and measures the local synthetic reference.
