---
title: "JavaScript Pivot Calculations with Correct Grand Totals"
description: "Calculate weighted averages, percentage shares, period changes and running totals with RevoGrid Pivot. Verify every result against a small sales fixture."
excerpt: "A weighted grand total must come from the original numerator and denominator, not an average of visible averages."
cardTitle: "Weighted averages and running totals"
date: 2026-12-06
author: RevoGrid Team
category: Pivot
publicationOrder: 6
tags:
  - Pivot Table
  - Calculations
  - Analytics
  - JavaScript
image: /img/react-pivot-table-large-datasets.webp
imageAlt: "RevoGrid Pivot analytics interface with grouped measures and totals."
outline: deep
head:
  - - link
    - rel: canonical
      href: https://rv-grid.com/blog/javascript-pivot-calculations
---

# JavaScript Pivot Calculations: Weighted Averages, Percentages, and Running Totals

**RevoGrid Pivot supports formula measures, percentage calculations and ordered running totals.** The difficult part is choosing the correct inputs and denominator at every analytical level. A grand-total price should describe all units sold, even when regions contain different numbers of orders.

This tutorial executes a four-order sales report through the real Pivot controller and checks the numerical results. The example prepares two weighted-average input columns in application code, then lets Pivot aggregate them and divide the results at each coordinate. It also demonstrates revenue shares, quarter-over-quarter percentage change and cumulative revenue.

[Pivot product](/pivot/javascript-pivot-table) · [Calculated values and live example](https://pro.rv-grid.com/guides/pivot/concepts/calculations/) · [Percentage examples](https://pro.rv-grid.com/guides/pivot/concepts/percentages/) · [Runnable source](https://github.com/revolist/revogrid-docs/tree/main/examples/pivot-workflows)

## Run the numerical example

From `examples/pivot-workflows` in the documentation repository:

```bash
npm ci
npm run calculations
```

The package pins the official Pivot trial to **4.5.2** and Core to **4.32.5**. The assertions were executed with **Node 24.22.3**. The program imports `@revolist/pivot/headless`, so it needs no browser or database. It prints results and throws if an expected value changes. The same calculation concepts apply when Pivot renders a grid.

The runnable report uses **portable report version 1** with validated physical inputs. That is a report schema version, not the npm package version. It keeps application preparation separate from Pivot's built-in aggregate and calculation stages.

## Start with a fixture small enough to calculate by hand

| Region | Quarter | Unit price | Quantity | Revenue |
| --- | --- | ---: | ---: | ---: |
| North | 2026-Q1 | 10 | 1 | 10 |
| South | 2026-Q1 | 20 | 3 | 60 |
| South | 2026-Q1 | 20 | 6 | 120 |
| South | 2026-Q2 | 30 | 2 | 60 |

North contains one order; South contains three. The report's expected results are:

| Region | Revenue | Share of revenue | Eligible quantity | Weighted unit price |
| --- | ---: | ---: | ---: | ---: |
| North | 10 | 4% | 1 | 10 |
| South | 240 | 96% | 11 | 21.8181818… |
| **Grand total** | **250** | **100%** | **12** | **20.8333333…** |

The grand-total weighted price is `250 / 12`. Averaging the regional prices gives `(10 + 240 / 11) / 2`, or approximately **15.9091**. Averaging the four order prices gives **20**. Both answer different questions from “what was the average selling price per unit?”

## Prepare paired numerator and denominator inputs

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

## Divide aggregates at the current Pivot coordinate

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

The formula references **measure IDs**, not source properties or generated column names. At North, it divides 10 by 1. At South, it divides 240 by 11. At the grand total, it divides 250 by 12. It never averages the already calculated regional prices.

The helper measures remain part of the analytical report. The example's custom printed table chooses which outputs to display; it does not delete formula dependencies from the report. When building a custom presentation, retain the supporting measures and choose the visible output deliberately.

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

The denominator should follow the intended source scope. Filtering source facts changes that scope. Merely hiding a total row or showing a subset of the analytical result is not a reason to sum visible rows and invent a new denominator. Verify the [percentage behavior](https://pro.rv-grid.com/guides/pivot/concepts/percentages/) that matches your report layout.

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

## The weighted-average helper and current limits

The [aggregation documentation](https://pro.rv-grid.com/guides/pivot/concepts/aggregations/) also exposes `createPivotWeightedAverage({ id, valueFieldId, weightFieldId })`. It constructs paired derived fields and formula dependencies for a **V2 local report**. It is not a SQL expression generator, and a server adapter must implement its own equivalent calculation contract.

The runnable recipe here intentionally uses application-prepared physical columns and V1 formulas. During verification, the public trial packages 4.5.1 and 4.5.2 failed the minimal V2 controller execution with `Cannot read properties of undefined (reading '2')`. The V1 calculation and export workflows passed. Therefore this tutorial does not label the V2 helper path as tested on those trial releases or assume a licensed build behaves identically.

Other boundaries also matter:

- JavaScript floating-point output is approximate. Formatting to two decimals does not make the arithmetic decimal-exact. The checks use a tolerance for ratios.
- The example validates its input numbers before Pivot sees them. It does not establish a general policy for coercing arbitrary text, missing fields or mixed currencies.
- A formula over aggregate sums and a derived expression evaluated for each source record solve different problems. Decide which stage owns each calculation.
- A remote engine needs explicit calculation support. Moving this report to a server is not accomplished by changing a mode flag alone.

Use [the SQL Pivot tutorial](/blog/server-side-javascript-pivot-sql) when the database should own aggregation. Use [headless Pivot in Node.js](/blog/headless-pivot-nodejs) when the application needs report files or a custom interface without a grid element.
