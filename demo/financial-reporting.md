---
title: JavaScript Financial Reporting Data Grid
description: Explore a hierarchical income statement, budget variances, journal drill-down, forecasting, pivot analysis and Excel export in a working RevoGrid financial reporting application.
sidebar: false
prev: false
next: false
outline: [2, 3]
head:
  - - meta
    - property: og:image
      content: https://rv-grid.com/img/financial-reporting/profit-loss.webp
demoNavigation: false
---

# Build enterprise financial reporting applications with RevoGrid

Meridian Group’s finance team reviews sales, spending and profit across several legal entities. In this application, you can start with the consolidated income statement, investigate an account variance, and inspect the postings behind the result. The demo uses a fictional company and requires no registration.

<div class="financial-reporting-actions">
  <a class="financial-reporting-primary" href="/demo/financial-reporting-app">Open financial reporting</a>
  <a href="/trial">Start free trial</a>
  <a href="https://github.com/revolist/revogrid-docs/tree/main/.vitepress/theme/components/financial-reporting">View source</a>
</div>

<figure class="financial-reporting-preview">
  <img src="/img/financial-reporting/profit-loss.webp" width="1440" height="900" alt="Meridian income statement showing pinned accounts, quarterly Actual and Budget columns, favorable and unfavorable variances, and a full-year forecast." decoding="async" />
  <figcaption>Meridian Group’s consolidated Profit &amp; Loss report.</figcaption>
</figure>

## Explore Meridian Group’s reports

| Report                                                                    | What to investigate                                                                                        |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| [Profit & Loss](/demo/financial-reporting-app?report=profit-loss)         | Expand expense accounts and compare actuals with budget. Inspect an account amount or a calculated margin. |
| [Balance Sheet](/demo/financial-reporting-app?report=balance-sheet)       | Compare period-end balances and inspect the relationship between assets, liabilities and equity.           |
| [Cash Flow](/demo/financial-reporting-app?report=cash-flow)               | Trace changes in cash across operating, investing and financing activities.                                |
| [Budget & Forecast](/demo/financial-reporting-app?report=budget-forecast) | Compare planning scenarios and see how a change flows through the forecast.                                |
| [Pivot Analysis](/demo/financial-reporting-app?report=pivot-analysis)     | Change the dimensions and measures used to summarize financial results.                                    |
| [General Ledger](/demo/financial-reporting-app?report=general-ledger)     | Browse and investigate journal lines.                                                                      |

Start in Profit & Loss and expand **Operating Expenses**, then **Sales & Marketing**. Compare Advertising actuals and budget for Q2, then select the actual amount and choose **Inspect value**. The report retains its scope while you inspect transaction-level evidence.

## How do I build a hierarchical income statement in JavaScript?

Use a stable account ID, parent ID, display order and row type in your statement model. Derive which accounts are visible from the expanded groups. Keep business-specific ordering in the statement definition. RevoGrid renders the result with a pinned account column and grouped period headers.

For a reproducible check, create the same quarter the default screen shows and compare its amount against the underlying postings:

```ts
const model = createFinancialModel();
const period = makePeriods('quarterly', 2026).find(({ id }) => id === 'q2')!;
const options = { currency: 'USD', comparison: 'budget' } as const;
const { total, rows } = model.drill('advertising', period, options);
const reconciled = rows.reduce(
  (amount, posting) => amount + posting.reportingAmount,
  0,
);
console.assert(total === reconciled);
```

The [income statement guide](/blog/build-financial-reporting-application-javascript) includes the complete import and expected totals.

The showcase builds groups from the active periods. Its public grid configuration uses `pin: 'colPinStart'` on the account column and `children` for the columns in each quarter, such as Actual, Budget and Variance. The finance model retains the underlying amounts independently of the visible row layout. [Column pinning](/guide/column/pin)

## How do I calculate budget variance in a data grid?

For monetary amounts, compute actual minus comparison and calculate the relative variance against the magnitude of the comparison. A zero baseline needs an explicit policy. Favorability depends on the type of account. For example, spending 120 against an expense budget of 100 produces a positive numeric difference of 20 and unfavorable performance. For a margin, subtract the comparison margin and report the change in percentage points.

Keep minor-unit amounts in the model and apply display scale, decimal places and parentheses at rendering time. Use translated values when the reporting currency changes. A consolidated margin uses total profit divided by total revenue in the selected scope.

## How can users drill down into financial transactions?

Associate the selected data cell with the account, reporting period and measure. Pass that identity and the active entity and department filters to the same financial model that produced the statement. An actual expense can show matching postings. A ratio needs its numerator and denominator, and a variance needs both comparison amounts and the difference.

