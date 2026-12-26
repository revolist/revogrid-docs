---
title: 'Interactive Pivot Charts in JavaScript: From Summary to Source'
description: 'Build interactive JavaScript Pivot Charts with a real sales example. Drill from regions to products, inspect source orders, filter a linked report, and export chart data.'
date: 2026-10-16
dateModified: 2026-12-26
author: RevoGrid Team
category: Charts
tags:
  - JavaScript
  - Pivot
  - Charts
  - Dashboards
image: /blog/interactive-pivot-charts/overview.png
imageAlt: RevoGrid Pivot Charts showing monthly revenue by region above its Pivot table
featured: true
demoUrl: /demo/pivot-charts
outline: [2, 3]
head:
  - - link
    - rel: canonical
      href: https://rv-grid.com/blog/interactive-pivot-charts-javascript
---

<script setup>
import InteractivePivotCharts from './interactive-pivot-charts/InteractivePivotCharts.vue'
</script>

# Interactive Pivot Charts in JavaScript

Europe has the most revenue. That is useful to know—but the next question is usually **which products explain it, and which orders make up those numbers?**

An interactive Pivot Chart keeps that investigation connected. A Pivot table groups and sums the source records; the chart presents that result visually. Users can drill into a region, inspect a product, and reach the order lines behind a bar.

Try the live report below. Select a Europe bar or **Explore Europe** to see its products, then select **All regions** to return to the overview.

<ClientOnly>
  <InteractivePivotCharts label="Sales overview by region" />
  <template #fallback><p>Loading the interactive sales report…</p></template>
</ClientOnly>

## Start with a question, not a chart picker

Our example contains **18 fictional order lines** for chairs, desks, and lamps sold across three regions in January and February. Revenue is in USD. Each source row represents one order line; there are no subtotal rows mixed into the input.

| Region          |     January |    February |        Total |
| --------------- | ----------: | ----------: | -----------: |
| Europe          |     $31,000 |     $41,000 |      $72,000 |
| Americas        |     $27,000 |     $33,000 |      $60,000 |
| APAC            |     $19,000 |     $23,000 |      $42,000 |
| **All regions** | **$77,000** | **$97,000** | **$174,000** |

A grouped column chart compares the two months within each region. The table retains the exact amounts. We will follow three questions:

1. Which region contributes the most revenue?
2. What did Europe sell?
3. Which order produced Europe's February chair revenue?

## Follow the sales investigation

