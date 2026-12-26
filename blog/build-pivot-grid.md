---
title: "How to Build a Custom Pivot Grid in JavaScript"
description: "Build a JavaScript pivot table from raw sales records. Try two live examples, check how filters change the totals, and compare RevoGrid Core with RevoGrid Pivot."
excerpt: "Turn three sales records into a pivot table with JavaScript and RevoGrid Core, then run the same report with RevoGrid Pivot."
cardTitle: "Build your own pivot grid"
date: 2026-12-25
dateModified: 2026-12-26
author: RevoGrid Team
category: Pivot
tags:
  - Pivot Table
  - JavaScript
  - Data Grid
  - Embedded Analytics
image: /blog/build-pivot-grid.webp
imageAlt: "RevoGrid Pivot workspace showing quarterly sales, grand totals, and the field configurator."
demoUrl: "#try-the-cross-tab"
outline: [2, 2]
head:
  - - link
    - rel: canonical
      href: https://rv-grid.com/blog/build-pivot-grid
---

<script setup>
import PivotExample from './build-pivot-grid/PivotExample.vue'
</script>

# How to Build a Custom Pivot Grid in JavaScript

Three sales records add up to 36,000. A pivot table shows how much each product contributed in each region. Filter to Europe and the report should add up to 20,000. Filter to the US and the custom report should drop the Services column too, because no US record contains that product.

You can build a JavaScript pivot table in three steps. Group source records into rows, turn distinct field values into columns, and aggregate each intersection. RevoGrid Core provides the virtualized grid under the MIT license. Your application calculates the cross-tab. RevoGrid Pivot, part of Pro Advanced, handles the calculations and report layout when users need to move fields or change measures.

## What the pivot must calculate

This report uses **Region** for rows, **Product** for columns, and **Sum of Revenue** for values. Follow the Europe SaaS record through the report. Its 12,000 contributes to the Europe × SaaS cell, the Europe row total, the SaaS column total, and the grand total.

| Region | Product | Revenue |
| --- | --- | ---: |
| Europe | SaaS | 12,000 |
| Europe | Services | 8,000 |
| US | SaaS | 16,000 |

With all three records included, the table should reconcile like this.

| Region | SaaS | Services | Total |
| --- | ---: | ---: | ---: |
| Europe | 12,000 | 8,000 | 20,000 |
| US | 16,000 | 0 | 16,000 |
| Grand total | 28,000 | 8,000 | 36,000 |

The custom sum displays 0 for US × Services because no matching record contributes revenue. An actual zero-value sale and an absent combination look the same in this example. Define a separate missing-value policy before adding counts, averages, or rates.

For a primer on dimensions and measures, see [what a pivot table is](/blog/what-is-pivot).

## Option 1: Own the pivot model and use RevoGrid Core

<div id="try-the-cross-tab" style="scroll-margin-top: 85px"></div>

Select **Europe** to check the 20,000 total. Then select **US** and check that the Services column disappears and the pinned total reads 16,000. Open **Source records in this view** to see which records the calculation received. **All regions** restores both product columns and the 36,000 total.

<PivotExample />

### Group records and generate columns

Start with Node.js 22.12 or later and pnpm. Create a vanilla Vite project with RevoGrid Core 4.35.0.

```sh
pnpm create vite my-pivot --template vanilla
cd my-pivot
pnpm install
pnpm add @revolist/revogrid@4.35.0
```

Save the following as `cross-tab.mjs`. Build a `Map` keyed by region, then a second `Map` keyed by product within each region. Generate a grid column for each product and put the grand totals in a pinned bottom row.

<<< ./build-pivot-grid/cross-tab.mjs

The generated `value0` and `value1` properties keep product labels such as `total` out of the report's object keys. Those properties are local to the current layout. Use stable application-defined field IDs if users can save column widths or layouts across changing products.

The example works with safe integers and rejects unsafe intermediate sums. Try changing a record’s revenue to `'12000'` and calling `buildCrossTab`. It throws instead of quietly concatenating strings. For financial data, first settle how you represent money and round amounts, including what happens if a sum exceeds your representation.

### Render the model and update its filter

Replace the body of `index.html` with these controls. Give the grid a bounded height so its virtual viewport can render.

```html
<button id="all" type="button">All regions</button>
<button id="europe" type="button">Europe</button>
<button id="us" type="button">US</button>
<revo-grid id="report" style="display:block;height:260px"></revo-grid>
<script type="module" src="/main.js"></script>
```

Replace `main.js` with the following and run `pnpm dev`. Filter the source records before calling `buildCrossTab` so cells, generated columns, and pinned totals all reflect the same scope.

```js
import { defineCustomElements } from '@revolist/revogrid/loader';
import { facts, buildCrossTab } from './cross-tab.mjs';

await defineCustomElements();
const grid = document.querySelector('#report');
await grid.componentOnReady();
grid.readonly = true;

function render(region = '') {
  const records = facts.filter(record => !region || record.region === region);
  const { columns, rows, pinnedBottomSource } = buildCrossTab(records);
  grid.columns = columns;
  grid.source = rows;
  grid.pinnedBottomSource = pinnedBottomSource;
}

document.querySelector('#all').onclick = () => render();
document.querySelector('#europe').onclick = () => render('Europe');
document.querySelector('#us').onclick = () => render('US');
render();
```

