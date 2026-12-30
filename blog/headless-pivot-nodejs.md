---
title: "Export a Pivot Table to CSV and Excel in Node.js"
description: "Build a headless Pivot table in Node.js, calculate regional sales, and export CSV, Excel or HTML. Try the report and download its output in the article."
excerpt: "Four orders become a regional sales report. Run the same calculation in a Node job, a downloadable workbook, and a custom report preview."
cardTitle: "Run Pivot reports without a browser"
date: 2026-11-27
dateModified: 2026-12-26
author: RevoGrid Team
category: Pivot
publicationOrder: 10
tags:
  - Pivot Table
  - Node.js
  - Headless
  - Export
image: /blog/tutorial-covers/headless-pivot-nodejs.webp
imageAlt: "Regional sales export showing four source orders, sales of 70.00 and an average order of 17.50."
outline: deep
head:
  - - link
    - rel: canonical
      href: https://rv-grid.com/blog/headless-pivot-nodejs
---

<script setup>
import ReportExport from './headless-pivot-nodejs/ReportExport.vue'
</script>

# Export a Pivot table to CSV and Excel in Node.js

The sales team wants the same regional totals in its dashboard and its Friday spreadsheet. If you calculate them twice, one small decision can change the answer. North has one order worth 10. South has three worth 20 each. Give both regions equal weight and you get an average order of 15. Read all four orders and you get 17.50.

A headless Pivot controller lets both outputs use the same calculation. It groups the orders, calculates the grand total, and exposes a result you can render as a table or write to a file. Here’s the report you’ll build.

![Regional sales export showing four source orders, sales of 70.00 and an average order of 17.50.](/blog/tutorial-covers/headless-pivot-nodejs.webp)

## Try the report and download a file

Choose **South** to run the report on three orders. The sales total becomes 60 and the average becomes 20. Download the workbook, switch back to **All regions**, and download a CSV. Both files include the grand total from the run you selected.

<ReportExport />

::: info Note
The preview runs the headless controller in your browser. The Node job below uses the same report definition and orders, then writes the output to disk. Select **JSON** to inspect the saved report layout, or **HTML** for a table you can print.
:::

## Run a complete reporting job

