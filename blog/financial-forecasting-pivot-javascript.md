---
title: Build an Editable Financial Forecast and Pivot in JavaScript
description: Test a 15% advertising increase in an editable JavaScript forecast, trace the EBITDA impact, and verify weighted margins in a financial pivot.
cardTitle: What a 15% advertising increase does to EBITDA
excerpt: Try a midyear reforecast, review its impact on the P&L, and check product margins before committing to more spend.
date: 2026-12-23
dateModified: 2026-12-27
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

“Can we spend 15% more on advertising from July through December and still hit our earnings target?”

When marketing asks that in a planning meeting, finance needs to change an assumption, see what happens to earnings, and come back to the original plan if the proposal falls through. It’s worth building an editable forecast when people make that decision repeatedly and a change needs to show up in the same reports everyone reviews. If your team only publishes an approved plan once a quarter, a read-only report may cover the job.

Meridian’s synthetic books close in June 2026. You’ll keep those months fixed, test the proposal in a named scenario, and see how much earnings room it takes up. The scenario models the extra spend with revenue held constant. Any sales lift from the campaign would be a separate assumption.

## Try the increase before you commit to it

1. Open Budget & Forecast with all entities and USD reporting currency. Set **Scenario** to **Base Case**. Use **Manage scenario → Save a copy** to create a scenario named *Campaign test*. [Open Budget & Forecast](/demo/financial-reporting?report=budget-forecast)
2. Set **Compare to** to **Base Case baseline**. Before selecting a grid cell, open **Adjust**. Confirm that the popover names **Advertising** as its target, then choose the **15%** increase. It applies across the open months, July through December. If you’ve already selected a row, check the target in the popover before applying the change.
3. Read the FY26 totals above the grid. They’re shown in USD millions, with the comparison scenario below each one.

| FY26 result | Base Case | Campaign test |
| --- | ---: | ---: |
| Operating expenses | $24.06m | $24.33m |
| EBITDA | $20.18m | $19.91m |
| Net income | $16.59m | $16.32m |

The extra advertising costs **$271,218.28** at full precision. The model carries that amount through to EBITDA and net income. If the team has a $20m EBITDA target, the Base Case clears it and the campaign scenario falls short. That gives the meeting a concrete follow-up. How much additional gross profit would the campaign have to generate to close the gap?

Switch to **Profit & Loss** and compare the full-year forecast with Q2 actuals. The forecast reflects the campaign changes and Q2 EBITDA stays at **$4,806,123.43**. Go back to **Budget & Forecast** and use **Undo** to restore the previous totals or **Redo** to bring the proposal back. Switch scenarios to return to the Base Case. The demo keeps named scenarios in this browser.

## Give each forecast input a stable identity

Offer separate views for people who plan at different levels. Under **View → Legal entity accounts**, the planner enters a full amount in the entity’s local currency. In the consolidated view, Meridian allocates an editable amount according to each entity’s share of the forecast. The two views give a regional lead and a group planner a way to work with the same underlying inputs.

The app stores amounts in cents and keeps an override map per scenario. Each key identifies the entity, account, and calendar month. That keeps an edit attached to the right account when a user sorts or filters the grid. On commit, the reporting model reads the overrides for open months and recalculates the statement totals.

Protect the closed months and calculated totals at the edit boundary as well as in the UI. To see the difference it makes, use **Legal entity accounts** and try pasting two tab-separated amounts starting in **June** on an Advertising row. Scroll horizontally until July and August are fully visible before trying the open-month paste. The June range crosses the June close, so both values stay as they were. Start the same paste in July and both open months update together. One **Undo** restores both cells. Validating the whole range before committing gives the planner a clear result when one target or input is invalid.

### Check the effect of one July edit

Save the JavaScript below as `check-forecast.mjs` in the root of the docs checkout. It edits one entity’s July Advertising forecast through the same override interface as the grid, then checks the corresponding consolidated EBITDA value.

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
const advertising = model
  .planning(options)
  .find(({ accountId }) => accountId === 'advertising');
