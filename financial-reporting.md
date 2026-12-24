---
title: JavaScript Financial Reporting Data Grid | RevoGrid
titleTemplate: false
description: Explore a hierarchical income statement, budget variances, journal drill-down, forecasting, pivot analysis and Excel export in a working RevoGrid financial reporting application.
sidebar: false
aside: false
layout: custom
breadcrumbs: false
footer: true
prev: false
next: false
outline: false
editLink: false
head:
  - - link
    - rel: canonical
      href: https://rv-grid.com/financial-reporting
  - - meta
    - property: og:image
      content: https://rv-grid.com/img/financial-reporting/profit-loss.webp
  - - meta
    - name: twitter:card
      content: summary_large_image
  - - meta
    - name: twitter:image
      content: https://rv-grid.com/img/financial-reporting/profit-loss.webp
demoNavigation: false
pageClass: financial-reporting-landing
---

<script setup lang="ts">
import CommercialFaq from './pro/CommercialFaq.vue'
import ProDocButton from './pro/ProDocButton.vue'
import FinancialReportingPreview from './.vitepress/theme/components/financial-reporting/FinancialReportingPreview.vue'

const reportingFaq = {
  heading: 'Questions developers ask',
  items: [
    {
      q: 'How do I build a financial reporting application in JavaScript?',
      a: 'Keep journal generation, financial calculations, and grid rendering in separate modules. Use the same typed statement and ledger identities to connect an amount to its source postings. <a href="/blog/build-financial-reporting-application-javascript">Read the implementation guide</a>.',
    },
    {
      q: 'How can I export a formatted financial report to Excel?',
      a: 'Use numeric amounts from the report model and apply workbook number formats for currencies and percentages. The demo uses the Pro export plugin for the current statement and assembles the five-sheet reporting package in application code. <a href="/guide/data-grid-export-excel">See the Excel export API</a>.',
    },
    {
      q: 'How can I handle a million financial transactions?',
      a: 'Load bounded windows and keep the rendered viewport small. The demo generates its large ledger locally. A production service can filter, sort, and page results through the same provider contract. <a href="/guide/server-side-data">See the server-side data guide</a>.',
    },
    {
      q: 'Does it work with React, Angular, and Vue?',
      a: 'Yes. The same row models and plugin configurations work with the React, Angular, and Vue wrappers. The demo itself uses Vue.',
    },
    {
      q: 'How does it compare with AG Grid for financial reporting?',
      a: 'The comparison covers both products on workflow-specific questions such as hierarchical financial statements, on-demand ledger loading, integrated charts, and formatted workbook export. <a href="/blog/revogrid-vs-ag-grid-financial-reporting">Read the comparison and its sources</a>.',
    },
  ],
}
</script>

# Build enterprise financial reporting applications with RevoGrid

An income statement, balance sheet, cash flow, forecast, pivot and ledger on one dataset. Review results by legal entity and trace posted amounts back to their journal entries using the same RevoGrid components you can use in your own application.

<div class="financial-reporting-actions">
  <ProDocButton href="/demo/financial-reporting">Open the application</ProDocButton>
  <ProDocButton href="#install" variant="secondary">Install the trial</ProDocButton>
  <span>No registration needed for the demo</span>
</div>

<FinancialReportingPreview />

<nav class="financial-reporting-workflows" aria-label="Demo workflows">
  <a href="#journal-trace">Trace Advertising to its entries</a>
  <a href="/demo/financial-reporting?report=profit-loss&amp;workflow=ebitda-bridge">Investigate EBITDA variance</a>
  <a href="/demo/financial-reporting?report=budget-forecast">Open the advertising forecast</a>
  <a href="/demo/financial-reporting?report=general-ledger&amp;workflow=million-ledger">Explore the million-posting ledger</a>
</nav>

## Trace a financial result to its journal {#journal-trace}

Meridian’s Advertising expense exceeded its Q2 budget. The figures below use Q2 2026 in consolidated USD with no filters. In Profit & Loss, expand **Operating Expenses** and **Sales & Marketing**. Select the Q2 Advertising actual and choose **Inspect value** to reconcile the amount to postings. Open the Cobalt Networks journal to see both posting legs. [Open Advertising entries in the demo](/demo/financial-reporting?report=profit-loss&workflow=advertising-entries).

