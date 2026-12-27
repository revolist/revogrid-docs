---
title: How to Build a Budget vs. Actual Report in JavaScript
cardTitle: Budget vs. actual in JavaScript
description: Build a JavaScript budget vs. actual report with RevoGrid Core. Calculate favorable and unfavorable variances, handle zero budgets and compare monthly and YTD profit.
excerpt: Sales beat the plan by $3,000. Why did profit miss by $600? Trace the difference by account and switch from February to year to date.
date: 2026-12-27
author: RevoGrid Team
category: Data Grid
demoUrl: "#compare-periods"
image: /blog/budget-vs-actual-javascript.png
imageAlt: "Budget versus actual profit for February and the year to date"
tags:
  - JavaScript
  - Financial Reporting
  - Budgeting
  - Variance Analysis
---

<script setup>
import BudgetDemo from './budget-vs-actual-javascript/BudgetDemo.vue'
</script>

# How to build a budget vs. actual report in JavaScript

A print shop sold $3,000 more than planned in February. It also spent $3,000 more on materials. Both differences look positive if you subtract budget from actual, yet together they added nothing to profit.

To build a budget vs. actual report in JavaScript, match each account’s actual amount to its budget for the same period. Subtract budget from actual for revenue and reverse the subtraction for expenses. That gives you a column you can add up to explain the entire profit variance.

## Compare February with year to date {#compare-periods}

Start with **February**. Delivery came in $1,000 under budget. A separate $1,600 charge for rush jobs wiped out that saving and left the shop **$600 below plan**.

<ClientOnly>
  <BudgetDemo />
</ClientOnly>

Choose **Year to date (Jan–Feb)**. Profit is now $2,200 above budget. Switch to **January** to see where the cushion came from. The shop earned $2,800 more than planned that month.

The example uses fictional figures in whole US dollars. Profit here means sales less the three costs shown. The shop records rush fees separately from standard delivery, so each charge appears once.

## Decide what a positive variance means

A buyer may want to see how much spending increased. The owner wants to know how much that increase cost the business. Both views use the same inputs. Label the column **Impact** when positive values mean favorable to profit and negative values mean unfavorable.

| February account | Actual − budget | Impact on profit | Impact % |
| --- | ---: | ---: | ---: |
| Sales | +$3,000 | +$3,000 | +6% |
| Materials | +$3,000 | −$3,000 | −15% |
| Delivery | −$1,000 | +$1,000 | +20% |
| Rush fees | +$1,600 | −$1,600 | — |

This follows the expense convention in [Oracle’s variance reporting guide](https://docs.oracle.com/en/cloud/saas/financial-consolidation-cloud/agfcc/account_types_and_variance_reporting.html). Enter both revenue and expenses as positive amounts or zero. If your ledger already records expenses as negative amounts, convert them to the expected convention first. Reversing the sign twice would make an overrun look favorable.

**Impact %** divides the signed impact by that line’s budget. Materials cost $23,000 against a $20,000 plan, so the impact is −$3,000 / $20,000, or −15%. The rush fee has a real dollar impact and a zero denominator. Keep the dollars and show a dash for the percentage.

## Calculate the report in plain JavaScript

Use Node.js 24 and npm to create a [vanilla Vite project](https://vite.dev/guide/) and install RevoGrid Core. If Vite offers to install dependencies and start the dev server, decline so you can finish the setup first.

```sh
npm create vite@latest shop-budget -- --template vanilla
cd shop-budget
npm install @revolist/revogrid@4.35.0
```

Save the calculation below as `src/variance.mjs`. Each account has one pair of amounts per closed month. The first number is the approved budget and the second is the actual amount. A missing pair stops the calculation, while an explicit zero budget lets the report show unplanned spending.

<<< @/blog/budget-vs-actual-javascript/variance.mjs

The function calculates planned and actual profit separately. That gives you a useful cross-check. February’s planned profit was $25,000 and actual profit was $24,400. Their difference must equal the sum of the four account impacts. Leave the profit row out of that sum.

### Calculate year-to-date variance from totals

January’s profit beat its $33,000 budget by $2,800, or about 8.5%. February missed its $25,000 budget by 2.4%. Averaging those percentages gives both months equal weight even though their budgets differ.

Instead, divide the combined $2,200 gain by the combined $58,000 budget. The result rounds to **+3.8%**. The same rule works for every account. This example suppresses the profit percentage when planned profit is zero or negative, while keeping the dollar comparison.

## Connect the period selector to RevoGrid

Save this as `src/view.mjs`. The selector calls the same calculation for each period. Only the display rows contain formatted strings, so you can still use the original numbers for arithmetic or export.

<<< @/blog/budget-vs-actual-javascript/view.mjs

Replace `src/main.js` with the following code and run `npm run dev`. Keep the starter’s `#app` element in `index.html`.

```js
import { mountReport } from './view.mjs';

await mountReport(document.querySelector('#app'));
```

The [RevoGrid web component](/guide/installation) stays read-only. Changing the period replaces its rows and the summary above it. The original budget stays intact.

## Check the totals before connecting your data

In a second terminal, run `node` from the project directory and paste these checks. They catch a reversed expense sign, a zero budget treated as a 0% variance and a year-to-date percentage calculated from monthly rates.

```js
const assert = (await import('node:assert/strict')).default;
const { report } = await import('./src/variance.mjs');
const feb = report('feb');
assert.equal(feb.rows.find(r => r.line === 'Materials').impact, -3000);
assert.equal(feb.rows.find(r => r.line === 'Rush fees').rate, null);
assert.equal(feb.rows.reduce((sum, r) => sum + r.impact, 0), feb.profit.impact);
assert.equal(report('ytd').profit.rate, 2200 / 58000);
```

When you replace the sample, aggregate invoices by account and fiscal period **before** joining them to a monthly budget. If three materials invoices each pick up the same $20,000 budget during a join, the report will compare $23,000 of spending with a fictitious $60,000 plan.

Use stable account IDs and keep the budget version, entity and currency consistent across months. Check for missing accounts against the approved plan and flag unexpected actuals for review. [Microsoft’s Business Central budget comparison](https://learn.microsoft.com/en-us/dynamics365/business-central/finance-powerbi-budget-comparison) illustrates how budget and fiscal period filters fit into a larger report.

The next question for the print shop is whether rush fees will recur. To test that assumption without rewriting February, [build an editable forecast for future months](/blog/financial-forecasting-pivot-javascript).
