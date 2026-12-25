---
title: "How to Build a Custom Pivot Grid in JavaScript"
description: "Build a cross-tab from raw records with RevoGrid Core, verify totals and dynamic columns, and decide when to use the ready-made RevoGrid Pivot engine."
excerpt: "Implement a small pivot model over the same sales records, render it with an open-source grid, then compare the work with RevoGrid Pivot."
cardTitle: "Build your own pivot grid"
date: 2026-12-25
author: RevoGrid Team
category: Pivot
tags:
  - Pivot Table
  - JavaScript
  - Data Grid
  - Embedded Analytics
image: /img/pivot-preview.jpg
imageAlt: "RevoGrid Pivot analytics workspace with grouped rows and generated measure columns"
head:
  - - link
    - rel: canonical
      href: https://rv-grid.com/blog/build-pivot-grid
---

# How to Build a Custom Pivot Grid in JavaScript

You need to turn individual sales records into a matrix of revenue by region and product. The business already has its own data model, and the final interface needs to live inside the application instead of a separate BI tool.

There are two ways to build it with RevoGrid. You can own the analytical model and render its result with the MIT-licensed RevoGrid Core, or use the ready-made Pivot engine from RevoGrid Pro Advanced. Both use the same virtualized grid foundation; they differ in who implements the analysis.

This tutorial uses the same three records for both paths. It focuses on implementing the cross-tab, not comparing library rankings or benchmarking large datasets. If you are new to pivot tables, start with [what a pivot table is](/blog/what-is-pivot).

## What the pivot must calculate

| Region | Product | Revenue |
| --- | --- | ---: |
| Europe | SaaS | 12,000 |
| Europe | Services | 8,000 |
| US | SaaS | 16,000 |

Group by region, generate a column for each product, sum the revenue in each combination, and calculate totals. The result should reconcile to the original records:

| Region | SaaS | Services | Total |
| --- | ---: | ---: | ---: |
| Europe | 12,000 | 8,000 | 20,000 |
| US | 16,000 | 0 | 16,000 |
| Grand total | 28,000 | 8,000 | 36,000 |

An absent combination is displayed as zero in this **sum-only example**. A missing value is not necessarily zero in a real report. Define your null, currency, rounding, date, and denominator policies before extending the model.

## Option 1: Own the pivot model and use RevoGrid Core

The application owns the facts, grouping, filters, measures and generated column identities. RevoGrid renders the result. For a fixed report or a custom server-prepared cross-tab this is often enough.

Create a small vanilla JavaScript app with Vite and install Core. The example was verified with Core 4.35.0:

```sh
npm create vite@latest my-pivot -- --template vanilla
cd my-pivot
npm install
npm install @revolist/revogrid@4.35.0
```

### Group records and generate columns

Save the following as `cross-tab.js`. The index-based value properties keep product labels separate from object keys, so a product called `total` or `__proto__` cannot overwrite the report's totals. Each region and product is discovered from the current input. These indices are local to the generated layout; if users can save column widths or layouts across changing products, use stable application-defined field IDs instead.

```js
// cross-tab.js
export const facts = [
  { region: 'Europe', product: 'SaaS', revenue: 12000 },
  { region: 'Europe', product: 'Services', revenue: 8000 },
  { region: 'US', product: 'SaaS', revenue: 16000 },
];

function addRevenue(left, right) {
  const sum = left + right;
  if (!Number.isSafeInteger(sum)) {
    throw new Error('Revenue sum exceeds the safe integer range');
  }
  return sum;
}

export function buildCrossTab(records) {
  const products = [...new Set(records.map(record => record.product))].sort();
  const groups = new Map();

  for (const { region, product, revenue } of records) {
    if (!Number.isSafeInteger(revenue)) {
      throw new Error('Revenue must be a safe integer in this example');
    }
    if (!groups.has(region)) groups.set(region, new Map());
    const group = groups.get(region);
    group.set(product, addRevenue(group.get(product) ?? 0, revenue));
  }

  const total = { region: 'Grand total', total: 0 };
  const columns = [
    { prop: 'region', name: 'Region', size: 150 },
    ...products.map((product, index) => ({
      prop: `value${index}`, name: product, size: 120,
    })),
    { prop: 'total', name: 'Total', size: 120 },
  ];
  const rows = [...groups].map(([region, group]) => {
    const row = { region, total: 0 };
    products.forEach((product, index) => {
      const prop = `value${index}`;
      const value = group.get(product) ?? 0;
      row[prop] = value;
      row.total = addRevenue(row.total, value);
      total[prop] = addRevenue(total[prop] ?? 0, value);
    });
    total.total = addRevenue(total.total, row.total);
    return row;
  });
  return { columns, rows, pinnedBottomSource: [total] };
}
```

