---
title: How to Build a Profit and Loss Statement in React
cardTitle: Build a React P&L statement
description: Build a React income statement with TypeScript and RevoGrid Core. Map accounts to report lines, calculate gross margin and catch missing classifications.
excerpt: Move one packing expense and watch gross margin fall from 50% to 42%. Then see how React handles an unmapped account.
date: 2026-12-27
author: RevoGrid Team
category: Data Grid
demoUrl: "#april-margin"
image: /blog/build-financial-reporting-application-javascript.webp
imageAlt: Income statement and supporting transactions in the full RevoGrid financial reporting example
tags:
  - React
  - TypeScript
  - Financial Reporting
  - Income Statement
---

<script setup>
import StatementDemo from './react-profit-and-loss-statement/StatementDemo.vue'
</script>

# How to build a profit and loss statement in React

April's gross margin was 50% yesterday. Today it's 42%. Nobody changed a sale or booked a new expense. What changed was the rule for where the report puts $8,000 of packing costs.

To build a profit and loss statement (P&L) in React, keep the account balances separate from the rules that assign them to report lines. Calculate the subtotals in a pure function. React can then redraw the statement whenever a rule changes and withhold the numbers if an account loses its mapping.

## Move account 5100 and check gross margin {#april-margin}

Change **Operating expenses** to **Cost of sales**. Look at the two rows immediately above operating profit. Gross profit falls by $8,000 and operating expenses become $8,000 less negative. Operating profit stays at $22,000.

<ClientOnly>
  <StatementDemo />
</ClientOnly>

Now choose **Unmapped**. The report disappears and asks you to map account 5100. Restore either category to rebuild the statement. The selection lives in this React component and resets on reload.

| April, USD | Packing in operating expenses | Packing in cost of sales |
| --- | ---: | ---: |
| Revenue | $100,000 | $100,000 |
| Gross profit | $50,000 | $42,000 |
| Gross margin | 50% | 42% |
| Operating profit | $22,000 | $22,000 |
| Net income | $18,000 | $18,000 |

This is a fictional management report for a single month and currency. It has no interest or other non-operating items. The tax expense comes from the input. Your finance team determines which costs belong in each category. The SEC's [income statement introduction](https://www.sec.gov/files/income-statement-building-blocks.pdf) explains the terminology.

## Set up the React project

Start with a React 19 TypeScript application, such as a Vite React starter. Install the same grid and wrapper used here.

```sh
npm install @revolist/react-datagrid@4.35.0 @revolist/revogrid@4.35.0
```

The example uses the MIT-licensed RevoGrid Core for the read-only table. The two files below are the source of the live example. They need no Pro plugins or financial reporting service.

## Turn account balances into statement lines

Save this as `src/statement.ts`. Each balance is the signed activity for April in integer cents. Sales are positive, expenses negative. If your API returns separate debits and credits, normalize them to the reporting sign convention before calling this function.

<<< @/blog/react-profit-and-loss-statement/statement.ts

The base mapping deliberately leaves out 5100. If an unknown account simply fell through the loop, April's net income would jump to $26,000. Returning an error instead gives the user a specific account to fix. A completely missing balance requires a separate completeness check against the upstream ledger.

Gross margin is gross profit divided by revenue. With packing included in cost of sales, that gives $42,000 / $100,000, or 42%. The change is **eight percentage points**. This report displays a dash when revenue is zero or negative.

## Render the P&L and handle a missing account

Replace `src/App.tsx` with this component. Keep the starter's existing entry point and run `npm run dev`.

<<< @/blog/react-profit-and-loss-statement/App.tsx

The select holds the only editable state. On each change, React copies the base rules and calculates a fresh report from the same five balances. That copy matters when a user picks **Unmapped** after a valid category. A shared mutable map could retain the last assignment and leave a plausible statement on screen.

The [React grid](/guide/react/) receives a stable column definition and a memoized array of display rows. Formatting happens after the calculations. Keep the cents in the model for any downstream calculations or numeric export. The grid preserves the statement's line order because these columns have no sorting enabled.

## Verify the result before connecting a ledger

In the documentation checkout, run the regression tests with Node.js 24.

```sh
node --test tests/unit/blog/reactProfitAndLoss.test.mjs
```

The tests check all seven statement lines after reclassification, recovery after a missing mapping, zero revenue and invalid amounts. For your own data, start with a month your finance team has already closed. Compare gross profit, operating profit and net income independently. Matching the bottom line alone would miss April's eight-point margin change.

If users need to reopen a past report, store the approved mapping version alongside the period and balance snapshot on your server. To trace a statement line back to individual journal entries, continue with the [JavaScript financial reporting application](/blog/build-financial-reporting-application-javascript) or open the [interactive financial statements](/demo/financial-reporting).

For a workbook-based projection, try the [SpreadJS React profit and loss example](https://developer.mescius.com/spreadjs/demos/showcase/profit-loss/react). For a statement comparing actuals with plan, forecast and prior year, see [Zebra BI's Excel income statement](https://zebrabi.com/template/income-statement-py-ac-pl-fc/).