## How do I build an editable forecast?

Use the grid to capture changes and keep scenario overrides in the application, keyed by stable financial dimensions such as account and month. Apply the overrides when recalculating the forecast. Use column or cell-level editability to protect actuals and calculated totals. Reference labels and positions can change as a user sorts or collapses a report, so application-level overrides need stable identifiers.

For planning sheets that need user-entered spreadsheet expressions, RevoGrid Pro also provides a formula plugin. Check the [formula documentation](/guide/cell/formula) before combining formula cells with row movement, sorting or alternate report layouts.

## How can I export a formatted financial report to Excel?

Build the export with numeric data from the report model. Apply workbook number formats for currencies and percentages. For example, show an account in millions in the browser while exporting the original amount as a numeric cell. Test the exported workbook with an independent reader and confirm which rows are included when the report has filters or collapsed groups. [RevoGrid Pro Excel export](/guide/data-grid-export-excel)

## How do I handle a large financial ledger?

Use virtualization to keep the rendered viewport small. For a backend-owned ledger, send the active sort, filters and requested window to the service. Associate each response with its query so a stale request cannot replace the results of a newer filter. Full-ledger export is a data retrieval problem with different scope from exporting the grid’s current window.

The [server-side RevoGrid guide](/guide/server-side-data) explains the integration, and the [SQLite example](/blog/javascript-data-grid-server-side-pagination-sorting-filtering) includes a runnable service for pagination, sorting and filtering.

## Core, Pro and application responsibilities

| Layer          | Responsibility                                                                                                                                                   |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RevoGrid Core  | Virtualized grid rendering, grouped column headers, pinned columns, editable cells and the framework integrations.                                               |
| RevoGrid Pro   | Excel workbook export. Other available Pro plugins include spreadsheet formulas and server-side loading integrations.                                            |
| RevoGrid Pivot | Configurable multidimensional row and column aggregation.                                                                                                        |
| Application    | Chart of accounts, fiscal period handling, currency translation, statement arithmetic, favorability, drill-through scope, scenario state and report preferences. |

The showcase is a reference implementation built on synthetic data. Use the [pricing and licensing information](/pricing) and [Pro license terms](/pro/policies/license) to check which add-ons your own application needs.

## Get started in your framework

Start with the Core wrapper for your framework, render a statement from typed row and column definitions, then add the Pro packages your workflow uses.

| Framework                | Starter                                                                       |
| ------------------------ | ----------------------------------------------------------------------------- |
| JavaScript or TypeScript | [Register the RevoGrid custom element](/guide/installation)                   |
| React                    | [Use the React data grid wrapper](/guide/demos/react/react-datagrid)          |
| Angular                  | [Use the standalone Angular data grid](/guide/demos/angular/angular-datagrid) |
| Vue                      | [Use the Vue 3 data grid wrapper](/guide/demos/vue/vue3-datagrid)             |

The [free trial](/trial) has the current package commands and starter project, including the public trial registry. [Contact Sales](mailto:contact@revolist.eu) for deployment and licensing questions.

## Implementation guides

- [Build the income statement and reconcile journal drill-through](/blog/build-financial-reporting-application-javascript)
- [Build an editable forecast and calculate weighted Pivot margins](/blog/financial-forecasting-pivot-javascript)
- [Load a large ledger and export a formatted Excel workbook](/blog/financial-ledger-excel-export-javascript)
- [Compare RevoGrid and AG Grid using the same financial workflows](/blog/revogrid-vs-ag-grid-financial-reporting)
- [Read the source and capability audit](/demo/financial-reporting-capabilities)

## Related examples

- [Build financial reports with Pivot](/pivot/use-cases/financial-reporting)
- [Open the financial Pivot review](/demo/pivot-financial)
- [Explore a RevoGrid Excel workbook](/demo/excel)
- [Compare AG Grid and RevoGrid capabilities](/compare/ag-grid-alternative)

<style scoped>
.financial-reporting-preview { margin: 24px 0; }
.financial-reporting-preview img { width: 100%; height: auto; border: 1px solid var(--vp-c-divider); }
.financial-reporting-preview figcaption { color: var(--vp-c-text-2); font-size: 0.875rem; margin-top: 6px; }
.financial-reporting-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 20px;
  margin-block: 24px 32px;
}

.financial-reporting-actions .financial-reporting-primary {
  background: var(--vp-button-brand-bg);
  border-radius: 6px;
  color: var(--vp-button-brand-text);
  padding: 8px 14px;
  text-decoration: none;
}

.financial-reporting-actions .financial-reporting-primary:hover {
  background: var(--vp-button-brand-hover-bg);
}
</style>