Clone the [documentation repository](https://github.com/revolist/revogrid-docs/tree/main/examples/pivot-workflows) and run the job with Node 24.13 or later:

```bash
git clone https://github.com/revolist/revogrid-docs.git
cd revogrid-docs/examples/pivot-workflows
npm ci
npm run headless
```

The program creates four files in its local `output` directory:

| File | Contents |
| --- | --- |
| `sales.csv` | The committed report in CSV form |
| `sales.xlsx` | The committed report as an XLSX workbook |
| `sales.html` | An HTML table suitable for a host print workflow |
| `report.json` | The portable report definition for later restoration |

The companion project pins the trial packages. For a licensed deployment, replace those aliases using the [installation guide](https://pro.rv-grid.com/guides/installation/).

## Define a report independently of the interface

The fixture has one North order worth 10 and three South orders worth 20 each:

```js
const source = [
  { region: 'North', sales: 10 },
  { region: 'South', sales: 20 },
  { region: 'South', sales: 20 },
  { region: 'South', sales: 20 },
];
```

The report uses a stable field ID for each input and a separate ID for each measure:

```js
const report = {
  kind: 'revogrid:pivot.report',
  version: 1,
  aggregationSemantics: 'local',
  fields: [
    { id: 'region', sourceProp: 'region' },
    { id: 'sales', sourceProp: 'sales' },
  ],
  rows: ['region'],
  columns: [],
  filters: [],
  measures: [
    { id: 'sales-total', fieldId: 'sales', aggregator: 'sum', label: 'Sales' },
    { id: 'order-average', fieldId: 'sales', aggregator: 'avg', label: 'Average order' },
  ],
  totals: { grandTotal: true },
};
```

`version: 1` refers to the portable report schema. The report stores the layout and measure definitions, and the caller supplies the source records.

`aggregationSemantics: 'local'` records where the aggregation runs. If you later move the report to SQL, check how the database handles counts, missing values, and numeric precision before comparing the two outputs.

## Execute first, then inspect the committed model

Controller construction starts idle by default. Explicitly refresh and handle the operation's outcome:

```js
import { createPivotController } from '@revolist/pivot/headless';

const controller = createPivotController({ report, source });
try {
  const outcome = await controller.refresh();
  if (outcome.status !== 'committed') {
    throw new Error(JSON.stringify(outcome));
  }

  const snapshot = controller.getSnapshot();
  const { columns, source: rows, pinnedBottomSource } = snapshot.view.model;
  process.stdout.write(JSON.stringify({ columns, rows, pinnedBottomSource }, null, 2));
} finally {
  controller.dispose();
}
```

The body contains North and South. The grand total belongs to `pinnedBottomSource`; it is not an ordinary input row.

| Output | Sales | Average order |
| --- | ---: | ---: |
| North | 10 | 10 |
| South | 60 | 20 |
| **Grand total** | **70** | **17.5** |

All four orders count toward the grand-total average, so the result is `70 / 4 = 17.5`. Averaging the two regional averages would give 15 because it would give North and South equal weight. The example checks for 17.5 before writing the exports.

All four order amounts are numbers. If you also accept blank amounts, decide whether a blank represents an unknown price or a zero-value order before passing the records to Pivot. That choice changes the denominator.

## Use the generated columns to read values

Pivot creates output properties for its analytical coordinates. Avoid assuming that a source field named `sales` remains `row.sales` in the result.

The example flattens the generated column tree, resolves the expected labeled output, and reads `row[column.prop]`. Its labels are unique within this small report. A general custom interface should use the supported model metadata and stable report identities rather than making display labels its persistent key.

Likewise, consume `snapshot.view.model` as a committed result. Do not mix its columns with a row array from an earlier execution. The [controller reference](https://pro.rv-grid.com/guides/pivot/concepts/headless-controller/) explains committed and pending state for interfaces that allow users to change reports while work is running.

## Export through the same controller

After the successful refresh, the export methods use the committed view:

```js
import { mkdir, writeFile } from 'node:fs/promises';

await mkdir('output', { recursive: true });
await writeFile('output/sales.csv', controller.exportCsv());
await writeFile('output/sales.xlsx', controller.exportXlsx());
await writeFile('output/sales.html', controller.buildPrintTable());
await writeFile('output/report.json', controller.exportReportJson());
```

CSV is returned as text; XLSX is returned as a byte array. Pass the CSV string straight to `writeFile` and write the XLSX bytes without a text encoding. Keep these calls inside the successful refresh branch, before the controller is disposed.

The local export contains both regions and the grand total. For a remote, paged report, the browser may hold only the first page. Exporting that view can silently leave other regions out of the workbook. Use the separate [complete server report contract](https://pro.rv-grid.com/guides/pivot/server-side/complete-export/) when all filtered groups must be included.

## Handle a failed report refresh

A controller may retain the prior committed view when a later operation fails. That is useful for an interactive UI, but a background job must not interpret the retained data as a successful replacement.

The runnable example configures explicit bounds:

```js
const controller = createPivotController({
  report,
  source,
  resourceLimits: {
    maxSourceSlots: 100,
    maxExportDataCells: 1000,
    maxExportUtf8Bytes: 100_000,
    maxWorkbookXmlBytes: 200_000,
  },
});
```

It then attempts to replace the source with 101 records. The check verifies that the operation is refused, the committed revision and view stay unchanged, and replacing the source with the original four records succeeds again.

For a scheduled export, inspect every operation outcome before writing the new file or marking the job complete. Also catch synchronous validation and export exceptions; not every refusal arrives as a failed asynchronous outcome. These limits bound admitted work and output. They are not a substitute for a job timeout or a process-level memory limit.

## Restore a saved report definition

`exportReportJson()` serializes the report definition. The public parser restores that definition:

```js
import { parsePivotReport } from '@revolist/pivot/headless';

const restored = parsePivotReport(savedJson);
const next = createPivotController({ report: restored, source: authorizedRows });
```

The application still resolves the authorized source and any runtime bindings. A saved report is not permission to access a field, tenant or database. Store your application's dataset version or job watermark separately when the output needs an audit trail.

If a report comes from an untrusted user, apply your field and operation policy as well as parser validation. A structurally valid report can still request work that your product should not expose.

### Restore an opt-in V2 report

The runnable job above uses V1. For a local report that needs [exact calendar comparisons](/blog/javascript-pivot-calculations#Compare-exact-calendar-months-when-data-has-gaps), round-trip a V2 definition explicitly:

```js
import { createPivotController, parsePivotReport } from '@revolist/pivot/headless';

const report = parsePivotReport(savedJson, { version: 2 });
const controller = createPivotController({
  reportVersion: 2,
  report,
  source: authorizedRows,
});
```

Use the same refresh and disposal steps as in the V1 job. Persist the V2 JSON through your application's storage. The library's saved-report envelope helpers accept V1. Match the reader and writer versions when restoring a report. See the [portable report guide](https://pro.rv-grid.com/guides/pivot/concepts/report-specifications/).

## Where headless Pivot fits

| Need | Appropriate integration |
| --- | --- |
| A local Node job that aggregates already authorized records | Headless controller with local source |
| A custom analytical interface without the grid element | Headless controller with application rendering |
| An interactive RevoGrid Pivot already on a page | Existing Pivot plugin and its authoring controller |
| A warehouse report over data that should remain in the database | Server adapter and backend aggregation |

The Node job can run on a schedule without opening a browser. It still loads the source orders into process memory. If the orders already live in a warehouse and exceed the worker’s memory budget, group them in the database and return the aggregated rows.

For weighted measures and sequence calculations, continue with [the numerical calculation walkthrough](/blog/javascript-pivot-calculations). For database-owned calculations, use [the working SQL Pivot endpoint](/blog/server-side-javascript-pivot-sql).