<ol class="financial-reporting-trace" aria-label="Q2 2026 Advertising drill-down in USD">
  <li><strong>Statement</strong><span>Operating Expenses</span><data value="6017538.33">$6,017,538.33</data><small>$84,613.49 over budget</small></li>
  <li><strong>Account</strong><span>Advertising</span><data value="966100.15">$966,100.15</data><small>$81,499.55 over budget</small></li>
  <li><strong>Entries</strong><span>48 posted advertising lines</span><data value="966100.15">$966,100.15</data><small>$0.00 reconciliation difference</small></li>
  <li><strong>Journal</strong><span>JE-015150 · Cobalt Networks</span><data value="33176.87">$33,176.87</data><small>Debit and credit match</small></li>
</ol>

## Six reports and a close calendar, one set of numbers

| Report                                                                | What to investigate                                                                                        | Grid features                                           | Package             |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ------------------- |
| [Profit & Loss](/demo/financial-reporting?report=profit-loss)         | Expand expense accounts and compare actuals with budget. Inspect an account amount or a calculated margin. | Grouped headers, pinned accounts, Pro renderers         | Core + Pro          |
| [Balance Sheet](/demo/financial-reporting?report=balance-sheet)       | Compare period-end balances and inspect the accounting equation.                                           | Grouped headers, conditional cell styling               | Core + Pro          |
| [Cash Flow](/demo/financial-reporting?report=cash-flow)               | Trace changes in cash across operating, investing and financing activities.                                | Hierarchical statement, waterfall chart                 | Core + Pro + Charts |
| [Budget & Forecast](/demo/financial-reporting?report=budget-forecast) | Compare planning scenarios and see how a change flows through the forecast.                                | Protected ranges, spreadsheet paste, formula evaluation | Core + Pro          |
| [Pivot Analysis](/demo/financial-reporting?report=pivot-analysis)     | Change the dimensions and measures used to summarize financial results.                                    | Pivot layout, linked charts, contributor detail         | Pivot               |
| [General Ledger](/demo/financial-reporting?report=general-ledger)     | Browse and investigate journal lines.                                                                      | Virtual rows, advanced filtering, block loading         | Core + Pro          |
| [Period close](/demo/financial-reporting?report=period-close)         | Track close tasks, owners, and sign-off milestones.                                                        | Working-day grid, Gantt calendar                        | Core + Gantt        |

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

Use the grid to capture changes and keep scenario overrides in the application, keyed by stable financial dimensions such as legal entity, account and month. In the demo, select an account and choose **Adjust** to change all open months in a single undoable operation. Apply the overrides when recalculating the forecast. Use column or cell-level editability to protect actuals and calculated totals. Reference labels and positions can change as a user sorts or collapses a report, so application-level overrides need stable identifiers.

For planning sheets that need user-entered spreadsheet expressions, RevoGrid Pro also provides a formula plugin. Check the [formula documentation](/guide/cell/formula) before combining formula cells with row movement, sorting or alternate report layouts.

## Core, Pro and application responsibilities

| Layer                     | Responsibility                                                                                                                                                   |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RevoGrid Core             | Virtualized grid rendering, grouped column headers, pinned columns, editable cells and the framework integrations.                                               |
| RevoGrid Pro              | Workbook-style report navigation, Excel export, spreadsheet clipboard, advanced ledger filtering and block loading.                                              |
| RevoGrid Pivot            | Configurable multidimensional aggregation, linked charts and contributor queries.                                                                                |
| RevoGrid Charts and Gantt | Selection-driven statement charts and the period-close calendar.                                                                                                 |
| Revo UI                   | Financial metric tiles, report actions, form controls, disclosure triggers, filter badges, segmented controls and close progress.                                |
| Application               | Chart of accounts, fiscal period handling, currency translation, statement arithmetic, favorability, drill-through scope, scenario state and report preferences. |

The Vue app uses Revo UI dropdowns, popovers, inputs, and buttons from `@revolist/ui/vue`. The statement grid uses RevoGrid Pro renderers for hierarchy controls, period buttons, financial values, sparklines, and variance indicators. Meridian shares Geist typography with the [Excel Workbook demo](/demo/excel) and uses its sheet, grid and selection colors.

The Balance Sheet shows distinct closing dates. Its default opening balance is the close immediately before the selected period, so opening plus change equals closing. Cash Flow compares activity with the equivalent prior-year window by default. Each report remembers its own comparison choice.

The showcase is a reference implementation built on synthetic data. Use the [pricing and licensing information](/pricing) and [Pro license terms](/pro/policies/license) to check which add-ons your own application needs.

<section class="financial-reporting-install" aria-labelledby="install">

<div>

## Start your own from the same code {#install}

The trial is available from the public trial registry. Demo use requires no registration. Check the [trial and licensing terms](/trial) before integrating the packages into your application.

