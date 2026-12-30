---
title: "How to Export a General Ledger and Financial Reports to Excel in JavaScript"
titleTemplate: false
description: "Build a JavaScript ledger that can browse a million postings. Export an Excel workbook, trace a budget variance to 48 postings, and verify a filtered CSV."
date: 2026-12-23
dateModified: 2026-12-27
author: RevoGrid Team
category: Data Grid
cardTitle: "From general ledger to Excel"
excerpt: "Advertising ran $81,499.55 over budget. Follow the number from a P&L to the underlying postings, then check the same total in a million-row ledger."
image: /blog/financial-ledger-excel-export-javascript.webp
imageAlt: General Ledger showing one million postings and the Excel export menu
tags:
  - Financial Reporting
  - Excel
  - Server-Side Data
---

# How to export a general ledger and financial reports to Excel in JavaScript

“Why did we spend $81,499.55 more than planned on advertising?”

If you build reporting software, you probably know what happens next. Someone downloads the profit and loss statement, asks for a transaction list, and spends the next half hour trying to make the two files agree. One file might cover the whole group while the other still has a department filter from yesterday.

You can save your users that work by giving them a workbook with the statement and the postings behind it. They can check the total, break it down by supplier, and send a colleague the same evidence without asking an engineer for another extract.

If people only need a few figures for a slide, **Copy selection** may be all you need to build. A workbook earns its keep when someone else needs to explain the figures. A separate ledger download becomes useful when analysts want to run their own queries across thousands of entries.

Try all three tasks with the synthetic books in [Meridian Group’s financial reporting demo](/demo/financial-reporting). You can do the first check in Excel before writing any JavaScript.

To see how the statement and ledger fit together, try the [financial reporting components](/financial-reporting) and select **Export to Excel** below the preview.

## Trace a budget variance to 48 postings

Open [Profit & Loss](/demo/financial-reporting) with the default 2026 quarterly view, all entities, and USD reporting currency. Find **Advertising** under **Operating Expenses → Sales & Marketing**. If the rows are collapsed, expand those two groups.

The default view rounds amounts to thousands, so the Q2 actual looks like **966**. Open **Display**, choose **Units**, and set **Decimals** to **2**. Now read across Q2.

| Q2 2026 Advertising | Amount |
| --- | ---: |
| Actual spend | $966,100.15 |
| Budget | $884,600.60 |
| Over budget | $81,499.55 |
| Over budget as a share of plan | 9.21% |

Choose **Export → Excel workbook**. Open `Meridian-financial-reporting.xlsx` and find Advertising on **Profit & Loss**. Now check that number from the other direction.

1. Open **Supporting Details** and turn on Excel’s filters for the header row.
2. Filter **Account** to **Advertising**. The **Date** column contains text in year-month-day order. Keep the dates starting with `2026-04`, `2026-05`, or `2026-06`.
3. Enter this formula in cell **N1**. It sums the visible amounts in **Reporting amount (USD)**.

```text
=SUBTOTAL(109,J2:J6689)
```

With those filters, **48 postings total $966,100.15**. The formula uses the last row of the default download. Adjust the range if you change the report scope. Column I contains local amounts, so adding it across entities would mix currencies.

The next useful question is which suppliers make up that spend. In a PivotTable over **Supporting Details**, put **Counterparty** in Rows and sum **Reporting amount (USD)** in Values. Apply the same account and date filters inside the PivotTable. Brightline Media accounts for **$225,866.42** of the quarter’s spend. To say how much of the overrun came from that supplier, you’d also need its budget.

## Export current grid state or a full reporting workbook

The word “export” means different things to the person preparing a meeting and the person reviewing the books. Make the choices visible in the menu.