The model rejects unsafe inputs and fails if any intermediate sum exceeds JavaScript's safe integer range, even if later facts would bring the total back into range. For larger financial amounts, use a representation and overflow/rounding strategy suitable for your domain rather than silently accepting imprecise sums.

### Render the model and update its filter

Replace the Vite template's HTML body with these controls, and keep the module script. Give the grid a bounded height; virtualized rendering needs a viewport.

```html
<button id="all" type="button">All regions</button>
<button id="europe" type="button">Europe only</button>
<revo-grid id="report" style="display:block;height:260px"></revo-grid>
<script type="module" src="/main.js"></script>
```

Set `main.js` to the following. The buttons filter **facts before grouping**, so totals and visible combinations stay in the same scope. They do not merely hide already-aggregated rows.

```js
// main.js — custom model
import { defineCustomElements } from '@revolist/revogrid/loader';
import { facts, buildCrossTab } from './cross-tab.js';

await defineCustomElements();
const grid = document.querySelector('#report');
await grid.componentOnReady();
grid.readonly = true;

function render(records) {
  const report = buildCrossTab(records);
  grid.columns = report.columns;
  grid.source = report.rows;
  grid.pinnedBottomSource = report.pinnedBottomSource;
}

document.querySelector('#all').onclick = () => render(facts);
document.querySelector('#europe').onclick = () =>
  render(facts.filter(record => record.region === 'Europe'));
render(facts);
```

Run `npm run dev`. The first view has Europe 20,000, US 16,000 and grand total 36,000. Choose **Europe only**: the grand total becomes 20,000. Choose **All regions**: it returns to 36,000. Keep the aggregate cells read-only unless you have an explicit writeback allocation rule for the underlying records.

### Extend the interface with RevoGrid building blocks

The custom model deliberately implements only two dimensions and one sum. For a more demanding report, these grid capabilities reduce the UI work without replacing your calculation engine:

| Building block | Application responsibility |
| --- | --- |
| [Dynamic column definitions](/guide/column/properties) | Generate stable field identities and labels; preserve user layouts when compatible. |
| [Virtualization](/guide/performance) | Restrict rendering work to the viewport; separately measure calculation time, cardinality and memory. |
| [Custom cell templates](/guide/cell/renderer) | Format values, variances, missing cells and drill-through affordances without changing numerical meaning. |
| [Pinned rows](/guide/row/pin) | Calculate totals using all included facts, not just the visible rows or page. |
| [Plugins](/guide/plugin/) and framework integrations | Add behavior or reuse a custom field panel; define permissions, report persistence and data contracts in your application. |

As soon as a user can choose `average`, multiple measures or nested dimensions, a simple sum is insufficient. Calculate weighted rates at each aggregate grain from their numerators and denominators; do not sum averages or percentages. [Pivot calculations in JavaScript](/blog/javascript-pivot-calculations) explains this with concrete examples. For remote analytics, keep the page window separate from the full-report total scope.

## Option 2: Use the ready-made RevoGrid Pivot engine

The same application can delegate grouping, generated headers, aggregations and totals to RevoGrid Pivot. You still own the records, authentication, business rules and storage of user reports. Pivot is part of **RevoGrid Pro Advanced**, not a feature of open-source Core.

