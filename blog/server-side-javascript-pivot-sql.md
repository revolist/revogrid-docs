---
title: "Server-Side JavaScript Pivot Table with SQL"
description: "Build a server-side JavaScript Pivot table with RevoGrid and SQLite. Filter sales, page grouped rows and keep grand totals correct across pages."
excerpt: "Build a sales report that pages through regions without losing the full-report totals. Includes a working JavaScript and SQLite example."
cardTitle: "A server-side Pivot backed by SQL"
date: 2026-12-06
dateModified: 2026-12-26
author: RevoGrid Team
category: Pivot
publicationOrder: 1
tags:
  - Pivot Table
  - SQL
  - Server Side
  - Pagination
image: /blog/product-screenshots/server-side-javascript-pivot-sql.jpg
imageAlt: "RevoGrid Pivot showing North at 600 in sales and a grand total of 1,400 across all regions."
socialImage: /blog/product-screenshots/server-side-javascript-pivot-sql.jpg
outline: deep
head:
  - - link
    - rel: canonical
      href: https://rv-grid.com/blog/server-side-javascript-pivot-sql
---

<script setup>
import SalesPivotExample from './server-side-javascript-pivot-sql/SalesPivotExample.vue';
</script>

# Build a server-side JavaScript Pivot table with SQL

A sales report shows 600 for the North region. On the next page, South also shows 600. The grand total should stay at 1,400 on both pages because it includes West as well. If the total changes as you click **Next**, the application is adding up the current page instead of the full report.

::: info Note
This tutorial connects [RevoGrid Pivot for JavaScript](/pivot/javascript-pivot-table) to a Node.js and SQLite endpoint. SQL groups sales by region and quarter, filters them by sales channel, and calculates totals before selecting a page. The browser receives the report cells and the row and column information it needs to display them.
:::

![RevoGrid Pivot showing North at 600 in sales and a grand total of 1,400 across all regions.](/blog/product-screenshots/server-side-javascript-pivot-sql.jpg)

*Page one shows North’s quarterly sales. The grand total includes all three regions.*

## Try paging and filtering the sales report

The inline example uses the same seven sales records as the SQL walkthrough. It calculates responses in your browser, so you can try the report without starting a database.

1. North starts at **600**. Use **Next** to show South; the pinned grand total should stay at **1,400**.
2. Choose **Online** in **Sales channel**. The report returns to North, now **500**, and the full-report total becomes **950**.
3. Move between pages, then choose **All channels** to restore the original report.

<SalesPivotExample />