assert.ok(advertising);
const key = planningKey(advertising.id, month);
const value = Math.round(advertising.values[month] * 1.15);

function ebitda(overrides) {
  const report = model.report('profit-loss', [makeMonth(month)], {
    ...options,
    overrides,
  });
  const row = report.find(({ id }) => id === 'ebitda');
  assert.ok(row);
  return row.cells[month].actual;
}

assert.equal(ebitda({}), 159_661_336);
assert.equal(ebitda({ [key]: value }), 157_589_640);
```

Run the file from the same directory with Node 24.

```sh
node check-forecast.mjs
```

The example lowers July EBITDA from $1,596,613.36 to $1,575,896.40. Dropping the override restores the initial scenario value. The grid history stores and reapplies override maps for undo and redo.

## Make the supported formula behavior explicit

For a single entity, switch to **Legal entity accounts**, double-click a July **Advertising** cell, and enter `=ROUND(BASELINE*1.15,2)`. Press Enter. July updates and August keeps its prior amount.

`BASELINE` is the original Base Case value for that entity, account, and forecast month. `ACTUAL` refers to the June close for the same account. That distinction matters when you repeat the edit. The baseline expression always uses the same starting amount, while the **Adjust** menu applies its percentage to the current forecast and compounds if you run it again.

RevoGrid Pro evaluates the expression. Meridian saves the resulting amount in cents. If a later revision changes the underlying plan, rerun the expression to refresh that override. For formulas that recalculate when referenced cells change, see the formula integration. [RevoGrid Pro formula guide](/guide/cell/formula)

## Calculate margin after pivot aggregation

Before approving extra spend, the team might check how much gross profit its products have generated per dollar of revenue. Open **Pivot Analysis** and select **Layout → Profitability by Product**. The Revenue and Gross Profit measures here use posted actuals. Use them to understand product economics while you review the campaign’s effect on forecast EBITDA in **Budget & Forecast**. [Open Pivot Analysis](/demo/financial-reporting?report=pivot-analysis)

Check the math at the grand total. Suppose one period produced $54 of gross profit on $100 of revenue and another produced $10 on $50. The two margins are 54% and 20%. Averaging those percentages gives 37%, which assigns equal weight to periods with different revenue. The combined margin is **$64 ÷ $150 = 42.7%**.

Meridian configures Revenue and Gross Profit as sums. The Gross Margin formula divides the two aggregated measures at each intersection, subtotal, and grand total. If someone removes either measure, the app removes Gross Margin from the active layout too. To check the result, choose **Export pivot XLSX** and divide the grand-total gross profit by grand-total revenue in Excel. The result should match the exported gross margin at the displayed precision. [RevoGrid Pivot configuration guide](/pivot/)

For a separate month-over-month view, use month-start dates and an exact calendar comparison in a local V2 Pivot report. If the dataset contains April and June with no May row, June has no prior-month baseline. [Exact calendar comparison example](/blog/javascript-pivot-calculations#Compare-exact-calendar-months-when-data-has-gaps)

## Reproduce the planning workspace

Start with one expense account and two open months. Let a colleague enter a new amount, verify it in the P&L, and undo it. Have them try the same change across the close boundary. Once that path works, named scenarios and bulk adjustments give the team a way to repeat it during each planning cycle.

RevoGrid supplies the editable grid and range interactions. The demo uses RevoGrid Pro for formula evaluation and RevoGrid Pivot for analysis. Meridian’s application code owns period locks, scenario storage, allocation, and statement calculations. For a shared planning app, put scenario versions and edit permissions on the server so reviewers can reopen the same proposal from another browser. [Trial setup](/trial) · [Planning and Pivot source](https://github.com/revolist/revogrid-docs/tree/2801e710d1f207710fcc210bb75781004c0a4524/.vitepress/theme/components/financial-reporting) · [Income statement and journal model](/blog/build-financial-reporting-application-javascript)

For a smaller example that starts with plan and actual figures, [build a budget vs. actual report in JavaScript](/blog/budget-vs-actual-javascript).
