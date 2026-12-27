---
title: "Flexmonster Alternative: Test a Migration to RevoGrid Pivot"
description: "Compare Flexmonster and RevoGrid Pivot on saved reports, licensing and exports. Run a migration test that catches a $70 error and rejects an unmapped filter."
outline: deep
aside: true
editLink: false
lastUpdated: true
tags:
  - comparison
  - flexmonster
  - pivot
  - migration
head:
  - - meta
    - property: og:type
      content: website
  - - meta
    - property: og:image
      content: https://rv-grid.com/blog/flexmonster-alternative.png
  - - meta
    - property: og:image:alt
      content: Billing and delivery totals differ by $70 in each region but both add up to $240.
  - - meta
    - name: twitter:card
      content: summary_large_image
  - - meta
    - name: twitter:image
      content: https://rv-grid.com/blog/flexmonster-alternative.png
  - - meta
    - name: twitter:image:alt
      content: Billing and delivery totals differ by $70 in each region but both add up to $240.
---

<script setup>
import mapperUrl from './flexmonster-reconciliation.mjs?url&no-inline'
import CompareCta from './CompareCta.vue'
import FlexmonsterReconciliation from './FlexmonsterReconciliation.vue'
</script>

# Flexmonster alternative: can RevoGrid Pivot reproduce your report?

**Consider RevoGrid Pivot when your application already edits records in a grid and needs the same report calculation in the browser and a Node.js job.** Budget for translating saved reports, reconnecting data sources and refreshing summaries after edits.

