---
title: Build an Editable Financial Forecast and Pivot in JavaScript
description: Update protected forecast inputs, recompute EBITDA, and calculate weighted margins using RevoGrid and RevoGrid Pivot.
date: 2026-12-23
dateModified: 2026-12-26
author: RevoGrid Team
category: Data Grid
image: /blog/financial-forecasting-pivot-javascript.webp
imageAlt: Budget forecast with a July advertising cell in edit mode and an EBITDA summary
tags:
  - Financial Reporting
  - Forecasting
  - Pivot
---

# Build an editable financial forecast and pivot in JavaScript

[Meridian Group’s planning workspace](/demo/financial-reporting?report=budget-forecast) uses RevoGrid to edit future forecast inputs by legal entity and account. A marketing team can apply a 15% Advertising increase across the remaining year, review the effects on EBITDA and net income, and reverse the change. The same scenario can drive the statements without changing historical journals.

## Give each forecast input a stable identity

Protect closed periods and calculated totals at the edit boundary. In Meridian, a forecast override belongs to a scenario and has a key assembled from entity, account and calendar month. Because the key is independent of grid row and column coordinates, moving or hiding a row does not redirect an edit to another entity.

When a range paste arrives, validate every target before committing the new scenario state. Keep the prior override map as one undo entry. A failed operation leaves the existing map intact. The browser stores named scenario values locally so a reload can restore them.

The following smoke check runs in Node 24 from the docs checkout. It edits one entity’s July Advertising forecast through the same override interface as the grid, then checks the corresponding consolidated EBITDA value.

```js
import assert from 'node:assert/strict';
import {
  createFinancialModel,
  makeMonth,
  planningKey,
} from './.vitepress/theme/components/financial-reporting/finance/index.ts';

const model = createFinancialModel();
const options = { currency: 'USD', comparison: 'budget' };
const month = '2026-07';
const advertising = model.planning(options).find(({ accountId }) => accountId === 'advertising');
const key = planningKey(advertising.id, month);
const value = Math.round(advertising.values[month] * 1.15);

function ebitda(overrides) {
  return model.report('profit-loss', [makeMonth(month)], { ...options, overrides })
    .find(({ id }) => id === 'ebitda').cells[month].actual;
}

assert.equal(ebitda({}), 159_661_336);
assert.equal(ebitda({ [key]: value }), 157_589_640);
```

The example lowers July EBITDA from $1,596,613.36 to $1,575,896.40. Dropping the override restores the initial scenario value. The grid history stores and reapplies override maps for undo and redo.

## Make the supported formula behavior explicit

Meridian’s planning editor evaluates expressions using the RevoGrid Pro formula evaluator, with named inputs `BASELINE` and `ACTUAL`. For example, enter `=ROUND(BASELINE*1.15,2)` into a forecast cell. The scenario saves the evaluated amount for the selected entity, account and month. Named inputs make this use case independent of visible cell addresses. For live spreadsheet references across cells or workbook import, consult the full [RevoGrid Pro formula integration](/guide/cell/formula).

## Calculate margin after pivot aggregation

Open [Pivot Analysis](/demo/financial-reporting?report=pivot-analysis) and choose **Profitability by Product**. The layout adds Revenue, Gross Profit and Gross Margin. The first two use sum aggregations. The margin measure uses a RevoGrid Pivot formula whose operands are the aggregated measures for the current intersection. A quarter with $54 of profit on $100 of revenue and one with $10 of profit on $50 of revenue combine to a margin of $64 ÷ $150, or 42.7%.

Use the [RevoGrid Pivot configuration guide](/pivot/) to choose row, column and filter dimensions for the dataset. Keep formula measures and their dependencies together. Meridian removes Gross Margin from the active layout when either source measure is missing.

For a separate month-over-month view, use month-start dates and an [exact calendar comparison](/blog/javascript-pivot-calculations#Compare-exact-calendar-months-when-data-has-gaps) in a local V2 Pivot report. If the scenario has April and June values but no May value, June has no prior-month baseline. The Meridian example above calculates weighted margin and lets the application own scenario history.

## Reproduce the planning workspace

For a smaller example that starts with plan and actual figures, [build a budget vs. actual report in JavaScript](/blog/budget-vs-actual-javascript).

The [financial reporting source](https://github.com/revolist/revogrid-docs/tree/2801e710d1f207710fcc210bb75781004c0a4524/.vitepress/theme/components/financial-reporting) contains the scenario update and Pivot configuration. Follow the [trial setup](/trial) to install RevoGrid Pro and RevoGrid Pivot, then start with the [income statement and journal model](/blog/build-financial-reporting-application-javascript).