Each live preview starts at the step it illustrates and uses the same sales data. The [complete example source](#Complete-example-source) supplies the data and mounting code. For a larger retail dataset, open the [Pivot Charts dashboard](/demo/pivot-charts).

The buttons, breadcrumb text, and page layout are a small application shell. Aggregation, chart rendering, hierarchy drilling, linked refresh, the underlying-record dialog, and chart CSV export come from RevoGrid Pivot and Charts.

## 1. Define the Pivot behind the chart

For a JavaScript application with licensed or trial access configured, install the grid, Pro foundation, and Pivot package:

```sh
pnpm add @revolist/revogrid @revolist/revogrid-pro @revolist/pivot
```

Pivot and Pivot Charts are commercial features. Follow the [installation guide](https://pro.rv-grid.com/guides/installation-npm-trial/) for trial access, and use mutually compatible package versions.

The useful part of the configuration is its analytical structure:

```js
const pivotConfig = {
  dimensions: [
    { prop: 'region', name: 'Region' },
    { prop: 'product', name: 'Product' },
    { prop: 'month', name: 'Month' },
    { prop: 'revenue', name: 'Revenue (USD)' },
  ],
  rows: ['region', 'product'],
  columns: ['month'],
  values: [{ id: 'revenue', prop: 'revenue', aggregator: 'sum' }],
  collapsed: true,
  groupAggregations: true,
  totals: { grandTotal: true },
}
```

**Region → Product** defines the row hierarchy. Month creates the column groups, and SUM aggregates the order-line revenue. The table starts with collapsed regional groups; `groupAggregations: true` displays their aggregate values. The chart initially shows the immediate region members; its hierarchy allows drilling into their products.

In this compact dataset, `Jan` and `Feb` are category labels, not parsed dates. A report spanning multiple years should use an unambiguous year/month representation or configured date dimensions.

## 2. Mount a linked chart

Register the grid element, configure its plugins, and attach it to an existing container. Import the commercial styles once:

```js
import { defineCustomElements } from '@revolist/revogrid/loader'
import { PivotPlugin, PivotChartsPlugin, createPivotChartsRenderer } from '@revolist/pivot'
import '@revolist/revogrid-pro/styles.css'
import '@revolist/pivot/styles.css'

defineCustomElements()
await customElements.whenDefined('revo-grid')

const grid = document.createElement('revo-grid')
grid.style.height = '225px'
grid.theme = 'compact'
grid.hideAttribution = true
grid.source = sales
grid.pivot = pivotConfig
grid.pivotCharts = { renderer: createPivotChartsRenderer() }
grid.plugins = [PivotPlugin, PivotChartsPlugin]
document.querySelector('#report').append(grid)
```

Create the chart **after the first Pivot model commits**. The complete example below handles both the `pivot-model-changed` event and the case where that model is already ready. Once ready, the chart creation is:

```js
const plugins = await grid.getPlugins()
const charts = plugins.find(plugin => plugin instanceof PivotChartsPlugin)

const chart = await charts.createChart({
  container: document.querySelector('#revenue-chart'),
  chartType: 'groupedColumn',
  linked: true,
  totals: 'none',
  drillSyncMode: 'chart',
  underlyingRecords: true,
  interaction: { mode: 'drill' },
  presentation: {
    title: 'Revenue by region',
    yAxisTitle: 'Revenue (USD)',
    legendPosition: 'bottom',
    dataLabels: true,
  },
})
```

The chart uses an application-owned container with an explicit height. `linked: true` keeps it connected to the active Pivot. `totals: 'none'` prevents a grand-total bar from appearing alongside its own contributing regions.

`drillSyncMode: 'chart'` keeps chart drilling local: exploring Europe changes the chart's hierarchy scope while the Pivot table retains its layout. This is separate from being linked to report data and filters.

## 3. Drill from Europe into products

Clicking a regional bar reveals the next level of the row hierarchy. The Europe scope contains chairs, desks, and lamps, split into the same two months.

This preview opens at Europe. Select **All regions**, then choose a regional bar to drill into that region. The table stays at the regional level.

<ClientOnly>
  <InteractivePivotCharts label="Revenue by product in Europe" initial-region="Europe" />
</ClientOnly>

Europe's $72,000 is made up of $36,000 in chairs, $24,000 in desks, and $12,000 in lamps.

Chairs account for half of Europe's revenue. February contributes $20,000 of those chair sales. That is a much more useful explanation than simply naming the largest region.

The **Explore Europe** shortcut uses the same public drill API. It finds the real category by its semantic path rather than assuming a bar's screen position:

```js
await chart.resetDrill()
const dataset = await charts.getChartData({
  chartType: 'groupedColumn',
  scope: { rowPath: [] },
})
const europe = dataset.categories.find(
  category => category.path.length === 1 && category.path[0] === 'Europe',
)
if (europe && chart.canDrillDown(europe)) {
  await chart.drillDown(europe)
}
```

Use `chart.drillUp()` to move to the parent, or `chart.resetDrill()` to return to the root. Drilling requires a real next hierarchy level; a product at the leaf cannot reveal an invented deeper group.

## 4. Inspect the orders behind a bar

**Drill-down** moves between aggregate hierarchy levels. **Underlying records** shows the source rows contributing to one observation. They answer different questions.

Click or keyboard-focus Europe's February Chairs bar, then choose **View underlying records**. Hovering opens its tooltip; it does not enable the records action. The native dialog shows order `SO-102`, whose $20,000 revenue matches that bar.

<ClientOnly>
  <InteractivePivotCharts label="Source orders behind the sales chart" initial-region="Europe" />
</ClientOnly>

Here, `underlyingRecords: true` reuses Pivot's paginated drillthrough API. Built-in access requires a current linked chart without an independent chart query. For snapshots or independently queried charts, supply an explicit records provider. In server-backed applications, the server must supply authorized records; the chart cannot reconstruct them from totals.

## 5. Filter the report and keep the chart connected

The example's **February only** switch updates the Pivot member selection:

```js
grid.pivot = {
  ...pivotConfig,
  filterSelections: { month: ['Feb'] },
}
```

Both the report and its linked chart refresh. At the regional level, the remaining values are Europe **$41,000**, Americas **$33,000**, and APAC **$23,000**.

This preview starts with **February only** on and a grand total of **$97,000**. Turn it off to restore both months and the **$174,000** total.

<ClientOnly>
  <InteractivePivotCharts label="Sales report filtered to February" initial-february />
</ClientOnly>

For a fixed comparison, create a chart with `linked: false`. It captures the initial projected dataset and ignores subsequent Pivot changes. That snapshot is useful for comparison, but should not be presented as a live view of the current report.

## Export the view, and clean up

Export the chart's current view through the chart plugin:

```js
await charts.downloadChart(chart.id, {
  fileFormat: 'csv',
  fileName: 'sales-chart.csv',
})

// During application teardown:
chart.destroy()
grid.remove()
```

Chart CSV contains the current chart frame. Use the underlying-record workflow when you need the contributing orders.

Set the display format on the Pivot measure when the same value appears in the report and the chart. For example, a percentage change of `-0.72` with `format: { preset: 'percent' }` displays as `-72%` in the chart's labels and **View data** table. Keep the underlying calculation as a ratio.

For a server-paged report, supply a [Pivot Charts data provider](https://pro.rv-grid.com/guides/pivot-charts/server-data-and-performance/) when the chart needs values beyond the grid's loaded window. The provider returns a semantic chart frame for the authorized report scope. The complete filtered Pivot workbook uses [the separate report export](https://pro.rv-grid.com/guides/pivot/server-side/complete-export/).

## Preview a chart change before applying it

After mounting a linked chart, use `createPivotChartsAiActions` from `@revolist/pivot` with `AiAssistantPlugin` from `@revolist/revogrid-pro`. Your application chooses the chart IDs and settings the assistant can change, and supplies an authenticated interpreter endpoint. For example, “Switch to horizontal bars” can preview a new chart type. **Apply changes** updates the existing chart. The Pivot values stay the same for this presentation change.

The sales walkthrough above uses manual controls. The [Pivot Charts assistant guide](https://pro.rv-grid.com/guides/pivot-charts/ai-assistant/) shows the integration and a demo with fixed responses that you can try without connecting a model.

## Complete example source

The live previews use the following dataset and mounting module. The module uses TypeScript for checked public API types and mounts through the DOM. Call `await mountSalesExample(host)` with a connected container, then call the returned `destroy()` method when leaving the page. The Vue shell supplies the controls and handles mounting and cleanup.

::: details Order-line dataset
<<< @/blog/interactive-pivot-charts/sales.ts
:::

::: details Sales Pivot configuration
<<< @/blog/interactive-pivot-charts/pivotConfig.ts
:::

::: details Grid and chart mounting module
<<< @/blog/interactive-pivot-charts/mount.ts
:::

::: details Chart CSV helper
<<< @/blog/interactive-pivot-charts/csv.ts
:::

::: details Example shell and lifecycle (Vue)
<<< @/blog/interactive-pivot-charts/InteractivePivotCharts.vue
:::

For a broader report, try the [Pivot Charts dashboard](/demo/pivot-charts). Read [what a Pivot table does](/blog/what-is-pivot), explore [standalone JavaScript Charts](/blog/javascript-charts-for-dashboards), or follow the [React Pivot tutorial](/blog/react-pivot-table-large-datasets) for a larger application.