Keep aggregate cells read-only unless your application has a rule for allocating a change back to the source records. If the grid is empty, check that it has height, that its column `prop` values match the properties on its rows, and that the filter still includes records.

### Extend the interface with RevoGrid building blocks

| Building block | Application responsibility |
| --- | --- |
| [Dynamic column definitions](/guide/column/properties) | Generate stable field IDs and preserve compatible saved layouts. |
| [Virtualization](/guide/performance) | Measure calculation time and memory separately from rendering. |
| [Custom cell templates](/guide/cell/renderer) | Format values, variances, and missing cells. Add a way to inspect contributing records if users need it. |
| [Pinned rows](/guide/row/pin) | Calculate totals using all facts in scope, across pages when applicable. |
| [Plugins](/guide/plugin/) | Add interactions such as a field panel. Keep permissions and report storage in your application. |

To add a weighted rate, aggregate its numerator and denominator separately at each level, then divide. A grand total computed from the average of row percentages can be wrong even when every individual row is correct. The [JavaScript pivot calculations guide](/blog/javascript-pivot-calculations) walks through a weighted-price example.

## Option 2: Use the ready-made RevoGrid Pivot engine

The second example runs the same records through the RevoGrid Pivot plugin in the browser. Select **Europe** to reproduce 20,000. Select **All regions**, then **Swap rows and columns**. Products move onto the rows, regions become columns, and the report still represents 36,000 in revenue. The generated headers and the display of empty intersections can differ from the custom grid.

<PivotExample pro />

Use Pivot when users need to change the grouping, measures, or report layout at runtime. Your application still owns the source records, permissions, and where saved report configurations live.

For licensed packages, follow [Pivot getting started](https://pro.rv-grid.com/guides/pivot/getting-started/). For the public trial, create a project as above, add this line to its `.npmrc`, and install the matching Trial 4.13.4 packages. See [Get Pro Trial](/trial) for registry setup.

```ini
@revolist:registry=https://trial.rv-grid.com/
```

```sh
pnpm add @revolist/revogrid@4.35.0 @revolist/rv-pro-trial@4.13.4 @revolist/pivot-trial@4.13.4
```

Save the report configuration as `pivot-report.mjs`. The plugin receives the raw records. The V2 report specifies the fields, axes, measure, and region filter.

<<< ./build-pivot-grid/pivot-report.mjs

Keep the same HTML and source records. Add a swap button to `index.html` before the grid.

```html
<button id="swap" type="button" aria-pressed="false">Swap rows and columns</button>
<p id="report-error" role="alert"></p>
```

Replace `main.js` with this Trial version. A licensed installation uses the corresponding `@revolist/pivot` import and stylesheet.

```js
import { defineCustomElements } from '@revolist/revogrid/loader';
import { PivotPlugin } from '@revolist/pivot-trial';
import '@revolist/pivot-trial/styles.css';
import { facts } from './cross-tab.mjs';
import { applyReport, fields } from './pivot-report.mjs';

await defineCustomElements();
const grid = document.querySelector('#report');
const swap = document.querySelector('#swap');
const error = document.querySelector('#report-error');
const buttons = [...document.querySelectorAll('#all, #europe, #us, #swap')];

grid.plugins = [PivotPlugin];
grid.readonly = true;
grid.columns = fields.map(({ id }) => ({ prop: id, name: id }));
grid.source = facts.map(record => ({ ...record }));

await grid.componentOnReady();
const pivot = await grid.getPlugin(PivotPlugin);
let region = '';
let transpose = false;

async function render(nextRegion, nextTranspose = transpose) {
  buttons.forEach(button => { button.disabled = true; });
  error.textContent = '';
  try {
    if (!pivot) throw new Error('Pivot was not installed.');
    await applyReport(pivot, nextRegion, nextTranspose);
    region = nextRegion;
    transpose = nextTranspose;
    swap.setAttribute('aria-pressed', String(transpose));
  } catch (cause) {
    error.textContent = cause.message;
  } finally {
    buttons.forEach(button => { button.disabled = false; });
  }
}

document.querySelector('#all').onclick = () => render('');
document.querySelector('#europe').onclick = () => render('Europe');
document.querySelector('#us').onclick = () => render('US');
swap.onclick = () => render(region, !transpose);
await render('');
```

## Which approach should you choose?

| What you need | Start here |
| --- | --- |
| A fixed report or a cross-tab your database already computes | Render the result with Core. Your app supplies the rows, columns, and totals. |
| Users can change row and column fields, choose measures, or reopen a saved layout | Use RevoGrid Pivot in Pro Advanced. Store report configurations in your application. |
| Users can edit a forecast through the aggregate | Define the writeback rule, authorization, and validation in your app before enabling edits. |
| The source is too large for browser memory or the generated grid is very wide | Measure source memory, grouping time, and the number of row and column combinations. Start with the [SQL-backed Pivot example](/blog/server-side-javascript-pivot-sql) if computation belongs on the server. |

Try changing the field configuration, drilling into cells, or opening a saved layout in the [full RevoGrid Pivot workspace](/demo/pivot). If you are building with React, continue with the [React Pivot walkthrough](/blog/react-pivot-table-large-datasets).

![RevoGrid Pivot workspace showing quarterly sales, grand totals, and the field configurator.](/blog/build-pivot-grid.webp)
