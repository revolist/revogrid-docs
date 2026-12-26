---
title: "JavaScript Pivot Calculations: Weighted Averages and Running Totals"
description: "Change an order in a live JavaScript Pivot table to see how weighted averages, revenue share, running totals and quarter-over-quarter growth are calculated."
excerpt: "Four orders have an average price of $20 per order line and $20.83 per unit. Change the quantity and see how the regional and quarterly reports respond."
cardTitle: "Weighted averages and running totals"
date: 2026-12-01
author: RevoGrid Team
category: Pivot
dateModified: 2026-12-26
publicationOrder: 6
tags:
  - Pivot Table
  - Calculations
  - Analytics
  - JavaScript
image: /blog/tutorial-covers/javascript-pivot-calculations.webp
imageAlt: "The regional sales report shows $250 in revenue and a weighted price of $20.83 per unit."
outline: deep
head:
  - - link
    - rel: canonical
      href: https://rv-grid.com/blog/javascript-pivot-calculations
---

<script setup>
import CalculationReport from './javascript-pivot-calculations/CalculationReport.vue'
</script>

# Weighted averages and running totals in a JavaScript pivot table

Four orders have unit prices of $10, $20, $20 and $30. Average the four prices and you get $20. The four orders brought in $250 for 12 units, though, so the average selling price was **$20.83 per unit**. The larger orders account for the difference.

## Change an order and compare the results

The report starts with two units on the $30 order. Change it to six. South earns another $120, bringing total revenue to $370 across 16 units. The overall price per unit rises to **$23.13**. Switch to **By quarter** to see how those same four extra units narrow the second quarter’s revenue decline.

<CalculationReport />

::: info Note
The report runs RevoGrid Pivot in your browser. The tables and arithmetic below use the original two-unit order. Choose **2 units** to follow along.
:::

## How order quantity changes the average selling price

| Region | Quarter | Unit price | Quantity | Revenue |
| --- | --- | ---: | ---: | ---: |
| North | 2026-Q1 | 10 | 1 | 10 |
| South | 2026-Q1 | 20 | 3 | 60 |
| South | 2026-Q1 | 20 | 6 | 120 |
| South | 2026-Q2 | 30 | 2 | 60 |

North sold one unit. South sold eleven. Grouping by region gives each unit the same weight in the final row.

| Region | Revenue | Share of revenue | Eligible quantity | Weighted unit price |
| --- | ---: | ---: | ---: | ---: |
| North | 10 | 4% | 1 | 10 |
| South | 240 | 96% | 11 | 21.8181818… |
| **Grand total** | **250** | **100%** | **12** | **20.8333333…** |

The grand-total weighted price is `250 / 12`. Averaging the regional prices gives `(10 + 240 / 11) / 2`, or approximately **15.9091**. Averaging the four order prices gives **20**. Both answer different questions from “what was the average selling price per unit?”

## Handle missing prices and quantities

For each fact, the application creates:

- `weightedAmount = price × quantity`.
- `eligibleQuantity = quantity`, only when both inputs are present.

```js
function weightedInputs(row) {
  const paired = row.price !== null && row.quantity !== null;
  return {
    ...row,
    weightedAmount: paired ? row.price * row.quantity : null,
    eligibleQuantity: paired ? row.quantity : null,
  };
}
```

The complete `prepare` function first rejects nonfinite numbers and numeric strings, and rejects negative quantities for this business example. These are **application input rules**. A field label or a currency formatter does not perform that validation.

Pairing matters. If an order has a missing price and quantity 100, including those 100 units only in the denominator would depress the report's price. The executable example adds that record and verifies that the weighted grand total remains `250 / 12`.

If returns use negative quantities in your application, define their financial meaning before changing the validation. A zero denominator has no weighted average; display the resulting missing value rather than inventing a price of zero.

## Calculate weighted price for each region and the grand total

Register the materialized columns as physical fields and give every measure a stable ID:

```js
const measures = [
  {
    id: 'weighted-amount',
    fieldId: 'weightedAmount',
    aggregator: 'sum',
    label: 'Weighted amount',
  },
  {
    id: 'eligible-quantity',
    fieldId: 'eligibleQuantity',
    aggregator: 'sum',
    label: 'Eligible quantity',
  },
  {
    id: 'weighted-price',
    fieldId: 'weightedAmount',
    aggregator: 'sum',
    label: 'Weighted price',
    calculation: {
      type: 'formula',
      expression: {
        type: 'binary',
        operator: '/',
        left: { type: 'measure', id: 'weighted-amount' },
        right: { type: 'measure', id: 'eligible-quantity' },
      },
    },
  },
];
```

The formula references **measure IDs**, not source properties or generated column names. At North, it divides 10 by 1. At South, it divides 240 by 11. At the grand total, it divides 250 by 12. Each of those three prices comes from the orders included in that row.

Keep both helper measures in the report even if the screen only shows the final price. Pivot needs their IDs to evaluate the division.