The grid uses `PivotPlugin`, `PaginationPlugin` and `HttpPivotRemoteStore`; only the HTTP response is simulated here. The [pagination guide](https://pro.rv-grid.com/guides/pivot/server-side/pagination/#live-row-paging) explains the request sent for each page.

Run the companion below to replace that browser calculation with a real Node.js HTTP endpoint and SQLite queries.

## Run the SQL example

The [complete example](https://github.com/revolist/revogrid-docs/tree/main/examples/pivot-workflows) includes the frontend, SQL queries and tests. Use Node 24.13 or later, then run:

```bash
git clone https://github.com/revolist/revogrid-docs.git
cd revogrid-docs/examples/pivot-workflows
npm ci
npm run verify:sql
npm run dev
```

Open `http://127.0.0.1:49315`. One command starts the API and frontend. The SQLite database runs in memory and resets to the sample data when you restart the server.

The dependencies come from the public trial registry; you do not need an npm token. For production, follow the [licensed installation guide](https://pro.rv-grid.com/guides/installation/) and review the [trial limitations](/trial).

## What should the report show?

The sample company has seven sales records. Another company has a record worth 9,999 in the same database. That extra record helps test that each company sees only its own figures and quarter columns.

| Region | 2026-Q1 | 2026-Q2 | Region total |
| --- | ---: | ---: | ---: |
| North | 300 | 300 | 600 |
| South | 200 | 400 | 600 |
| West | 50 | 150 | 200 |
| **Grand total** | **550** | **850** | **1,400** |

With a page size of one, the first page contains North and the second contains South. Both pages must retain **550, 850 and 1,400** in the pinned total row. A total of 600 would mean the application accidentally totaled the current page.

Choose **Online** in the sales-channel selector. North becomes 500, South 400 and West 50. The whole-report totals become **250 for Q1, 700 for Q2, and 950 overall**. Filtering changes the underlying facts; pagination only changes which region is returned.

## What Pivot and the SQL endpoint each handle

| Responsibility | Owner |
| --- | --- |
| Render generated columns and aggregate cells | RevoGrid Pivot |
| Turn page changes into requests for grouped rows | Pivot with `PaginationPlugin` |
| Send the Pivot request over HTTP | `HttpPivotRemoteStore` |
| Authenticate, select the tenant and authorize fields | Application backend |
| Run SQL, decide how to handle missing values and calculate totals | Application backend |
| Return the row and column counts for the filtered report | Application backend |

`HttpPivotRemoteStore` connects the grid to your HTTP endpoint. You write the SQL and access checks on the server. The [server-side Pivot guide](https://pro.rv-grid.com/guides/pivot/server-side/server-side/) explains the connection, and the [request and response reference](https://pro.rv-grid.com/guides/pivot/server-side/remote-api-reference/) defines the data exchanged.

## Connect the browser to the endpoint

The complete `client.js` registers the grid, imports the styles and adds a request inspector. Its essential configuration is:

```js
import { defineCustomElements } from '@revolist/revogrid/loader';
import { PivotPlugin, HttpPivotRemoteStore } from '@revolist/pivot';
import { PaginationPlugin } from '@revolist/revogrid-pro';
import '@revolist/revogrid-pro/styles.css';
import '@revolist/pivot/styles.css';

defineCustomElements();
const grid = document.querySelector('revo-grid');
const remoteStore = new HttpPivotRemoteStore({ baseUrl: '' });

grid.plugins = [PivotPlugin, PaginationPlugin];
grid.pagination = { itemsPerPage: 1, initialPage: 0, total: 0 };
grid.pivot = {
  aggregationSemantics: 'server',
  rows: ['region'],
  columns: ['quarter'],
  filters: ['channel'],
  values: [
    { id: 'revenue', prop: 'sales', aggregator: 'sum', label: 'Revenue' },
  ],
  totals: { grandTotal: true },
  columnCollapse: false,
  contextMenu: false,
  engine: {
    mode: 'server',
    remoteStore,
    viewId: 'sales',
    fieldsVersion: 'v1',
    rowAxis: { offset: 0, limit: 1 },
    columnAxis: { offset: 0, limit: 20 },
  },
};
```

`aggregationSemantics: 'server'` keeps this report on the server calculation path. Your SQL still determines how nulls, counts and decimal precision work.

The full `client.js` also declares the supported report options: a sum of `sales`, rows grouped by `region`, and columns grouped by `quarter`. This keeps the UI aligned with the SQL this example implements. The server checks the same limits on every request.

Configure paging through `grid.pagination`. Pivot needs a page of already grouped results, the total group count and the column paths. Loading a page of raw transactions first would produce partial aggregates and incorrect totals.

## Validate the report before running SQL

`sql-pivot.mjs` checks the report ID, field version, row and column fields, and `revenue` measure. It bounds page offsets and sizes and accepts only known sales channels. An unsupported request, such as an average or a different grouping field, receives an error.

Keep table and column names in server code. Pass filter values as SQL parameters:

```js
const channelPredicate = selected.length
  ? ` AND channel IN (${selected.map(() => '?').join(', ')})`
  : '';
const where = `tenant = ?${channelPredicate}`;
const parameters = [tenantId, ...selected];

const regions = db.prepare(`
  SELECT DISTINCT region
  FROM sales
  WHERE ${where}
  ORDER BY region
`).all(...parameters);
```

The server passes `tenantId` to `loadPivot` separately from the request body. This local example uses a fixed sample company and has no login; a deployed application must get that company ID from the authenticated session. The endpoint rejects a `tenantId` supplied by the browser and limits request bodies to 16 KiB.

## Build quarter columns from the SQL result

Query distinct quarters using the same company and channel filters as the sales totals. Each quarter becomes a column path such as `['2026-Q1']`. The grand-total column has an empty path and a `grandTotal` kind:

```json
{
  "columnAxis": {
    "pathEncoding": "semantic-v1",
    "paths": [["2026-Q1"], ["2026-Q2"], []],
    "kinds": ["leaf", "leaf", "grandTotal"],
    "offset": 0,
    "limit": 20,
    "returned": 3,
    "totalCount": 3
  }
}
```

Pivot builds its headers from this response. Adding a quarter to the company's sales data can therefore add a report column without changing frontend code. The other company's test quarter, `2099-Q9`, must never appear.

Rows and columns have separate windows. The page controls change `viewport.rowAxis.offset`, moving between regions. If a report has more quarter columns than the requested column window allows, your application also needs a way to request those columns.

## Keep grand totals independent of the current page

The example reads the report members and totals in one database transaction. For a single cell, the SQL includes its region and quarter:

```sql
SELECT SUM(sales) AS revenue
FROM sales
WHERE tenant = ? AND region = ? AND quarter = ?;
```

For the grand total, keep the company filter and leave out the region and quarter:

```sql
SELECT SUM(sales) AS revenue
FROM sales
WHERE tenant = ?;
```

When the reader selects a sales channel, both queries receive the same channel filter. Each quarter total also filters by quarter while including every matching region. This is what keeps the total correct as the reader moves between pages.

Return the requested row groups in `data` and the pinned total cells in `summary`. Each cell identifies its row path, column path, coordinate kinds and measure ID (`revenue`). Pivot uses those coordinates to put each value in the right cell.

This example preserves SQL's `null` result for an empty group. Decide whether a missing combination should display as blank or zero before extending the report to averages or distinct counts.

## Filter facts, then change pages

The selector replaces the Pivot configuration with a new member selection:

```js
grid.pivot = {
  ...pivot,
  filterSelections: channel ? { channel: [channel] } : {},
};
```

The backend applies this channel selection before aggregating sales. Filtering a finished aggregate, such as “regions with revenue above 500,” can use SQL `HAVING` and needs a separate decision about which groups contribute to totals. This example rejects `having` requests because it does not implement that feature.

The [SQL backend guide](https://pro.rv-grid.com/guides/pivot/server-side/connect-olap-backend/) and [backend validation guide](https://pro.rv-grid.com/guides/pivot/server-side/backend-validation/) cover extending the endpoint beyond this fixed report.

## Test the report and plan for larger datasets

Run `npm run verify:sql` to check the totals across pages, channel filtering, tenant isolation and rejected requests. In the browser, click **Next** and check that the pinned total stays at 1,400. Then select **Online** and check that it drops to 950.

The sample keeps the SQL easy to follow: it allows up to 1,000 regions and 20 quarters and runs a small aggregate query for each requested cell. For a large sales database, batch those calculations into set-based queries and page the distinct members in SQL. Check the query plan and indexes against your actual data.

This endpoint covers paging, channel filtering and grand totals. Hierarchies, subtotals, calculated measures, drillthrough, arbitrary sorting and aggregate filters need additional backend work. That also applies to the [exact calendar comparisons available for local V2 reports](/blog/javascript-pivot-calculations#Compare-exact-calendar-months-when-data-has-gaps).

### Export every filtered group

The example has no complete-export endpoint. To add one, implement the backend export contract and advertise `fullExport: true` only when the adapter supports it. The Pivot plugin's `exportFullReport('xlsx', options)` then requests one authorized snapshot of the complete filtered report, with its own cancellation and limits. `exportXlsx()` and `exportCsv()` work from the currently loaded logical report.

In this sales example, a complete export after selecting **Online** should include all matching groups and the 950 grand total, even if the user is on the second page. Compare against one consistent dataset or snapshot when checking the total. See the [complete server export contract](https://pro.rv-grid.com/guides/pivot/server-side/complete-export/) for request validation and backend requirements.

For local calculations, continue with [weighted averages, percentages and running totals](/blog/javascript-pivot-calculations). For an application that needs analytical output without a grid, see [headless Pivot in Node.js](/blog/headless-pivot-nodejs).