Start with the same Q2 2026 Profit & Loss data as the demo. These examples mount a read-only summary with a pinned account column and grouped period headers. The complete showcase adds account expansion, formatting, drill-through and Excel export.

<div class="financial-reporting-actions">
  <ProDocButton href="/trial">Start free trial</ProDocButton>
  <a href="/guide/installation">Read the installation guide</a>
</div>

</div>

<div>

::: code-group

```sh [JavaScript]
npm config set "@revolist:registry=https://trial.rv-grid.com" --location=project
npm install @revolist/revogrid @revolist/rv-pro-trial
```

```sh [React]
npm config set "@revolist:registry=https://trial.rv-grid.com" --location=project
npm install @revolist/react-datagrid @revolist/rv-pro-trial
```

```sh [Angular]
npm config set "@revolist:registry=https://trial.rv-grid.com" --location=project
npm install @revolist/angular-datagrid @revolist/rv-pro-trial
```

```sh [Vue]
npm config set "@revolist:registry=https://trial.rv-grid.com" --location=project
npm install @revolist/vue3-datagrid @revolist/rv-pro-trial
```

```sh [Svelte]
npm config set "@revolist:registry=https://trial.rv-grid.com" --location=project
npm install @revolist/svelte-datagrid @revolist/rv-pro-trial
```

:::

