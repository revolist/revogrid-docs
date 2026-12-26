---
title: Build a Million-Posting Ledger and Export Financial Reports to Excel
description: Request bounded journal windows, keep remote query state consistent, and export numeric financial statements with grouped headers and multiple Excel worksheets.
date: 2026-12-23
author: RevoGrid Team
category: Data Grid
image: /blog/financial-ledger-excel-export-javascript.webp
imageAlt: General Ledger showing one million postings and the Excel export menu
tags:
  - Financial Reporting
  - Excel
  - Server-Side Data
---

# Build a million-posting ledger and export financial reports to Excel

A large General Ledger and a complete financial workbook use different data paths. A ledger loads the window a user is inspecting. A workbook materializes an explicitly scoped report, which may contain rows or detail beyond the currently visible window. [Meridian Group’s showcase](/demo/financial-reporting) provides both workflows.

## Generate bounded ledger blocks

Open the [General Ledger](/demo/financial-reporting?report=general-ledger) and choose the transaction count. The in-browser provider can project up to 1,000,000 postings from the same closed-period journals used by the statements. Larger datasets split the source entries. Each fragment has balanced debit and credit legs and the fragments preserve the original amount. The smallest fixture can sample whole journal pairs. Use the Reconciled Books view when you need the exact original entries.

The provider indexes the source postings as spans. A request seeks to the relevant span and materializes only the requested block. For example, from the docs checkout with Node 24:

```js
import assert from 'node:assert/strict';
import { createFinancialModel } from './.vitepress/theme/components/financial-reporting/finance/index.ts';
import { createLedgerProjection } from './.vitepress/theme/components/financial-reporting/ledger/ledger-projection.ts';

const books = createFinancialModel().ledger({ currency: 'USD' });
const provider = createLedgerProjection(books, 1_000_000);
const window = provider.load(999_980, 20, { date: 'desc' });

assert.equal(window.total, 1_000_000);
assert.equal(window.data.length, 20);
assert.equal(window.hasMore, false);
```

The showcase uses a browser provider. To try the standalone HTTP reference with Node 24, start it from the docs checkout and leave it running in the first terminal. [HTTP ledger reference source](https://github.com/revolist/revogrid-docs/tree/1e015075dd8bb45ddef446a253cea95528807dcb/examples/financial-reporting-ledger)

```sh
node examples/financial-reporting-ledger/server.ts
```

In a second terminal, request the last 20 postings as JSON, then download all matching Advertising postings as CSV.

```sh
curl --fail 'http://127.0.0.1:49471/ledger?size=1000000&skip=999980&limit=20&order=date:desc'
curl --fail 'http://127.0.0.1:49471/ledger.csv?size=1000000&account=advertising&order=date:desc' -o meridian-ledger.csv
```

For a production connection, keep sorting, filtering, permissions and scale-dependent queries behind the service. Forward the RevoGrid Pro Infinity Scroll loader’s abort signal to the fetch request. Make a query change invalidate the previous window and key cached blocks by sort, filter and scope. See the [server-side data guide](/guide/server-side-data) and [SQLite backend walkthrough](/blog/javascript-data-grid-server-side-pagination-sorting-filtering).

## Export current grid state or a full reporting workbook

Open [Profit & Loss](/demo/financial-reporting) and use **Export**. **Visible statement** calls the RevoGrid Pro `ExportExcelPlugin` on the mounted grid. **Financial workbook** builds five worksheets from the report scope: Profit & Loss, Balance Sheet, Cash Flow, Budget Comparison and Supporting Details. The application assembles those sheets and loads the provider on demand.

The shared statement adapter converts minor units to numeric currency units before writing Excel cells. Percentage values become fractional numbers, and differences between ratios remain percentage-point numbers. The workbook attaches number formats to those values. Display scaling in the browser has no effect on the spreadsheet’s underlying amounts.

Check the workbook with a reader independent of the runtime writer. Verify numeric cell types, group headers, sheet count, freeze panes and which transaction dates fall into Supporting Details. [RevoGrid Pro Excel export API](/guide/data-grid-export-excel)

For a complete filtered ledger export, the standalone HTTP reference streams CSV in 512-posting batches. It accepts the same size, search, account and sort criteria as the paged JSON endpoint. The CSV covers all matching rows in the local synthetic fixture and carries unscaled amounts with two decimals and explicit currency columns. It runs separately from the interactive browser demo.

Install the docs workspace dependencies before running the export checks from the docs checkout. The tests use `csv-parse` to read the download independently. The optional scale test checks one million postings and reconciles their signed reporting amounts to zero.

```sh
node --test examples/financial-reporting-ledger/server.test.ts
MERIDIAN_TEST_MILLION=1 node --test examples/financial-reporting-ledger/server.test.ts
```
