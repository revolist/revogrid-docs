---
title: How to Build a Profit and Loss Statement in React
cardTitle: Build a profit and loss statement in React
description: Build a React profit and loss statement with downloadable TypeScript code. Calculate gross margin and net income, and catch missing balances or account mappings.
excerpt: Reclassify an $8,000 expense in a live React P&L, then download the code and test how it handles missing balances and mappings.
date: 2026-12-27
author: RevoGrid Team
category: Data Grid
demoUrl: "#april-margin"
image: /blog/react-profit-and-loss-statement.png
imageAlt: "Moving packing costs reduces gross margin from 50% to 42% and leaves net income unchanged"
tags:
  - React
  - TypeScript
  - Financial Reporting
  - Income Statement
---

<script setup>
import appSource from './react-profit-and-loss-statement/App.tsx?raw'
import modelSource from './react-profit-and-loss-statement/statement.ts?raw'
import cssSource from './react-profit-and-loss-statement/App.css?raw'
import StatementDemo from './react-profit-and-loss-statement/StatementDemo.vue'

// Keep downloads independent of Vite's TS transforms and theme CSS bundle.
const sourceUrl = source => 'data:text/plain;charset=utf-8,' + encodeURIComponent(source)
</script>

# How to build a profit and loss statement in React

April’s gross margin fell from **50% to 42%**, but net income stayed at **$18,000**. The same $8,000 of packing costs moved from operating expenses to cost of sales.

To build a monthly profit and loss statement (P&L), also called an income statement, start with signed account balances for the month. Assign each account to a reporting category and calculate the subtotals in a TypeScript function. React stores the selected category and passes the result to a read-only [RevoGrid Core table](/guide/react/).