| What the user needs | Where to go | What they get |
| --- | --- | --- |
| “I arranged the columns for tomorrow’s meeting.” | Profit & Loss → Export → **Current report .xlsx** | One **Statement** sheet with the current report’s visible columns and grouped headers. |
| “Send me the figures and the entries behind them.” | Profit & Loss → Export → **Excel workbook** | Profit & Loss, Balance Sheet, Cash Flow, Budget Comparison, and Supporting Details. |
| “I need these report rows in another tool.” | Profit & Loss → Export → **Filtered data .csv** | A flat statement with period and measure in each column name. |
| “I need the original journal lines.” | [General Ledger](/demo/financial-reporting?report=general-ledger) → **Reconciled books** → **Options** → **Export ledger XLSX** | The ledger grid’s Excel export for the original books. |
| “Give me every matching posting in the million-row sample.” | The [HTTP example below](#Download-every-matching-posting) | A streamed CSV of the complete query result. |

Try expanding **Q1 2026** before choosing **Current report .xlsx**. The exported header now includes January, February, and March. That matters if a reviewer needs to see which month changed. The RevoGrid Pro `ExportExcelPlugin` reads the mounted statement grid. The app adjusts merged headers to span the columns that remain visible. [Excel export API](/guide/data-grid-export-excel)

The five-sheet workbook takes a different route. The app asks the reporting model for the statements and builds the sheets with ExcelJS. It includes accounts even when their parent rows are collapsed on screen. The first column and two header rows stay frozen as you scroll through each statement.

For a smaller example, [compare the RevoGrid, AG Grid and ExcelJS workbooks](/blog/best-javascript-reporting-libraries#xlsx-test). All three contain the same 500 totals. Only the ExcelJS example includes the source rows and formulas.

In the default workbook, **Supporting Details** contains 6,688 postings from the closed months of 2026. The full-year forecast appears on the statement, but future estimates have no posted journals to look up. That’s why the Q2 actual is a good first number to check. [How the reporting model handles actuals and forecasts](/blog/build-financial-reporting-application-javascript)

## Keep the numbers useful in Excel

A quick way to catch a broken export is to change the display scale to **Thousands**, download the report again, and inspect the same amount in Excel’s formula bar. Your users should still be able to subtract the budget from the actual and get the full dollar difference.

The following values come from the default workbook’s **Profit & Loss** sheet. The cell addresses apply to that layout.

| Cell | Stored number | What the reader sees |
| --- | ---: | ---: |
| F21, actual | `966100.15` | USD 966,100.15 |
| G21, budget | `884600.60` | USD 884,600.60 |
| H21, variance | `81499.55` | USD 81,499.55 |
| I21, variance % | `0.0921` | 9.21% |

The JavaScript model stores money in cents. The export adapter divides by 100 once, then applies an Excel number format. A percentage uses a fractional value. A change in margin from 30% to 32% uses a value of 2 with a `pp` suffix for percentage points.

The exported cells contain values calculated by the app. If a colleague edits a budget amount in the file, the neighboring variance will keep its exported value. For a planning workbook where people expect recalculation, you’ll need to supply formulas for those relationships. [Statement and workbook export source](https://github.com/revolist/revogrid-docs/blob/1e015075dd8bb45ddef446a253cea95528807dcb/.vitepress/theme/components/financial-reporting/statement-export.ts)

## Generate bounded ledger blocks

Imagine an analyst looking for a journal near the end of a long ledger. They should be able to jump there without waiting for the browser to download the preceding 999,980 postings.

Open the [General Ledger](/demo/financial-reporting?report=general-ledger), select **1,000,000**, then use **Options** to jump to posting **999,981**. The UI counts from one. The data provider counts from zero, so the final 20 postings start at offset `999980`.

The demo runs the provider in the browser. It indexes the original journals as spans, finds the span containing the requested offset, and generates the rows for that block. The larger fixtures split journal amounts into smaller balanced pairs while preserving the original cents. The 10,000-posting fixture can sample whole pairs. Choose **Reconciled books** when you need the original journal IDs and amounts.

To test the final block, save the JavaScript below as `check-ledger.mjs` in the root of the [docs checkout](https://github.com/revolist/revogrid-docs).

```js
import assert from 'node:assert/strict';
import { createFinancialModel } from './.vitepress/theme/components/financial-reporting/finance/index.ts';
import { createLedgerProjection } from './.vitepress/theme/components/financial-reporting/ledger/ledger-projection.ts';

const books = createFinancialModel().ledger({ currency: 'USD' });
const provider = createLedgerProjection(books, 1_000_000);
const page = provider.load(999_980, 20, { date: 'desc' });

assert.equal(page.total, 1_000_000);
assert.equal(page.data.length, 20);
assert.equal(page.hasMore, false);
console.log(page.data.length, 'postings on the last page');
```

Run the file from the same directory with Node 24.

```sh
node check-ledger.mjs
```

## Download every matching posting

A common export bug is easy to miss in a small test. Your grid has 20 rows in memory, so the download contains 20 rows. The analyst asked for every Advertising posting, including the ones they never scrolled past.

The standalone [HTTP ledger example](https://github.com/revolist/revogrid-docs/tree/1e015075dd8bb45ddef446a253cea95528807dcb/examples/financial-reporting-ledger) gives the grid and the download separate endpoints. It runs locally with its own synthetic books. Set the filters in the URL because the server has no access to the settings in your browser demo.

Start the server in the docs checkout and leave that terminal open.

```sh
node examples/financial-reporting-ledger/server.ts
```

In a second terminal, request one page of Advertising entries and download the complete result in the same order.

```sh
query='size=1000000&account=advertising&order=date:desc'
curl --fail "http://127.0.0.1:49471/ledger?${query}&skip=0&limit=20" \
  --output page.json
curl --fail "http://127.0.0.1:49471/ledger.csv?${query}" \
  --output meridian-ledger.csv
```

Save this JavaScript as `check-page.mjs` next to `page.json`.

```js
import { readFileSync } from 'node:fs';

const page = JSON.parse(readFileSync('page.json', 'utf8'));
console.log(page.data.length, page.total, page.hasMore);
```

```sh
node check-page.mjs
```

Expect `20 14340 true`. The CSV contains **14,340 data rows** across all dates. Filter it to April through June 2026 and you’ll find **1,392 rows**. Sum **Reporting amount** and you’re back at **$966,100.15**, the same amount as the 48 original postings in the workbook. The larger fixture split the entries into smaller pieces. It didn’t create any extra spend.

The JSON endpoint accepts up to 512 rows per request. The CSV endpoint writes batches of 512 and rejects `skip` and `limit` so a caller can’t accidentally request a partial download. Both accept the same account, search, dataset size, and sort criteria. An empty result still includes the CSV header.

## What to check before connecting your own ledger

- **Keep the report scope with the request.** Carry the entity, reporting currency, period, and filters into the export. Apply permissions on the server. If postings can change during a download, use a shared snapshot or version so the statement and details refer to the same books.
- **Handle a change of mind.** If the user switches accounts during a long request, forward the RevoGrid Pro Infinity Scroll loader’s abort signal to `fetch`. Discard stale blocks and include the report scope, sort order, and filters in the cache key. [Server-side data guide](/guide/server-side-data) · [SQLite walkthrough](/blog/javascript-data-grid-server-side-pagination-sorting-filtering)
- **Check completeness as well as balance.** Removing both sides of a journal still leaves a balanced ledger. Compare posting IDs and counts against the source, then reconcile the signed amounts. For an expense-only extract like Advertising, compare the sum with the expense line. Its offsetting credits are in other accounts.

With the docs dependencies installed, run the projection and HTTP tests. The second command also streams and independently parses all one million postings, checks the first and last IDs against the paged API, and verifies that the complete ledger’s signed USD amounts sum to zero.

```sh
node --test examples/financial-reporting-ledger/{projection,server}.test.ts
MERIDIAN_TEST_MILLION=1 node --test examples/financial-reporting-ledger/server.test.ts
```

For your first release, pick one account your team regularly questions at month-end. Give a colleague the workbook and ask them to find the entries behind that line. If they can explain the total and identify the supplier they want to call, you’ve built the part of the export they’ll use.