If users just need to correct a record behind a total, try [Flexmonster editing](https://www.flexmonster.com/doc/component-wide-options/) in drill-through or flat view first. Your application can use [`datachanged`](https://www.flexmonster.com/api/datachanged/) to persist the edits. With a separate RevoGrid editor, validate the invoice, save it and refresh Pivot from the accepted records.

**Keep Flexmonster** if users need to reopen existing report files unchanged, or if your application depends on its chart controls, toolbar extensions or data connectors. A team with hundreds of saved layouts may spend more on conversion and testing than it saves on licenses.

We make RevoGrid. On December 27, 2026, we ran the same three invoices through Flexmonster 2.9.145 and RevoGrid Pivot 4.13.4 trial builds. We compared sums and averages, then tested what happens when the source report has a filter the example mapper cannot translate.

## What carried over in the migration?

| Report | Flexmonster result | RevoGrid Pivot after mapping |
| --- | --- | --- |
| Sum by billing region | North $190, South $50, total $240 | All three match |
| Average invoice by billing region | North $95, South $50, overall $80 | All three match |
| Sum mapped to delivery by mistake | The approved billing total is $240 | North $120, South $120, total $240. Two errors cancel out |
| Sum with a North-only filter | North $190, total $190 | The example stops before creating a report |

The last row is a limit of our mapper. A converter that silently drops the filter would add South’s $50 to the report. The third row is harder to catch because every invoice still contributes to the grand total.

## Try the pivot table migration demo

Finance reports sales by billing region. The old dataset called that field `Region`. The new system has two candidates, `billing` and `delivery`. Invoice B lists North as the billing region and South as the delivery region.

Choose **Run comparison** to load Pivot and see the two differences. Switch **Delivery region** to **Billing region**, then change **Sum** to **Average**. Select **Try a North-only Flexmonster filter** to see a blocked migration. Expand the configuration panel to see the filter and the missing target report. Clear the checkbox to resume.

<FlexmonsterReconciliation />

The **Approved** column contains fixed values we verified in the Flexmonster grid. **Pivot** runs RevoGrid Pivot in your browser. **Delta** is the Pivot result minus the approved amount.

- North accounts for invoices A ($120) and B ($70). South accounts for invoice C ($50). The correct regional sums are $190 and $50.
- Grouping by delivery moves invoice B to South. Each region now shows $120. All three invoices still contribute to the $240 total.
- The overall average is $240 ÷ 3 = $80. Averaging North’s $95 and South’s $50 gives $72.50 because it gives each region equal weight, even though North has twice as many invoices.

## The same invoice report in both products

<figure class="pivot-example">
  <img src="/compare/flexmonster/flexmonster.webp" width="870" height="390" alt="Flexmonster trial grid with Region on rows and Total Sum of Amount showing North 190, South 50 and Grand Total 240" loading="lazy" decoding="async" />
  <figcaption>Flexmonster 2.9.145 with its toolbar and the original Region field. <a href="/compare/flexmonster/sum.json" download="sum.json">Download the saved sum slice</a>.</figcaption>
</figure>

<figure class="pivot-example">
  <img src="/compare/flexmonster/revogrid.webp" width="506" height="167" alt="RevoGrid Pivot displays billing and Invoice amount with the same regional values and grand total" loading="lazy" decoding="async" />
  <figcaption>RevoGrid Pivot 4.13.4 after importing the mapped report into the grid plugin. The row header now reads billing. The measure label comes from the mapper.</figcaption>
</figure>

The screenshots show the two grids. The interactive comparison above uses a small HTML table to display the headless Pivot results alongside the saved reference values. It does not embed Flexmonster or recreate its toolbar.

## How do I migrate a saved Flexmonster report?

Start with a copy of the [Flexmonster report object](https://www.flexmonster.com/api/report-object/). Keep the original for rollback. Extract the [slice](https://www.flexmonster.com/api/slice-object/) with [getReport()](https://www.flexmonster.com/api/getreport/) and review the field names with the report owner. Never send a complete production report containing connection details to a public demo.

### Capture the source report

A [report object](https://www.flexmonster.com/api/report-object/) includes more than the field layout. The slice tells you which fields to group and aggregate. Keep the data source mapping, number formats, conditional formatting and chart settings in your migration inventory too.

To recreate the reference, use the following local JSON report in a Flexmonster instance. For the second check, change `sum` to [`average`](https://www.flexmonster.com/doc/aggregation-functions/) and run the code again.

```js
pivot.setReport({
  dataSource: {
    data: [
      { Region: 'North', Amount: 120 },
      { Region: 'North', Amount: 70 },
      { Region: 'South', Amount: 50 },
    ],
  },
  slice: {
    rows: [{ uniqueName: 'Region' }],
    columns: [{ uniqueName: '[Measures]' }],
    measures: [{ uniqueName: 'Amount', aggregation: 'sum' }],
  },
});
```

Wait for the report to finish rendering before calling `pivot.getReport().slice`. In this example the order of the three source records corresponds to invoices A, B and C. In production, retain stable invoice IDs so you can compare group membership after sorting or filtering.

### Map fields by business meaning

The report owner needs to confirm whether “Region” means where the customer pays or where the shipment goes. Both target fields contain valid region names.

| Flexmonster input | RevoGrid Pivot report | Check |
| --- | --- | --- |
| Row field `Region` | Field ID `Region`, source property `billing`, rows `['Region']` | Invoice B belongs to North. |
| Column marker `[Measures]` | Empty column dimensions and one entry in `measures` | The report has a single value column. |
| Measure `Amount` | Field ID `Amount`, source property `amount` | Use one row per invoice with a numeric amount in dollars. |
| `sum` or `average` | Aggregator `sum` or `avg` | Compare the total and each region separately. |

The example accepts exactly one Region row, the `[Measures]` marker and a single Amount measure. It rejects extra fields, filters, formulas and unrecognized options inside the slice. It cannot inspect settings outside the slice. Keep the original report available while you review those separately.

### Run the migration check in Node.js

Use Node.js 24.13 or later in an empty directory. Download <a :href="mapperUrl" download="flexmonster-reconciliation.mjs">flexmonster-reconciliation.mjs</a> and the three slices captured with `getReport()` into that directory. The module includes the three target invoices and approved amounts.

- <a href="/compare/flexmonster/sum.json" download="sum.json">sum.json</a> groups the invoices by Region.
- <a href="/compare/flexmonster/average.json" download="average.json">average.json</a> changes only the aggregation.
- <a href="/compare/flexmonster/filtered.json" download="filtered.json">filtered.json</a> restricts Region to North.

Create a file named `.npmrc` in that directory with this line. It points npm to the [public trial registry](/trial) for RevoGrid packages in this project.

```ini
@revolist:registry=https://trial.rv-grid.com
```

Install the trial versions used for the check. The aliases let the example use the same import names as the licensed packages.

```bash
npm install @revolist/revogrid@4.35.0 \
  @revolist/revogrid-pro@npm:@revolist/rv-pro-trial@4.13.4 \
  @revolist/pivot@npm:@revolist/pivot-trial@4.13.4
```

Save this as `check.mjs`. It exits with code 1 for mismatched results and code 2 if the report cannot run.

```js
import { readFile } from 'node:fs/promises';
import { reconcileSlice } from './flexmonster-reconciliation.mjs';

const [, , file, region = 'billing'] = process.argv;
try {
  const slice = JSON.parse(await readFile(file, 'utf8'));
  const rows = await reconcileSlice(slice, region);
  console.table(rows);
  if (rows.some(row => row.delta !== 0)) process.exitCode = 1;
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
```

Run these commands individually. The last two deliberately fail.

| Command | Expected result |
| --- | --- |
| `node check.mjs sum.json` | All three deltas are zero |
| `node check.mjs average.json` | The overall average is $80 |
| `node check.mjs sum.json delivery` | North −$70, South +$70, total $0 difference |
| `node check.mjs filtered.json` | The mapper stops at `rows[0].filter` |

`reconcileSlice` calls `mapInvoiceSlice`, then passes the report and invoices to [`createPivotController`](/blog/headless-pivot-nodejs) from `@revolist/pivot/headless`. After the refresh commits, it reads the regions from `model.source` and the grand total from `model.pinnedBottomSource`. For another dataset, pass the target records and an independent set of approved values as the third argument. This example adds a $10 West invoice. Run it in the same directory as `check.mjs`.

```js
import { invoices, invoiceSlice, reconcileSlice } from './flexmonster-reconciliation.mjs';

const rows = await reconcileSlice(invoiceSlice('sum'), 'billing', {
  source: [...invoices, { id: 'D', billing: 'West', delivery: 'West', amount: 10 }],
  approved: { North: 190, South: 50, West: 10, Total: 250 },
});
console.table(rows);
```

All four deltas should be zero. Supply the reference for the chosen aggregation, including a grand total under the reserved key `Total`. Compare unrounded amounts in the same units. The sample uses exact equality for whole-dollar results. For fractional averages, agree on precision with the report owner before comparing.

### What should happen to an unsupported filter?

The saved filter contains `region.[north]`. Confirm which target field and value represent that member. Translate the filter explicitly and test that only A and B contribute to the $190 total. Until that works, keep the filtered report in Flexmonster. Deleting the filter to make the converter succeed changes the answer.

For a supported slice, an application that already has a Flexmonster instance called `pivot` and a RevoGrid `PivotPlugin` instance called `plugin` can apply the [portable report](https://pro.rv-grid.com/guides/pivot/concepts/report-specifications/) to a grid loaded with the target invoices.

```js
import { mapInvoiceSlice } from './flexmonster-reconciliation.mjs';

const report = mapInvoiceSlice(pivot.getReport().slice, 'billing');
const applied = await plugin.importPivotReport(report);
if (!applied) throw new Error('Pivot did not apply the report');
```

## Flexmonster vs. RevoGrid Pivot beyond the numbers

| Decision | Flexmonster | RevoGrid Pivot |
| --- | --- | --- |
| Saved layouts | Retain the [native save and restore flow](https://www.flexmonster.com/doc/save-and-restore-report/). | Store a [versioned target report](https://pro.rv-grid.com/guides/pivot/concepts/report-persistence/) alongside the original. Your app owns the conversion and persistence. |
| Remote data | Check whether you rely on [SSAS, MongoDB or Elasticsearch](https://www.flexmonster.com/technical-specifications/). Reuse an existing [custom data source API](https://www.flexmonster.com/doc/introduction-to-custom-data-source-api/) integration. | Implement or adapt the [server-side Pivot contract](/blog/server-side-javascript-pivot-sql). Check full-report totals across pages. |
| Report interaction | Keep the built-in pivot charts, toolbar actions and cell customizations. | Rebuild custom actions and renderers. Test keyboard focus from a summary back to the source records. |
| Exports | Keep [direct PDF export](https://www.flexmonster.com/doc/export-report/) if users rely on it. | [Local CSV and XLSX exports](https://pro.rv-grid.com/guides/pivot/concepts/exporting-reports/) cover loaded results. A complete remote export requires backend support and retains filters. |
| Scheduled reports | Inventory the jobs and exports your installation uses. | Run [headless Pivot in Node.js](/blog/headless-pivot-nodejs) and compare numeric values in the resulting workbook. |

We tested the local figures above. Server parity, exports, keyboard behavior and the cost of rewriting custom UI need a separate trial with your own reports.

## Is RevoGrid Pivot a free Flexmonster alternative?

No. The MIT license covers RevoGrid Core. You can evaluate Pivot with a [free trial](/trial), and production use requires [Pro Advanced or Enterprise](/pricing). Advanced is priced per developer. [Flexmonster](https://www.flexmonster.com/pivot-table-editions-and-pricing/) allows unlimited developers and distinguishes internal use, multi-tenant SaaS and OEM distribution. For one internal project, the published annual prices we checked in December 2026 were [$499 per developer for Pro Advanced](/pricing) and [$799 for a Flexmonster Single Corporate License with standard support](https://www.flexmonster.com/scl-pricing/). Two Advanced seats cost $998. The $799 option is for employees of one company. Get the applicable SaaS or OEM terms for customer-facing software, then include migration work and support in the comparison.

If your budget excludes a paid component, review the open-source options in the [JavaScript pivot table comparison](/blog/best-js-pivot-in-2026).

## Try the same data in the Pivot configurator

You can check the field mapping without writing code. The upload demo reads invoice data. It does not convert Flexmonster report JSON.

1. Expand **Inspect the three invoices** in the [comparison above](#Try-the-pivot-table-migration-demo) and download the CSV.
2. Open [Pivot Your Data](/demo/pivot-import), choose `invoices.csv` and select **Start empty** after reviewing the three rows.
3. In **Build your pivot**, use the **+** beside **Rows** to add `billing`. Add `amount` to **Values** and check that it uses **Sum**.
4. Replace `billing` with `delivery` in Rows. North and South should each show $120 while the grand total stays at $240.

<figure class="pivot-example">
  <img src="/compare/flexmonster/configurator.webp" width="984" height="923" alt="Pivot Your Data with billing in Rows and amount in Values, showing North 190 and South 50" loading="lazy" decoding="async" />
  <figcaption>The downloaded CSV in the <a href="/demo/pivot-import">Pivot field builder</a>. Only the grouping field changes between the two runs.</figcaption>
</figure>

## Decide with one saved report

Start with an unfiltered sum or average the sample mapper accepts. For a report with a filter or calculated measure, implement each missing rule and add a reference test before handing it to users. If a rule cannot be translated, keep that report in Flexmonster. Then check an export someone uses every month. Run both versions against the same frozen records under the same user permissions. Compare the contributing invoice IDs as well as the numbers. Keep the existing report available until its owner can reopen the migrated layout, drill into a disputed amount and reproduce the export.

<CompareCta primary-label="Try RevoGrid Pivot" secondary-href="/pivot/" secondary-label="Explore Pivot examples" />

<style scoped>
.pivot-example { margin: 20px 0; }
.pivot-example img { width: 100%; height: auto; border: 1px solid var(--vp-c-divider); border-radius: 8px; }
.pivot-example figcaption { margin-top: 8px; color: var(--vp-c-text-2); font-size: .875rem; line-height: 1.5; }
</style>