Formula references read underlying aggregate values by default. If a formula should consume another measure's calculated percentage instead, use `referenceValues: 'calculated'` and test that interpretation. The [analytical semantics guide](https://pro.rv-grid.com/guides/pivot/concepts/analytical-semantics/) explains these two stages and the treatment of missing comparisons.

## Add a percentage of the grand total

Revenue share requires no application division:

```js
{
  id: 'share',
  fieldId: 'revenue',
  aggregator: 'sum',
  label: 'Share',
  calculation: { type: 'percentOfGrandTotal' },
}
```

The numeric results are **0.04** and **0.96**. A percentage formatter displays them as 4% and 96%; it does not change the stored numbers. Multiplying by 100 and then applying a percentage formatter would display the wrong values.

Which sales count toward the denominator? Filter the source to South before running the report and South contributes 100% of the remaining revenue. Hide the grand-total row in the original report and South still contributes 96% of the same $250. [Percentage calculations in Pivot](https://pro.rv-grid.com/guides/pivot/concepts/percentages/)

## Calculate running revenue and change from the previous quarter

For the second report, put `quarter` on rows and keep the original revenue measure. Add two calculated measures:

```js
{
  id: 'running',
  fieldId: 'revenue',
  aggregator: 'sum',
  label: 'Revenue to date',
  calculation: {
    type: 'runningTotal', axis: 'rows', fieldId: 'quarter',
  },
},
{
  id: 'growth',
  fieldId: 'revenue',
  aggregator: 'sum',
  label: 'Change',
  calculation: {
    type: 'percentDifferenceFrom',
    axis: 'rows',
    fieldId: 'quarter',
    base: 'previous',
  },
}
```

These are portable-report measures, so their calculation uses `fieldId`. A native `PivotConfig` uses `field` for the same axis field; keep the two configuration formats distinct.

| Quarter | Revenue | Running revenue | Change from previous quarter |
| --- | ---: | ---: | ---: |
| 2026-Q1 | 190 | 190 | No previous quarter |
| 2026-Q2 | 60 | 250 | −68.4210526…% |

The second percentage is `(60 - 190) / 190`. Q1's comparison is `null`, not a decline of 100%. The example disables the grand-total row for this period-comparison view because a “change from previous grand total” does not answer the question shown by the table.

Sequence calculations require an intentional analytical order. The fixture supplies Q1 before Q2 with unambiguous period keys and asserts the resulting sequence. Localized display labels such as “January” and “February,” or a user's presentation sort, are not a substitute for defining the business calendar. Supply and verify the desired ordering when adapting the report to months, fiscal periods or multiple years.

## Compare exact calendar months when data has gaps

In Pivot 4.13.4, a local V2 report can match the exact prior calendar period. Put a month-start field with ISO civil dates such as `2026-06-01` on the row axis. On a revenue measure in a portable V2 report, use this calculation:

```js
const monthOverMonth = {
  type: 'differenceFrom',
  axis: 'rows',
  fieldId: 'monthStart',
  base: { kind: 'previousCalendarPeriod', unit: 'month' },
};
```

With April revenue of 50 and June revenue of 80, June's result is `null` if May is missing. In the same ordered report, `base: 'previous'` compares June with April and yields 30. Add May with an explicit zero and the exact calendar comparison yields 80. Decide whether an absent period means missing data or whether your data preparation should supply a zero.

Use `field` instead of `fieldId` in a native `PivotConfig`. When passing a portable V2 report to the headless controller, set `reportVersion: 2`. For database-owned analytics, verify that your engine supports the calculation. The SQLite reference rejects exact calendar comparisons in server analytical requests. See [the V2 report guide](https://pro.rv-grid.com/guides/pivot/concepts/report-specifications/) and [calculation configuration](https://pro.rv-grid.com/guides/pivot/concepts/calculations/).

## Run the calculations in Node.js

The [runnable example](https://github.com/revolist/revogrid-docs/tree/main/examples/pivot-workflows) uses the same V1 reports as the interactive table. With Node 24.13 or later, run these commands from the documentation repository:

```bash
cd examples/pivot-workflows
npm ci
npm run calculations
```

The script checks each regional share, the weighted grand total, both quarterly comparisons and the order with a missing price. It compares unrounded ratios within a small tolerance. Keep display rounding at the end of the calculation. For accounting reports, choose a currency and decimal precision before combining orders.

For a new V2 local report, the [weighted-average helper](https://pro.rv-grid.com/guides/pivot/concepts/aggregations/) can build the paired fields and formula dependencies for you. If the database supplies your totals, divide the sum of eligible amounts by the sum of eligible quantities in the query, including at the grand total.

Use [the SQL Pivot tutorial](/blog/server-side-javascript-pivot-sql) when the database should own aggregation. Use [headless Pivot in Node.js](/blog/headless-pivot-nodejs) when the application needs report files or a custom interface without a grid element.