Use the [interactive income statement](#april-margin) to see how classification changes the numbers, then [download the React source files](#react-setup) to run the same report locally. The example uses MIT-licensed RevoGrid Core and fictional data.

## Move account 5100 and check gross margin {#april-margin}

Move packing from **Operating expenses** to **Cost of sales**. Gross profit falls from $50,000 to $42,000. Operating expenses fall by the same $8,000, so operating profit stays at $22,000.

<ClientOnly>
  <StatementDemo />
</ClientOnly>

Silently dropping the packing expense would overstate net income by $8,000, showing $26,000. Try the two checks that prevent this.

- **Choose Unmapped.** The $8,000 balance is present and the calculation stops at **Map account 5100 before reporting.** Choose **Cost of sales** to restore the report.
- **With Cost of sales selected, check Simulate a missing packing balance.** The mapping exists and the feed has no row for 5100. **Restore balance** brings the row back with the existing classification, so the margin returns to 42%.

Both errors hide the grid and summary until the inputs are valid. If you trigger both errors, the missing balance appears first because the calculation checks feed completeness before it checks mappings. The controls reset on reload.

## How to calculate gross margin and net income

Gross profit is revenue plus signed cost of sales. Gross margin is gross profit divided by revenue. In this example, add signed operating expenses to gross profit to get operating profit, then add signed income tax to get net income. Expenses are already negative in the feed. Subtracting them again would inflate profit.

| April, USD | Packing in operating expenses | Packing in cost of sales |
| --- | ---: | ---: |
| Revenue | $100,000 | $100,000 |
| Cost of sales | -$50,000 | -$58,000 |
| Gross profit | $50,000 | $42,000 |
| Gross margin | 50% | 42% |
| Operating expenses | -$28,000 | -$20,000 |
| Operating profit | $22,000 | $22,000 |
| Income tax | -$4,000 | -$4,000 |
| Net income | $18,000 | $18,000 |

With packing in cost of sales, $42,000 of gross profit divided by $100,000 of revenue gives **42% gross margin**, down eight percentage points. Cost of sales increases by $8,000 and operating expenses decrease by $8,000. Each version includes packing once, so operating profit and **$18,000 net income** stay the same.

This is a fictional management report for a single month and currency. It has no interest or other non-operating items. The tax expense comes from the input. Your finance team determines which costs belong in each category. The SEC's [income statement introduction](https://www.sec.gov/files/income-statement-building-blocks.pdf) explains the terminology.

## Set up the React project {#react-setup}

We tested this [Vite React TypeScript starter](https://vite.dev/guide/) with Node.js 24.22.1, React 19.3.1 and RevoGrid 4.35.0. In an existing React 19 project, run only the last command. Check that TypeScript targets ES2020 or later for `bigint` literals and includes the ES2022 library or later for `Object.hasOwn`.

```sh
npm create --yes vite@9.4.2 april-statement -- --template react-ts --no-interactive --no-install
cd april-statement
npm install @revolist/react-datagrid@4.35.0 @revolist/revogrid@4.35.0
```

In the new starter, remove `import './index.css'` from `src/main.tsx` to avoid its default layout. Keep the React root and Strict Mode. Download these files into `src/`, replacing the starter’s App files.

- <a :href="sourceUrl(modelSource)" download="statement.ts">statement.ts</a> contains the balances, mappings and calculation.
- <a :href="sourceUrl(appSource)" download="App.tsx">App.tsx</a> connects the controls to the grid.
- <a :href="sourceUrl(cssSource)" download="App.css">App.css</a> styles the report and highlights the subtotal rows.

Run `npm run dev` and open the local URL Vite prints. The report starts at **50% gross margin**. Choose **Cost of sales** and check for **42% gross margin** and **$18,000 net income**. Run `npm run build` separately to type-check the starter and create a production build.

<figure class="pnl-example">
  <img src="/blog/react-pnl/april.webp" width="590" height="541" alt="React P&L with packing in cost of sales, gross profit of $42,000, operating profit of $22,000 and net income of $18,000" loading="lazy" decoding="async" />
  <figcaption>The standalone React app after moving account 5100 to cost of sales. All seven lines come from the same five balances.</figcaption>
</figure>

## Turn account balances into statement lines

`src/statement.ts` takes one row per account for April, with `account` as a string and `cents` as a signed integer. A repeated account stops the report. Including the same $8,000 packing balance twice would make net income look like $10,000. If your feed contains cumulative year-to-date figures, isolate monthly activity before calling `statement`. For April in a calendar fiscal year, subtract March’s closing year-to-date amount from April’s for each account on the same currency and reporting basis.

| Account | April activity | Signed cents | Mapping |
| --- | --- | ---: | --- |
| 4000 | Sales | 10,000,000 | `sales` |
| 5000 | Materials | −5,000,000 | `direct` |
| 5100 | Packing | −800,000 | `overhead` or `direct` |
| 6000 | Administration | −2,000,000 | `overhead` |
| 7000 | Income tax | −400,000 | `tax` |

If your API sends debit and credit activity as separate positive amounts, this example uses credits minus debits for these income statement accounts. A $100 credit against a packing expense contributes **+10,000 cents**. If the source contains individual postings, check for duplicate posting IDs first, then sum by account and period. The $8,000 packing charge and its $100 credit produce one April balance of −790,000 cents for account 5100. Taking the absolute value of every expense would turn that reversal into another charge.

<<< @/blog/react-profit-and-loss-statement/statement.ts

### What if an account is missing or revenue is zero?

`aprilAccounts` lists the accounts expected by the close checklist. Build that list independently of the response. Deriving it from the rows you just received would let an incomplete response pass. A row with zero cents counts as present. A missing row blocks this example because its feed promises a row for every required account.

The mapping check answers where each incoming balance belongs. Each account needs one of the four categories shown above. The base mapping leaves out 5100 so the selector can supply its category. A new account in the feed still needs a mapping even when it falls outside the required accounts list.

The function rejects fractional or unsafe input cents. It adds signed balances as `bigint` values so the total stays exact regardless of the order in which charges and reversals arrive. Before returning the seven lines, it checks that each total fits in a safe integer number of cents. When revenue is zero or negative, the function returns `null` for the margin and React displays a dash alongside the dollar subtotals.

## Render the P&L and handle a missing account

`src/App.tsx` stores the selected category and the simulated feed failure. It derives the report from those two inputs. The component creates a fresh mapping on every recalculation so choosing **Unmapped** cannot accidentally reuse the previous rule.

<<< @/blog/react-profit-and-loss-statement/App.tsx

In `columns`, `prop` selects the field to display from each row in `source`. The `label` field names the statement line and `value` holds the formatted dollar amount. The read-only grid pins the amount on the right and uses `rowClass="emphasis"` to style the three profit lines. It displays the rows in statement order. The `formatCents` helper formats whole dollars and inserts the exact two remaining digits. Use the signed `cents` values in `report.lines` for calculations and numeric exports. [React grid setup and props](/guide/react/)

::: details App.css for the standalone report
<<< @/blog/react-profit-and-loss-statement/App.css
:::

### Connect a real monthly balance feed

Pass the loaded rows, the mapping and the close checklist for the selected month to `statement`. Keep the period, currency, required accounts and mapping version together. When the user switches months, clear the old results while loading and ignore late responses from the previous request. Include the loaded rows, mapping and required account list in the [memo dependencies](https://react.dev/reference/react/useMemo).

Show the statement once the request succeeds and validation passes. If the request fails, offer a retry for the same period. If the response lacks a required balance, reload or correct the source. If an account has no mapping, correct the rule and rerun the calculation. **Restore balance** restores the local fixture and returns keyboard focus to the checkbox as the alert closes.

## Verify the result before connecting a ledger

Save the following as `check.mjs` in the project root and run `node check.mjs` with Node.js 24. A failed assertion stops the script.

```js
import assert from 'node:assert/strict';
import { aprilAccounts, balances, base, statement } from './src/statement.ts';

const direct = { ...base, 5100: 'direct' };
const before = statement(balances, { ...base, 5100: 'overhead' }, aprilAccounts);
const after = statement(balances, direct, aprilAccounts);
assert.equal(before.margin, 0.5);
assert.equal(after.margin, 0.42);
assert.equal(after.gross, 4_200_000);
assert.equal(
  after.lines.find(({ label }) => label === 'Operating profit').cents,
  2_200_000,
);
assert.equal(after.net, 1_800_000);
assert.equal(before.net, after.net);
assert.match(statement(balances, base, aprilAccounts).error, /Map account 5100/);
const partial = balances.filter(row => row.account !== '5100');
assert.match(
  statement(partial, direct, aprilAccounts).error,
  /Missing balance for account 5100/,
);
const repeated = [...balances, balances.find(row => row.account === '5100')];
assert.match(statement(repeated, direct, aprilAccounts).error, /Duplicate balance/);
console.log('April P&L checks passed');
```

In the documentation checkout, run the regression tests with Node.js 24.

```sh
node --test tests/unit/blog/reactProfitAndLoss.test.mjs
```

The tests cover all seven statement lines, mapping recovery, missing rows, expense reversals, nonpositive revenue and invalid amounts. Before using a real feed, run the report for a closed month and compare it with the approved report for the same period and currency. Check gross profit, operating profit and net income separately. When net income matches and gross profit differs, compare which accounts feed cost of sales and operating expenses. When an account balance differs, check for missing or duplicated postings upstream.

## When do you need more than a React table?

**For transaction drill-down**, store the approved mapping version with the period and balance snapshot. Keep the journal IDs behind each account so a reviewer can trace an amount. The [JavaScript financial reporting guide](/blog/build-financial-reporting-application-javascript) explains how to build that ledger and reconcile the statements.

<figure class="pnl-example">
  <img src="/blog/react-pnl/financial-reporting.webp" width="1146" height="760" alt="RevoGrid Financial Reporting demo with operating expenses expanded to compare advertising actuals with budget" loading="lazy" decoding="async" />
  <figcaption>In the separate <a href="/demo/financial-reporting">RevoGrid Financial Reporting demo</a>, open Operating Expenses and Sales &amp; Marketing to inspect Advertising. The small Core example above does not implement these budget or journal views.</figcaption>
</figure>

**For workbook-based projections**, consider a spreadsheet when analysts need to change formulas or maintain several linked sheets.

<figure class="pnl-example">
  <img src="/blog/react-pnl/spreadjs.webp" width="1361" height="601" alt="SpreadJS React workbook with a yearly profit and loss projection, a monthly chart and worksheet tabs" loading="lazy" decoding="async" />
  <figcaption>The <a href="https://developer.mescius.com/spreadjs/demos/showcase/profit-loss/react">SpreadJS React projection demo</a> places a yearly summary and monthly chart on the same worksheet.</figcaption>
</figure>

**For an Excel variance report**, start with a template if the team already works in Excel and mainly compares actuals with plan, forecast and last year.

<figure class="pnl-example">
  <img src="/blog/react-pnl/zebra-bi.webp" width="712" height="440" alt="Zebra BI income statement with prior year, actual, plan and forecast columns and variance charts" loading="lazy" decoding="async" />
  <figcaption><a href="https://zebrabi.com/template/income-statement-py-ac-pl-fc/">Zebra BI’s Excel template</a> puts the differences beside each statement line.</figcaption>
</figure>

For the monthly React report, [return to April’s example](#april-margin) and check which subtotal changes first. If only the expense category changed, gross profit can move while operating profit and net income stay fixed.

<style scoped>
.pnl-example { margin: 20px 0; }
.pnl-example img { width: 100%; height: auto; border: 1px solid var(--vp-c-divider); border-radius: 8px; }
.pnl-example figcaption { margin-top: 8px; color: var(--vp-c-text-2); font-size: .875rem; line-height: 1.5; }
</style>
