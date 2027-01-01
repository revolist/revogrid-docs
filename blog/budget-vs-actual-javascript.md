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
import calculation from './budget-vs-actual-javascript/variance.mjs?raw'
import view from './budget-vs-actual-javascript/view.mjs?raw'
import styles from './budget-vs-actual-javascript/budget.css?raw'
import ledger from './budget-vs-actual-javascript/ledger.mjs?raw'
const fileUrl = text => 'data:text/plain;charset=utf-8,' + encodeURIComponent(text)
</script>

# How to build a budget vs. actual report in JavaScript

A print shop sold $3,000 more than planned in February. It also spent $3,000 more on materials. Both differences look positive if you subtract budget from actual, yet together they added nothing to profit.

To build a budget vs. actual report in JavaScript, match each account’s actual amount to its budget for the same period. Subtract budget from actual for revenue and reverse the subtraction for expenses. That gives you a column you can add up to explain the entire profit variance.

[Try the report](#compare-periods) · [Download the JavaScript and CSS](#source) · [Check the numbers](#check)

## Compare February with year to date {#compare-periods}

Start with **February**. Delivery came in $1,000 under budget. A separate $1,600 charge for rush jobs wiped out that saving and left the shop **$600 below plan**.

<ClientOnly>
  <BudgetDemo />
</ClientOnly>

Choose **Year to date (Jan–Feb)**. Profit is now $2,200 above budget. Switch to **January** to see where the cushion came from. The shop earned $2,800 more than planned that month.

### How much would the shop need to save?

Return to **February**, enter `1000` in **February rush fees ($)** and press **Apply**. Saving $600 brings February back to plan. Choose **Year to date** and profit is now $2,800 above plan. The January figures stay the same.

**Reset** restores the original $1,600 charge for every view. The form accepts whole dollars from 0 to 999,999. A blank, a negative number or a fraction leaves the previous report on screen. On a narrow screen, scroll the grid horizontally to compare impact percentages with the pinned account names.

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

## Calculate the report in plain JavaScript {#source}

Use Node.js 24 and npm to create a [vanilla Vite project](https://vite.dev/guide/) and install RevoGrid Core. The grid displays the results. The calculations also run in Node without the grid.

```sh
npm create --yes vite@9.4.2 shop-budget -- --template vanilla --no-interactive --no-install
cd shop-budget
npm install @revolist/revogrid@4.35.0
```

Download these three files into `src/` or copy them from the code blocks below. The demo uses these same files.

- <a :href="fileUrl(calculation)" download="variance.mjs">variance.mjs</a> contains the sample accounts and calculations.
- <a :href="fileUrl(view)" download="view.mjs">view.mjs</a> connects the period selector and fee form to RevoGrid.
- <a :href="fileUrl(styles)" download="budget.css">budget.css</a> styles the report and mobile controls.

Start with `src/variance.mjs`. Each account has one pair of amounts per closed month. The first number is the approved budget and the second is the actual amount. A missing pair stops the calculation, while an explicit zero budget lets the report show unplanned spending.

<<< @/blog/budget-vs-actual-javascript/variance.mjs

The function calculates planned and actual profit separately. That gives you a useful cross-check. February’s planned profit was $25,000 and actual profit was $24,400. Their difference must equal the sum of the four account impacts. Leave the profit row out of that sum.

<figure class="shop-example">
  <img src="/blog/shop-budget/feb.webp" width="1212" height="1024" loading="lazy" decoding="async" alt="February grid showing $25,000 planned profit, $24,400 actual profit and a negative 2.4% impact." />
  <figcaption>February in the standalone RevoGrid app. The dash on Rush fees means there was no budget to divide by. The $1,600 still reduces profit.</figcaption>
</figure>

### Calculate year-to-date variance from totals

January’s profit beat its $33,000 budget by $2,800, or about 8.5%. February missed its $25,000 budget by 2.4%. Averaging those percentages gives both months equal weight even though their budgets differ.

Instead, divide the combined $2,200 gain by the combined $58,000 budget. The result rounds to **+3.8%**. The same rule works for every account. This example suppresses the profit percentage when planned profit is zero or negative, while keeping the dollar comparison.

| Period | Planned profit | Actual profit | Impact | Impact % |
| --- | ---: | ---: | ---: | ---: |
| January | $33,000 | $35,800 | +$2,800 | +8.5% |
| February | $25,000 | $24,400 | −$600 | −2.4% |
| Year to date | $58,000 | $60,200 | +$2,200 | +3.8% |

For a different fiscal year, change the month list for `ytd` to include each closed month from the fiscal start through the selected cutoff. Sum flows such as sales and delivery expense. A month-end bank balance is a snapshot, so adding balances across months would count the same cash repeatedly.

## Connect the period selector to RevoGrid

Save this as `src/view.mjs`. The selector calls the same calculation for each period. Only the display rows contain formatted strings, so you can still use the original numbers for arithmetic or export.

::: code-group

<<< @/blog/budget-vs-actual-javascript/view.mjs[view.mjs]

<<< @/blog/budget-vs-actual-javascript/budget.css[budget.css]

:::

Replace `src/main.js` with the following code and run `npm run dev`. Keep the starter’s `#app` element in `index.html`.

```js
import { mountReport } from './view.mjs';

await mountReport(document.querySelector('#app'));
```

The [RevoGrid web component](/guide/installation) stays read-only. Changing the period replaces its rows and the summary above it. The original budget stays intact.

<figure class="shop-example">
  <img src="/blog/shop-budget/ytd.webp" width="1212" height="1024" loading="lazy" decoding="async" alt="January through February report showing $60,200 actual profit and $2,200 favorable variance." />
  <figcaption>After Reset, select Year to date. The $5,000 sales gain offsets $2,000 in extra materials and $1,600 in rush fees. Delivery adds another $800 in savings.</figcaption>
</figure>

## Check the totals before connecting your data {#check}

Save these checks as `check.mjs` beside `package.json` and run `node check.mjs`. They catch a reversed expense sign, a zero budget treated as a 0% variance and a year-to-date percentage calculated from monthly rates.

```js
import assert from 'node:assert/strict';
import { accounts, report } from './src/variance.mjs';
const feb = report('feb');
assert.equal(feb.rows.find(r => r.line === 'Materials').impact, -3000);
assert.equal(feb.rows.find(r => r.line === 'Rush fees').rate, null);
assert.equal(feb.rows.reduce((sum, r) => sum + r.impact, 0), feb.profit.impact);
assert.equal(report('ytd').profit.rate, 2200 / 58000);
const trial = structuredClone(accounts);
trial.find(row => row.line === 'Rush fees').feb[1] = 1000;
assert.equal(report('feb', trial).profit.impact, 0);
assert.equal(report('feb').profit.impact, -600);
assert.throws(() => report('feb', [{ ...accounts[0], feb: null }]));
console.log('Budget checks passed');
```

### Connect ledger data without duplicating budgets

The fee form looks up the sample line named `Rush fees`. If you change the chart of accounts, bind that control to a stable account ID or remove the scenario form and its handlers. For currencies with cents, supply integer minor units to the calculation and divide by 100 for display. Update both the formatter and the fee input conversion.

When you replace the sample, aggregate invoices by account and fiscal period **before** joining them to a monthly budget. If three materials invoices each pick up the same $20,000 budget during a join, the report will compare $23,000 of spending with a fictitious $60,000 plan.

A report can reconcile perfectly and still miss an account. If you start from the budget alone, the $1,600 rush fee disappears and February looks **$1,000 above plan**. Start from the union of budget and posting IDs. Flag accounts present only in actuals, and keep their dollar impact.

Download <a :href="fileUrl(ledger)" download="ledger.mjs">ledger.mjs</a> into `src/` for this optional example. It assumes a complete approved plan and a confirmed ledger close. A budgeted account with no postings then has zero actuals. An unknown account needs mapping before the report can assign its sign.

Give each posting line its own ID so duplicate records stop the report. At this input boundary, normal revenue and charges have positive amounts and reversals have negative amounts. Sum each account exactly before checking its balance. The calculation in `variance.mjs` accepts nonnegative net actuals within the safe integer range. If your accounting data can include a net credit on an expense line, define how your report represents negative net amounts before using this example.

<<< @/blog/budget-vs-actual-javascript/ledger.mjs

Save this as `ledger-check.mjs` next to `package.json` and run `node ledger-check.mjs`. Three materials charges and a $500 supplier credit net to $23,000 against a single $20,000 budget. Account 525 has no plan entry.

```js
import { february } from './src/ledger.mjs';

const plan = new Map([[400, 50000], [510, 20000], [520, 5000]]);
const postings = [
  { id: '1', account: 400, amount: 53000 },
  { id: '2', account: 510, amount: 8000 },
  { id: '3', account: 510, amount: 8500 },
  { id: '4', account: 510, amount: 7000 },
  { id: '5', account: 510, amount: -500 },
  { id: '6', account: 520, amount: 4000 },
  { id: '7', account: 525, amount: 1600 },
];
const result = february(plan, postings, true);
console.log(result.unplanned, result.profit.impact); // [525] -600
```

Use stable account IDs and keep the budget version, entity and currency consistent across months. Check for missing accounts against the approved plan and flag unexpected actuals for review. [Microsoft’s Business Central budget comparison](https://learn.microsoft.com/en-us/dynamics365/business-central/finance-powerbi-budget-comparison) illustrates how budget and fiscal period filters fit into a larger report.

The next question for the print shop is whether rush fees will recur. To test that assumption without rewriting February, [build an editable forecast for future months](/blog/financial-forecasting-pivot-javascript).

<style scoped>
.shop-example { margin: 20px 0; }
.shop-example img { width: 100%; height: auto; border: 1px solid var(--vp-c-divider); border-radius: 8px; }
.shop-example figcaption { margin-top: 8px; color: var(--vp-c-text-2); font-size: .875rem; line-height: 1.5; }
</style>
