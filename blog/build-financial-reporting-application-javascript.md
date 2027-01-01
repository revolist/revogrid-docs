---
title: How to Build a Financial Reporting Application in JavaScript
description: Build a JavaScript financial reporting app that traces a budget variance to journal entries and reconciles cash across the balance sheet and cash flow statement.
cardTitle: From a P&L variance to the original journal
excerpt: Follow an $81,499.55 advertising overrun from the income statement to 48 postings, then reconcile closing cash across two reports.
date: 2026-12-23
dateModified: 2026-12-27
author: RevoGrid Team
category: Data Grid
image: /blog/build-financial-reporting-application-javascript.webp
imageAlt: Profit and loss statement with an advertising variance and its supporting transactions
tags:
  - Financial Reporting
  - TypeScript
  - RevoGrid
---

# How to build a financial reporting application in JavaScript

The controller is reviewing June close and asks why Q2 Advertising came in $81,499.55 over budget. The P&L gives them the size of the problem. To follow up with the right person, they need to see which suppliers make up the spend and open the journal behind a charge. If that first question turns into a request for three spreadsheets every month, there’s a good case for building a reporting workspace.

Start with the questions your team asks at close. A read-only statement may cover a monthly reporting pack. Add drill-through when people need to investigate the numbers themselves, or build linked statements when they need to explain how cash moved. Meridian Group’s synthetic books let you try both workflows. [Open the financial reporting demo](/demo/financial-reporting)

## Follow the Q2 overrun to a journal

1. Open **Profit & Loss** with all entities, USD, and the default 2026 quarterly view. Expand **Operating Expenses**, then **Sales & Marketing**. Under **Display**, use **Units** and set **Decimals** to **2** to read the full amounts.
2. On the **Advertising** row, compare Q2 **Actual** ($966,100.15) and **Budget** ($884,600.60). The **$81,499.55** difference is unfavorable because Advertising is an expense. For a revenue line, a positive difference can be favorable.
3. Select the Q2 **Actual** cell and choose **Inspect value**. Its 48 postings add up to $966,100.15. In **Vendor, reference or journal**, enter **Brightline Media** to narrow the list. The filtered movement is **$225,866.42**. That is this supplier’s spend. You’d need its budget to determine its share of the overrun.
4. Open a journal ID from that filtered list. The selected journal shows the two posting lines and **Debits equal credits**. Choose **Back to transactions** to pick up where you left off with the supplier filter still applied.

The selected report cell identifies the account, period, and measure. The inspector uses the same entity, department, and reporting currency as the statement. A vendor search further narrows the postings inside the inspector. Keep the two scopes distinct so a filtered list can show its own movement without changing the amount the user is investigating.

If the reader selects **Variance** instead, show the calculation and let them inspect its inputs. Budget is a modeled amount, so the actual journals explain the spend and the budget provides the comparison. Meridian uses percentage points for changes in margin and suppresses relative variance when the baseline is missing, zero, or the two values have different signs.

## Start with balanced journals

A Meridian journal records the date, entity, debit account, credit account, and a single amount in the entity’s local minor units. For currencies in this demo, minor units are cents or pence. Keep journal and account IDs with the postings so a user can get from a statement line to the complete entry even after filtering the grid.

Translate each journal amount once, then create the two posting legs with opposite signs. With this order, the two legs balance in the reporting currency even when the exchange rate requires rounding. The statement model applies presentation signs afterward so expense rows can show spending as a positive amount.

The fixtures cover 2024–2026 and close through June 2026. Meridian uses fixed rates of 1.085 USD per EUR and 1.265 USD per GBP. It converts between currencies by multiplying by the source currency’s USD rate, dividing by the target currency’s USD rate, then rounding to the target minor unit. The demo offers local currency when a single entity is selected. Production consolidation would need approved exchange rates and accounting rules for translation and intercompany eliminations. Those are outside the sample’s fixed-rate model.

## Aggregate the right kind of period

The same **Q2 2026** window asks a different question on each statement.