Copy the demo’s [finance module](https://github.com/revolist/revogrid-docs/tree/2801e710d1f207710fcc210bb75781004c0a4524/.vitepress/theme/components/financial-reporting/finance) into your project as `finance/`, then add this shared adapter beside it. The finance module uses explicit `.ts` imports. For a TypeScript 5.7+ build that emits JavaScript, set `rewriteRelativeImportExtensions` in your compiler options.

<details>
<summary>Shared data adapter · profit-loss.ts</summary>

```ts
import { createFinancialModel, makePeriods } from './finance';

const period = makePeriods('quarterly', 2026).find(({ id }) => id === 'q2')!;
const rows = createFinancialModel().report('profit-loss', [period], {
  currency: 'USD',
  comparison: 'budget',
});

export const source = rows
  .filter(({ depth, kind }) => depth === 0 && kind !== 'ratio')
  .map(({ label, cells }) => {
    const { actual, comparison } = cells[period.id];
    return {
      account: label,
      actual: actual === null ? null : actual / 100,
      budget: comparison === null ? null : comparison / 100,
    };
  });

export const columns = [
  { prop: 'account', name: 'Account', pin: 'colPinStart' as const, size: 220 },
  {
    name: period.label,
    children: [
      { prop: 'actual', name: 'Actual (USD)', size: 130 },
      { prop: 'budget', name: 'Budget (USD)', size: 130 },
    ],
  },
];
```

</details>

Mount the grid in your framework using the same `source` and `columns`.

::: code-group

```ts [JavaScript]
import { defineCustomElements } from '@revolist/revogrid/loader';
import { columns, source } from './profit-loss';

defineCustomElements();
await customElements.whenDefined('revo-grid');
const grid = document.createElement('revo-grid');
grid.style.height = '360px';
Object.assign(grid, { columns, source, readonly: true });
document.body.append(grid);
```

```tsx [React]
import { RevoGrid } from '@revolist/react-datagrid';
import { columns, source } from './profit-loss';

export function ProfitAndLoss() {
  return (
    <RevoGrid
      style={{ height: '360px' }}
      columns={columns}
      source={source}
      readonly
    />
  );
}
```

```ts [Angular]
import { Component } from '@angular/core';
import { RevoGrid } from '@revolist/angular-datagrid';
import { columns, source } from './profit-loss';

@Component({
  selector: 'app-profit-and-loss',
  standalone: true,
  imports: [RevoGrid],
  template: `
    <revo-grid
      style="height: 360px"
      [columns]="columns"
      [source]="source"
      [readonly]="true"
    />
  `,
})
export class ProfitAndLoss {
  readonly columns = columns;
  readonly source = source;
}
```

```vue [Vue]
<script setup lang="ts">
import RevoGrid from '@revolist/vue3-datagrid';
import { columns, source } from './profit-loss';
</script>

<template>
  <RevoGrid
    style="height: 360px"
    :columns="columns"
    :source="source"
    readonly
  />
</template>
```

```svelte [Svelte]
<script lang="ts">
  import { RevoGrid } from '@revolist/svelte-datagrid';
  import { columns, source } from './profit-loss';
</script>

<div style="height: 360px">
  <RevoGrid {columns} {source} readonly />
</div>
```

:::

See the [framework setup guides](/guide/installation#which-package-should-you-install) for hosting and rendering details, including [client-side rendering with SvelteKit](/guide/svelte/). The trial page lists the companion packages for Pivot and Gantt.

</div>

</section>

<CommercialFaq id="financial-reporting-faq" heading-anchor="reporting-faq" :data="reportingFaq">
  <template #heading>
    <h2 id="reporting-faq">Questions developers ask</h2>
  </template>
</CommercialFaq>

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

<style>
.financial-reporting-landing .VPDoc { background: var(--vp-c-bg); }
.financial-reporting-landing .VPDoc:not(.has-sidebar) :is(.container, .content, .content-container) {
  max-width: 1120px;
  min-width: 0;
}
.financial-reporting-landing .vp-doc h1 {
  margin-top: clamp(14px, 3.2vw, 37px);
  max-width: 950px;
  font-size: clamp(34px, 4.1vw, 58px);
  line-height: 1.13;
  letter-spacing: -.045em;
  font-weight: 580;
}
.financial-reporting-landing .vp-doc h1 + p {
  margin-top: 26px;
  max-width: 710px;
  font-size: clamp(16px, 1.35vw, 19px);
  line-height: 1.65;
  color: var(--vp-c-text-2);
}
.financial-reporting-preview { margin: 28px 0 32px; }
.financial-reporting-preview img {
  width: 100%;
  height: auto;
  border: 1px solid var(--vp-c-divider);
  border-radius: 20px;
}
.financial-reporting-preview figcaption {
  color: var(--vp-c-text-2);
  font-size: .875rem;
  margin-top: 8px;
}
.financial-reporting-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-block: 32px;
}
.financial-reporting-actions span { color: var(--vp-c-text-2); }
.financial-reporting-actions .rg-btn { text-decoration: none; }
.financial-reporting-workflows {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 26px;
  margin-block: 0 64px;
}
.financial-reporting-landing .vp-doc .financial-reporting-trace {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin: 30px 0 64px;
  padding: 0;
  list-style: none;
  border-block: 1px solid var(--vp-c-divider);
}
.financial-reporting-landing .vp-doc .financial-reporting-trace li {
  display: grid;
  gap: 5px;
  align-content: start;
  margin: 0;
  padding: 20px 14px;
  border-inline-end: 1px solid var(--vp-c-divider);
}
.financial-reporting-trace li:last-child { border-inline-end: 0; }
.financial-reporting-trace span, .financial-reporting-trace small { color: var(--vp-c-text-2); }
.financial-reporting-trace data {
  font-variant-numeric: tabular-nums;
  font-size: clamp(17px, 2vw, 24px);
  font-weight: 550;
  white-space: nowrap;
}
.financial-reporting-install {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: start;
  gap: 32px;
  margin-block: 64px;
  padding: clamp(22px, 5vw, 54px);
  border-radius: 16px;
  color: #e7ece9;
  background: #101512;
}
.financial-reporting-install > * { min-width: 0; }
.financial-reporting-landing .vp-doc .financial-reporting-install h2 {
  margin-top: 0;
  padding-top: 0;
  border: 0;
}
.financial-reporting-install :is(a:not(.rg-btn), .header-anchor) { color: #6de0a7; }
.financial-reporting-install .financial-reporting-actions { margin-bottom: 0; }
.financial-reporting-landing #financial-reporting-faq { padding: 48px 0 64px; }
.financial-reporting-landing #financial-reporting-faq .rg-container {
  display: grid;
  grid-template-columns: minmax(0, 0.75fr) minmax(0, 1fr);
  align-items: start;
  gap: 48px;
  padding: 0;
}
.financial-reporting-landing #financial-reporting-faq .rg-faq-list { max-width: none; margin: 0; }
.financial-reporting-landing #reporting-faq { margin-top: 0; }
@media (max-width: 820px) {
  .financial-reporting-install,
  .financial-reporting-landing #financial-reporting-faq .rg-container { grid-template-columns: minmax(0, 1fr); }
  .financial-reporting-landing #financial-reporting-faq .rg-container { gap: 0; }
  .financial-reporting-landing .vp-doc .financial-reporting-trace { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .financial-reporting-landing .vp-doc .financial-reporting-trace li:nth-child(-n + 2) { border-bottom: 1px solid var(--vp-c-divider); }
  .financial-reporting-landing .vp-doc .financial-reporting-trace li:nth-child(2n) { border-inline-end: 0; }
}
</style>
