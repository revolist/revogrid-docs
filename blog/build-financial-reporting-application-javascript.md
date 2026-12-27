---
title: How to Build a Financial Reporting Application in JavaScript
description: Build a hierarchical income statement from double-entry journals, reconcile cash and balances, and drill into a filtered budget variance using RevoGrid.
date: 2026-12-23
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

A useful financial report has to answer two questions. What changed, and which records explain the change? In the [RevoGrid financial reporting example](/financial-reporting), the income statement, balance sheet, cash flow and journal view read from one deterministic model. Open Meridian Group’s [Profit & Loss](/demo/financial-reporting), expand **Operating Expenses**, then expand **Sales & Marketing** to compare Q2 Advertising actuals with budget.

## Start with balanced journals

A journal stores one amount in the entity's local minor units, one debit account and one credit account. The model translates the amount once and posts opposite-signed legs. The same converted value reaches both sides, so per-journal rounding cannot cause a debit-credit mismatch. Financial statement rows then apply presentation signs.

The synthetic data covers 2024–2026. Books are closed through June 2026 and later periods use forecast amounts. The model uses fixed rates of 1.085 USD per EUR and 1.265 USD per GBP. To convert between two currencies, it multiplies the local amount by the source USD rate, divides by the target USD rate, then rounds once to a target minor unit. The app allows local currency for one entity. With fixed rates, the sample has zero exchange-rate movement and does not model elimination journals or statutory translation adjustments.

## Aggregate the right kind of period

Revenue and expenses accumulate over the selected months. A balance-sheet amount represents the cumulative balance as of the period end. Quarterly inventory is the March closing balance, for example. Cash flow uses opening cash and signed activity, then compares closing cash with the balance sheet. Subtotal relationships live in the statement definitions so the same logic runs for actuals, budgets and forecast values.

The application keeps period logic independent of row expansion. Account IDs and parent IDs live in the report model. The grid configuration pins the Account column and creates a group of measures for each visible period. Expanding an account changes the displayed row projection. It does not change statement arithmetic. [Column pinning](/guide/column/pin)

## Reconcile a variance to underlying transactions

The following example runs from the docs checkout with Node 24. It uses the same model the application imports. The Q2 Advertising amount is in cents, including all scoped entities in USD.

```js
import assert from 'node:assert/strict';
import {
  createFinancialModel,
  makePeriods,
} from './.vitepress/theme/components/financial-reporting/finance/index.ts';

const model = createFinancialModel();
const period = makePeriods('quarterly', 2026).find(({ id }) => id === 'q2');
const options = { currency: 'USD', comparison: 'budget' };

const report = model.report('profit-loss', [period], options);
const advertising = report.find(({ id }) => id === 'advertising').cells[period.id];
const detail = model.drill('advertising', period, options);

assert.equal(
  detail.rows.reduce((sum, row) => sum + row.reportingAmount, 0),
  advertising.actual,
);
assert.equal(advertising.actual, 96_610_015);
assert.equal(advertising.variance, 8_149_955);
assert.equal(advertising.favorable, false);
```

Actual Advertising is $966,100.15, $81,499.55 above plan. The difference is numerically positive and financially unfavorable. The report uses account polarity to decide favorability. It suppresses relative variance when the baseline is zero, missing, or the values have changed sign. For margin rows, users see the difference in percentage points and can inspect the profit and revenue used to calculate the ratio.

## Reproduce the integration

- [Build a profit and loss statement in React](/blog/react-profit-and-loss-statement) to check how account classification affects gross margin.
- [Read the capability audit](/guide/financial-reporting-capabilities) for the application’s RevoGrid APIs and integration boundaries.
- [Open the Vue wrapper starter](/guide/demos/vue/vue3-datagrid), [React starter](/guide/demos/react/react-datagrid), or [Angular starter](/guide/demos/angular/angular-datagrid) to render the same typed columns and source in your preferred framework.
- [Edit forecasts and build financial pivots](/blog/financial-forecasting-pivot-javascript) for the planning model and aggregate margins.
- [Build a ledger and export a reporting workbook](/blog/financial-ledger-excel-export-javascript) for the data provider and export path.