| Report | What the reader wants to know | What the model computes |
| --- | --- | --- |
| Profit & Loss | How much did we earn or spend this quarter? | Revenue and expenses from April through June. |
| Balance Sheet | What did we own and owe at June close? | Cumulative balances as of June 30. Use the March close for the opening balance. |
| Cash Flow | How did cash get from the March close to the June close? | Opening cash plus the quarter’s signed cash movement. |

Open **Cash Flow**, then find **Closing Cash Balance** for Q2. In the default all-entity USD view, **$33,317,181.60** opening cash plus **$2,559,386.92** net movement gives **$35,876,568.52**. Compare that with **Cash** on the Balance Sheet under **As of 30 Jun 2026**. If the amounts diverge in your own app, first check whether both reports used the same closing date, entity scope, and currency. [Open the cash flow statement](/demo/financial-reporting?report=cash-flow)

### Keep the accounting model outside the grid

Meridian defines subtotal relationships in the report model and gives rows stable account IDs and parent IDs. The app turns that hierarchy into a visible row list. RevoGrid pins the Account column and groups the measures under each period header. When the user collapses **Sales & Marketing**, the grid hides supporting rows and the model keeps the same subtotal. This also lets the application use the same definitions for actuals, budget, and forecast. [Column pinning guide](/guide/column/pin)

## Reconcile a variance to underlying transactions

Save the JavaScript below as `check-reporting.mjs` in the root of the docs checkout. It imports the application’s deterministic model directly. It checks both the Advertising drill and the closing cash tie-out, with integer cents throughout.

```js
import assert from 'node:assert/strict';
import {
  createFinancialModel,
  makePeriods,
} from './.vitepress/theme/components/financial-reporting/finance/index.ts';

const model = createFinancialModel();
const period = makePeriods('quarterly', 2026).find(({ id }) => id === 'q2');
assert.ok(period);
const options = { currency: 'USD', comparison: 'budget' };

function statementCell(view, account) {
  const row = model
    .report(view, [period], options)
    .find(({ id }) => id === account);
  assert.ok(row, account);
  return row.cells[period.id];
}

const advertising = statementCell('profit-loss', 'advertising');
const detail = model.drill('advertising', period, options);
assert.equal(detail.rows.length, 48);
assert.equal(
  detail.rows.reduce((sum, row) => sum + row.reportingAmount, 0),
  advertising.actual,
);
assert.equal(advertising.actual, 96_610_015);
assert.equal(advertising.comparison, 88_460_060);
assert.equal(advertising.variance, 8_149_955);
assert.equal(advertising.favorable, false);

const opening = statementCell('cash-flow', 'opening-cash').actual;
const movement = statementCell('cash-flow', 'net-cash-movement').actual;
const closing = statementCell('cash-flow', 'closing-cash').actual;
assert.equal(opening + movement, closing);
assert.equal(closing, statementCell('balance-sheet', 'cash').actual);
assert.equal(closing, 3_587_656_852);

console.log('Q2 Advertising and closing cash reconcile.');
```

Run the file from the same directory with Node 24.

```sh
node check-reporting.mjs
```

When you connect your own ledger, keep the same checks and run them for a single entity and a consolidated view. Test a journal posted on the last day of the quarter and one posted on the first day of the next. A report can balance and still include entries from the wrong period.

## Reproduce the integration

Start with one quarter, one expense line, and a drill that reaches a complete journal. Put it in front of someone who closes the books and ask them to explain the variance. Their next question will tell you which filter, statement, or export to build next.

- Try the [JavaScript financial reporting data grid](/financial-reporting) and compare the Q2 income statement across five framework examples.
- Review which pieces the grid provides and which belong to the reporting model. [Financial reporting capability audit](/guide/financial-reporting-capabilities)
- Render the statement hierarchy in your framework. [Vue grid starter](/guide/demos/vue/vue3-datagrid) · [React grid starter](/guide/demos/react/react-datagrid) · [Angular grid starter](/guide/demos/angular/angular-datagrid)
- Give planners a way to test an assumption before committing it. [Editable forecasts and weighted margins](/blog/financial-forecasting-pivot-javascript)
- Give reviewers the figures and supporting postings in one file. [Ledger and Excel export walkthrough](/blog/financial-ledger-excel-export-javascript)
- [Build a profit and loss statement in React](/blog/react-profit-and-loss-statement) to check how account classification affects gross margin.
