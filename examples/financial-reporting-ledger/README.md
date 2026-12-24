# HTTP ledger data-provider reference

Start the read-only local server from the docs checkout with Node 24.

```sh
node examples/financial-reporting-ledger/server.ts
curl 'http://127.0.0.1:49471/ledger?size=1000000&skip=999980&limit=20&order=date:desc'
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
  loadData: async (skip, limit, order, _single, _multi, _quick, _time, _ast, _execution, context) => {
    const query = new URLSearchParams({ size: '1000000', skip: String(skip), limit: String(limit) });
    for (const [field, direction] of Object.entries(order ?? {})) {
      query.append('order', `${field}:${direction}`);
    }
    const response = await fetch(`/ledger?${query}`, { signal: context?.signal });
    if (!response.ok) throw new Error(`Ledger request failed (${response.status})`);
    return response.json();
  },
} satisfies Partial<InfinityScrollConfig>;
```

The server is a local HTTP reference over synthetic records. A production
service needs authenticated ledger scope, application-defined query validation,
database indexes, consistency across requests, and an export endpoint that
replays the same authorized query against a stable data snapshot.