For a licensed setup, configure authorized package access as described in the [Pivot getting-started guide](https://pro.rv-grid.com/guides/pivot/getting-started/). To evaluate the public Trial, add the following scope mapping to the example project’s `.npmrc` (see [Get Pro Trial](/trial)) and install matching Trial packages:

```ini
@revolist:registry=https://trial.rv-grid.com/
```

```sh
npm install @revolist/revogrid@4.35.0 @revolist/rv-pro-trial@4.13.4 @revolist/pivot-trial@4.13.4
```

The following alternative `main.js` uses the published Trial 4.13.4 V2 report API. It uses the same facts and controls as above; with a licensed installation use the corresponding `@revolist/pivot` package and its stylesheet rather than the Trial imports, with compatible versions. Keep the report's source data separate from the generated grid model.

```js
// main.js — ready-made Pivot
import { defineCustomElements } from '@revolist/revogrid/loader';
import { PivotPlugin } from '@revolist/pivot-trial';
import '@revolist/pivot-trial/styles.css';
import { facts } from './cross-tab.js';

await defineCustomElements();
const grid = document.querySelector('#report');
grid.plugins = [PivotPlugin];
grid.readonly = true;
grid.columns = ['region', 'product', 'revenue'].map(prop => ({ prop, name: prop }));
grid.source = facts.map(record => ({ ...record }));
await grid.componentOnReady();
const pivot = await grid.getPlugin(PivotPlugin);
if (!pivot) throw new Error('Pivot was not installed');

const report = {
  kind: 'revogrid:pivot.report',
  version: 2,
  fields: ['region', 'product', 'revenue'].map(prop => ({
    id: prop, source: { kind: 'physical', prop },
  })),
  rows: ['region'],
  columns: ['product'],
  filters: ['region'],
  measures: [{ id: 'revenue-sum', fieldId: 'revenue', aggregator: 'sum', label: 'Revenue' }],
  totals: { grandTotal: true },
};

async function render(region) {
  const config = structuredClone(report);
  if (region) config.memberFilters = [{ fieldId: 'region', selection: [region] }];
  if (!await pivot.importPivotReport(config, { reportVersion: 2 })) {
    throw new Error('Pivot report did not commit');
  }
}

await render();
// Serialize report changes and surface errors in the containing application.
let pending = Promise.resolve();
const enqueue = region => {
  pending = pending.then(() => render(region)).catch(error => console.error(error));
};
document.querySelector('#all').onclick = () => enqueue();
document.querySelector('#europe').onclick = () => enqueue('Europe');
```

The region/product sums and grand totals have the same accounting meaning as in the custom model. The exact generated headers and the display of empty combinations are Pivot presentation choices. For more information about field panels, subtotals, saved reports, and execution modes, use the [Pivot documentation](https://pro.rv-grid.com/guides/pivot/) and the [interactive Pivot demo](/demo/pivot). For a real SQL-backed report with full-report totals across pages, see [Server-side JavaScript Pivot Table with SQL](/blog/server-side-javascript-pivot-sql).

## Which approach should you choose?

| Requirement | Start here |
| --- | --- |
| A few fixed groupings and measures | Core with an application-owned cross-tab. |
| An existing database or service already returns a pivoted result | Core with application-owned column and data contracts. |
| Interactive field selection, multiple measures, nested reports, totals, and persisted Pivot layouts | RevoGrid Pivot; evaluate the exact report workflow. |
| Application-specific allocation or editable forecasts | Keep writeback, authorization and business constraints application-owned whichever grid approach you use. |
| Large input or very wide generated output | Measure source memory, grouping latency, and result cardinality; consider a server analytical model when the browser model misses your budget. |

The custom path gives you control over a narrow analytical contract. The ready-made path saves engineering work when the application needs general-purpose analysis. RevoGrid supplies the rendering and interaction foundation in both cases.

**Try the next step:** [evaluate RevoGrid Pivot](/pivot/javascript-pivot-table), run the [live demo](/demo/pivot), or follow the [React Pivot walkthrough](/blog/react-pivot-table-large-datasets) if your application uses React.
