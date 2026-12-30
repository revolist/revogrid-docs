---
title: Best JavaScript Reporting Libraries in 2027
description: "Compare 17 JavaScript reporting tools by drill-through, charts, report design, server requirements and scheduling. See PDF and Excel benchmarks up to 100,000 rows."
date: 2026-12-27
dateModified: 2026-12-30
author: RevoGrid Team
category: Pivot
cardTitle: JavaScript reporting libraries compared
excerpt: Compare 17 tools side by side for interactive dashboards, visual report design and scheduled reports. Try a billing example and inspect the generated files.
demoUrl: "#parcel-billing"
tags:
  - JavaScript reporting
  - Report designer
  - PDF
  - Embedded analytics
image: /blog/best-javascript-reporting-libraries.png
imageAlt: "The filtered Express charges total $81 while the full statement includes $156"
outline: deep
---

<script setup>
import pdfComparisonUrl from './best-javascript-reporting-libraries/compare-pdf.mjs?url&no-inline'
import pivotUrl from './best-javascript-reporting-libraries/parcel-pivot.mjs?url&no-inline'
import statementUrl from './best-javascript-reporting-libraries/statement.mjs?url&no-inline'
import FeatureComparison from './best-javascript-reporting-libraries/FeatureComparison.vue'
import ParcelReport from './best-javascript-reporting-libraries/ParcelReport.vue'
</script>

# Best JavaScript Reporting Libraries in 2027

**Best for interactive reports.** Start with [RevoGrid Pivot](#analytics) if the same calculations need to run in a browser and a Node.js job. If users already work in AG Grid, try its Enterprise pivot mode first.

**Best for visual design.** Try [ActiveReportsJS](#designers) for invoices with fixed positions, Stimulsoft Reports.JS for browser and server rendering, or Bold Reports for existing RDL templates.

**Best for automated reports.** Use [pdfmake or ExcelJS](#generators) when a developer owns the template. Choose jsreport if you also need a template library and a scheduler.

We make RevoGrid. The feature tables use product documentation and demos as of December 30, 2026. We also [benchmarked six libraries](#performance) with up to 100,000 rows and checked the files they produced.

## Compare 17 JavaScript reporting libraries and tools

[5 analytics tools](#analytics) · [7 report designers](#designers) · [5 code-based tools](#generators) · [Licensing for all 17](#free-editions-and-commercial-licenses)

A **✓** marks a built-in feature in the configuration shown. **Unverified** means we couldn't confirm support. Product names link to documentation.

### Interactive reports and dashboards {#analytics}

A customer asks why Express shipping cost **$81**. Can an analyst open the total, find the credit and save the view for next month? Compare how each tool handles that investigation and what the application has to build.

<FeatureComparison group="analytics" />

¹ For AG Grid, we propose an app-built detail view using the group, pivot column and active filters. We haven't verified a built-in equivalent.

**Drill-down or drill-through?** Try both with the [billing data](#parcel-billing) after applying the credit. In a pivot table, drilling down from Express to teams splits $81 into Retail ($36) and Wholesale ($45). Drilling through the Retail Express cell should reveal two shipments ($36 and $24) and one credit (−$24). Filtering by Retail alone also includes Ground, bringing the total to $64.50.

- **For self-service analysis**, try [Flexmonster's Field List](https://www.flexmonster.com/user-interface/) and calculated value editor. [Syncfusion](https://ej2.syncfusion.com/javascript/documentation/pivotview/drill-through) can open the source records from a chart point as well as a pivot cell.
- **For an embedded grid**, check that [RevoGrid's remote provider](https://pro.rv-grid.com/guides/pivot/concepts/drill-through/) can return the underlying records. In AG Grid, save [grid state](https://www.ag-grid.com/javascript-data-grid/grid-state/) and [chart models](https://www.ag-grid.com/javascript-data-grid/integrated-charts-api-save-restore-charts/) separately.
- **For a shared dashboard**, [Metabase guest embeds](https://www.metabase.com/docs/latest/embedding/guest-embedding) let viewers use filters the author exposes. Evaluate [modular embedding with SSO](https://www.metabase.com/docs/latest/embedding/modular-embedding) if viewers need to ask new questions or drill through to records.

**Try it with your own data.** Save a team-by-service report and add a new charge. Reopen the report and check the table, chart and source rows. A saved layout should pick up the new charge. An invoice you already sent should stay the same.

[Try linked pivot charts](/blog/interactive-pivot-charts-javascript) · [Compare nine JavaScript pivot tables](/blog/best-js-pivot-in-2026)

### Visual report designers {#designers}

All seven offer a browser editor. **ActiveReportsJS** and **Stimulsoft Reports.JS** can also render the report in the browser. The other five configurations below send work to a backend. That difference matters when you deploy a designer inside a customer portal.

<FeatureComparison group="designers" />

**Start with the template you have.** For a preprinted form, [ActiveReportsJS](#active) lets you position the address and control where overflow continues. For a template shared by a web preview and a Node.js batch, try [Stimulsoft](#stimulsoft). For existing RDL reports, test [Bold Reports](#bold) with your own parameters and subreports.

**Match the designer to your backend.** [Telerik Reporting](https://www.telerik.com/products/reporting/documentation/designing-reports/report-designer-tools/web-report-designer/overview) uses a dedicated ASP.NET REST service. [DevExpress Reporting](https://docs.devexpress.com/XtraReports/401256/web-reporting/knockout-reporting/report-designer/report-designer-integration-with-npm-yarn) pairs its JavaScript client with a .NET backend. [FastReport Online Designer](https://www.fast-report.com/products/online-designer) lists different controls for .NET and VCL. Check the target platform before choosing a chart or matrix.

For Python, [ReportBro](https://github.com/jobsta/reportbro-designer) pairs a JavaScript designer with a Python renderer. Its [grouping example](https://www.reportbro.com/doc/tutorial/5/table-grouping) shows how to repeat a heading for each group. To test a two-dimensional matrix, add a new service and check whether it creates a column automatically.

### Reports in code and scheduled delivery {#generators}

Choose **pdfmake** for documents that combine paragraphs and tables, **jsPDF with AutoTable** for wide tables, or **Puppeteer** for a page you already style with print CSS. **ExcelJS** builds workbooks with formulas. **jsreport** adds a template store, a render API and a scheduler.

<FeatureComparison group="generators" />

**Who runs the Friday report?** With a library, your app starts the job, fetches the data and handles retries. [jsreport](https://jsreport.net/learn/scheduling) can schedule a stored template. If the team already uses Metabase, check whether a [dashboard subscription](https://www.metabase.com/docs/latest/dashboards/subscriptions) covers the request.

Also check what the worker needs to run. [Flexmonster's server example](https://www.flexmonster.com/doc/export-report/) launches a browser with Puppeteer. The [RevoGrid Pivot example](#pivot) uses a Node.js module. Your application still schedules and delivers both reports.

## Free editions and commercial licenses {#free-editions-and-commercial-licenses}

For a customer portal, check who creates reports, who views them and where they run. A team of three developers serving 500 customers can face very different costs depending on whether the vendor counts developers, projects, domains or signed-in viewers.

### Analytics and embedded dashboards

| Product | Starting point | What changes the license decision |
| --- | --- | --- |
| [RevoGrid](/pro/feature-table) | MIT Core includes CSV. Pro Lite adds grid XLSX export. | Pivot requires [Pro Advanced](/pricing). Count front-end developers working on the integration. |
| [AG Grid](https://www.ag-grid.com/license-pricing/) | Community includes CSV. Enterprise adds pivoting and Excel export. | Integrated Charts requires the Enterprise Bundle. Check the terms for customer-facing apps. |
| [Flexmonster](https://www.flexmonster.com/pivot-table-editions-and-pricing/) | Project license with unlimited developers. SaaS Entry covers development. | Choose internal use, hosted SaaS or OEM distribution according to how customers access the product. |
| [Syncfusion PivotView](https://www.syncfusion.com/products/communitylicense) | Eligible teams can use Essential Studio under the Community License. | Check revenue, funding and headcount limits. Otherwise budget for a commercial license. |
| [Metabase](https://www.metabase.com/articles/is-metabase-embedding-free) | The open-source edition supports branded guest embeds. | SSO embedding requires Pro or Enterprise. Include authenticated viewers in the estimate. |

{tabindex="0" aria-label="Licensing for five analytics tools"}

### Report designers

| Designer | License basis | What to check before rollout |
| --- | --- | --- |
| [ActiveReportsJS](https://developer.mescius.com/activereportsjs/licensing) | Deployment keys tied to hostnames or domains | Budget separately for client and server execution unless you have unlimited domains. |
| [Stimulsoft Reports.JS](https://www.stimulsoft.com/en/online-store) | Commercial plans by developer count | Review [redistribution terms](https://www.stimulsoft.com/licenses/DLA-License.pdf) if customers will design their own reports. |
| [Bold Reports](https://www.boldreports.com/community-license/) | Community covers one app for eligible teams under $1M annual gross revenue, with up to five developers and ten employees. | Kubernetes and autoscaling require a paid plan. |
| [Telerik Reporting](https://www.telerik.com/faqs/reporting/how-do-telerik-reporting-licenses-work) | Per developer | Include developers designing reports and those integrating viewers. Check [distribution terms](https://www.telerik.com/purchase/license-agreement/reporting-dlw-s) for the embedded designer. |
| [DevExpress Reporting](https://www.devexpress.com/subscriptions/reporting/web/) | Reporting subscription per developer | Check existing subscriptions for the web report designer before buying additional seats. |
| [FastReport Online Designer](https://www.fast-report.com/products/online-designer) | Standalone purchase or included in Ultimate .NET and Ultimate VCL | Match the designer to the reporting engine you already deploy. |
| [ReportBro](https://www.reportbro.com/pricing/index) | AGPLv3 or commercial | Review the commercial option if you need to keep application code proprietary. |

{tabindex="0" aria-label="Licensing for seven report designers"}

### PDF, Excel and scheduling tools

| Tool | License or free allowance | What to budget for |
| --- | --- | --- |
| [pdfmake](https://github.com/bpampuch/pdfmake/blob/master/LICENSE) | MIT | Check redistribution rights for any fonts you embed. |
| [jsPDF](https://github.com/parallax/jsPDF) + [AutoTable](https://github.com/simonbengtsson/jsPDF-AutoTable) | Both MIT | Allow development time for custom headers, footers and page breaks. |
| [Puppeteer](https://github.com/puppeteer/puppeteer) | Apache 2.0 | Size the browser workers for simultaneous print jobs. |
| [jsreport](https://jsreport.net/learn/faq) | Up to five stored templates on the self-hosted free plan | A sixth stored template exceeds the limit. Complete templates submitted inline to the API don't count. |
| [ExcelJS](https://github.com/exceljs/exceljs) | MIT | Test workbook memory use and whether the Node.js streaming writer fits your template. |

{tabindex="0" aria-label="Licensing for five code-based reporting tools"}

## How to test a reporting library before buying

Use the same eight records for each trial. In the [billing demo](#parcel-billing), apply the credit, leave **All** selected and download the CSV. Ask the person who will maintain the report to try the tasks that matter to your team.

| Task | What to check |
| --- | --- |
| Add a measure | Divide the $156 net bill by seven shipments. The credit reduces revenue but adds no shipment. The average should be $22.29. |
| Investigate a subtotal | Filter to Express and open Retail. Only S-201, S-204 and C-204 explain the $36 total. |
| Share a saved view | Open it as a second user. Check the fields, filters and chart, then confirm that the detail rows respect that user's access. |
| Change the template | Ask a report author to add a tracking barcode and a long address. Check the continuation page and record whether a developer had to intervene. |
| Repeat a scheduled run | Retry a failed job for the same billing period. Check that the recipient receives one statement and can retrieve that version after rates change. |

{tabindex="0" aria-label="Reporting library evaluation checklist"}

## Invoice and statement designer examples

For SQL data, plan a server endpoint even when the browser renders the report. Stimulsoft provides a [Node.js adapter example](https://www.stimulsoft.com/en/samples/reports-js/nodejs/starting-sql-adapters-from-the-http-server).

### ActiveReportsJS for forms with fixed positions {#active}

Choose a fixed layout when the address must line up with a window envelope on every invoice. [ActiveReportsJS](https://developer.mescius.com/activereportsjs) embeds the designer and viewer in a browser. Its [fixed page layout](https://developer.mescius.com/activereportsjs/docs/ReportAuthorGuide/report-configuration/Report-Layouts) lets authors reserve a region for data and specify where overflow continues.

<figure class="report-example">
  <img src="/blog/reporting-libraries/activereportsjs.webp" width="1051" height="685" loading="lazy" decoding="async" alt="ActiveReportsJS invoice designer with address expressions, page dimensions and margins" />
  <figcaption>The invoice author can position the address fields against the page grid. <a href="https://developer.mescius.com/activereportsjs/demos/Reports/Invoice">Open the invoice and choose Edit in Designer →</a></figcaption>
</figure>

Try the longest customer name and enough shipments to force a continuation page. Print at actual size. If the address shifts, you'll catch the problem before a customer does. Include staging and production hosts when reviewing [deployment keys](https://developer.mescius.com/activereportsjs/licensing).

### Bold Reports for existing RDL files {#bold}

The [JavaScript report designer](https://help.boldreports.com/embedded-reporting/javascript-reporting/report-designer/designer-guide/) edits RDL reports. Its [service configuration](https://help.boldreports.com/embedded-reporting/faq/difference-between-report-service-url-and-report-server-url/) distinguishes the Web API that processes requests from the report server that stores reports.

<figure class="report-example">
  <img src="/blog/reporting-libraries/bold-reports.webp" width="1185" height="740" loading="lazy" decoding="async" alt="Bold Reports viewer on page one of a two-page order invoice with shipping details and product lines" />
  <figcaption>Use the page controls to check where a long order continues. <a href="https://demos.boldreports.com/javascript/#/report-viewer/invoice/">Open the Bold Reports invoice →</a></figcaption>
</figure>

If you already run Bold Reports Report Server, reuse its built-in processing endpoints for the viewer and designer. If your templates live on SSRS, configure a Bold Reports Web API for processing and point the server URL at SSRS. Run the same parameter set through the original system and the new viewer. Compare page count, subreport totals, missing images and expression results. Check [community license eligibility](https://www.boldreports.com/community-license/) before assuming a free deployment.

### Stimulsoft Reports.JS for browser previews and Node.js batches {#stimulsoft}

[Stimulsoft Reports.JS](https://www.stimulsoft.com/en/products/reports-js) supplies report design, viewing and export tools and supports [rendering a PDF in Node.js](https://www.stimulsoft.com/en/samples/reports-js/nodejs/exporting-a-report-to-pdf). You can use one template for a browser preview and a nightly batch job.

<figure class="report-example">
  <img src="/blog/reporting-libraries/stimulsoft.webp" width="1170" height="775" loading="lazy" decoding="async" alt="Stimulsoft Reports.JS billing statement with invoices, payments and a running balance" />
  <figcaption>The billing statement puts payments and invoices in the same ledger. <a href="https://demo.stimulsoft.com/#Js/BillingStatement">Open the Stimulsoft statement →</a></figcaption>
</figure>

Run the worker with the actual container fonts and locale. Check the last line on each page against the browser preview. Review the [developer licensing options](https://www.stimulsoft.com/en/online-store) with the team that will maintain those jobs.

## PDF and Excel template examples

### jsPDF AutoTable vs Puppeteer vs pdfmake {#pdf-options}

AutoTable can split a wide table with `horizontalPageBreak` and repeat a reference column with `horizontalPageBreakRepeat`. For a long document with several sections, [pdfmake](https://pdfmake.github.io/docs/0.3/document-definition-object/tables/) handles repeating table headers and flowing text.

Puppeteer prints the HTML you give it. A virtualized grid may have only a few dozen rows in the DOM. Build a print page from the full dataset before calling `page.pdf()`. For scheduled delivery, [jsreport's Chrome PDF recipe](https://jsreport.net/learn/chrome-pdf) adds browser rendering to a reporting service. Test duplicate jobs before enabling email delivery.

### ExcelJS for a workbook with formulas and multiple sheets {#excel}

In the [ExcelJS sample](/benchmarks/reporting-exports/exceljs.xlsx), each formula sums charges for one team and service. The [grid exports](#xlsx-test) already contain the answers. Sending just the summary keeps the shipment details out of the workbook.

[ExcelJS](https://github.com/exceljs/exceljs) lets you set cell types, formulas and cached results. Write amounts as numbers and apply a currency format when working in dollars. A text value such as `"$36.00"` can disappear from a sum. The [streaming writer](https://github.com/exceljs/exceljs#streaming-io) runs in Node.js. Browser exports keep the workbook in memory. For editing inside your app, try the [RevoGrid workbook](/excel-data-grid).

## How fast can JavaScript libraries generate a report? {#performance}

We timed **rows in memory to a finished file**. We ran one warm-up, then took the median of five exports for the [two grids in Chromium](#excel-speed) and three for the other tables.

### PDF generation time {#pdf-speed}

Each PDF lists every input row in a four-column A4 table, repeats the headings on each page and ends with one balance.

| PDF library | 1,000 rows | 10,000 rows | 100,000 rows | Range at 100,000 |
| --- | ---: | ---: | ---: | ---: |
| jsPDF + AutoTable | 116 ms | 855 ms | 10.67 s | 9.58 s to 11.48 s |
| pdfmake | 140 ms | 860 ms | 18.48 s | 8.15 s to 26.64 s |
| Puppeteer¹ | 89 ms | 1.07 s | 11.51 s | 11.47 s to 11.87 s |

{tabindex="0" aria-label="PDF generation times"}

At 10,000 rows, AutoTable and pdfmake finished just **5 ms apart**. At 100,000 rows, AutoTable's median was **10.67 seconds** and pdfmake's was **18.48 seconds**. Their ranges overlap. The fastest pdfmake run took 8.15 seconds.

¹ **Puppeteer at 100,000 rows** used ten 10,000-row sections. The single-table attempt didn't produce a verified file. We printed each section in Chromium, then combined them with pdf-lib into one 2,710-page PDF. In the median run, HTML preparation took 439 ms, printing and receiving the PDFs took 9.98 s, and page setup and merging took 1.10 s. We disabled PDF tagging for the timing runs. The [downloadable Puppeteer example](#pdf-test) includes accessibility tags.

### Excel generation time in Chromium {#excel-speed}

At 100,000 rows, **RevoGrid Pivot took 223.4 ms** to produce the Excel file and **AG Grid took 374.3 ms**. Pivot used **40% less time** overall. Writing the workbook took 61.6 ms for Pivot and 195.4 ms for AG Grid.

We tested **RevoGrid Pivot 4.13.8** and **AG Grid Enterprise 37.0.0** in Chromium 151. Both grouped by team, summed cents by service, included row and column grand totals and returned uncompressed XLSX files.

| Input rows | Grid | Prepare | Write XLSX | Total | File size |
| ---: | --- | ---: | ---: | ---: | ---: |
| 1,000 | Pivot 4.13.8 | 18.9 ms | 2.4 ms | **21.2 ms** | 59 kB |
| 1,000 | AG Grid | 89.2 ms | 17.7 ms | **106.9 ms** | 90 kB |
| 10,000 | Pivot 4.13.8 | 35.2 ms | 8.6 ms | **44.3 ms** | 563 kB |
| 10,000 | AG Grid | 97.6 ms | 36.6 ms | **133.1 ms** | 759 kB |
| 100,000 | Pivot 4.13.8 | 160.5 ms | 61.6 ms | **223.4 ms** | 5,740 kB |
| 100,000 | AG Grid | 180.2 ms | 195.4 ms | **374.3 ms** | 7,616 kB |

{tabindex="0" aria-label="Grid Excel exports in Chromium"}

Each column shows its own median of five runs. At 100,000 rows, total time ranged from **218.9 to 234.2 ms** for Pivot and **363.5 to 440.6 ms** for AG Grid. We verified all 50,000 amounts, 25,000 team totals, both service totals and the **$1,950,000** grand total in each of those files.

Preparation includes setup and grouping. It ends when the headless Pivot controller finishes its refresh or AG Grid returns from `createGrid()` on the page. Writing includes any work the grid defers until export.

Pivot kept column collapse enabled. With one column field and one measure, there were no multi-column groups to collapse. The test did not include drill-down, which would trigger Pivot to build its row hierarchy index.

[Download the 30 Chromium timings and build details](/benchmarks/reporting-exports/grid-timings.json) · [Run the grid comparison](https://github.com/revolist/revogrid-docs/tree/main/examples/reporting-exports#compare-both-grids-in-chromium)

### Excel generation time for the original examples

The [downloadable examples](#xlsx-test) use Pivot 4.13.4 in Node.js with compression enabled. The first three cases export a summary. The fourth adds a second sheet containing every source row and a formula for each summary amount.

| XLSX export | 1,000 rows | 10,000 rows | 100,000 rows | Range at 100,000 |
| --- | ---: | ---: | ---: | ---: |
| RevoGrid Pivot 4.13.4 (Node.js) | 17 ms | 126 ms | 937 ms | 915 ms to 1.06 s |
| AG Grid Enterprise 37.0.0 (Chromium) | 98 ms | 124 ms | 338 ms | 334 ms to 341 ms |
| ExcelJS summary | 17 ms | 53 ms | 384 ms | 360 ms to 391 ms |
| ExcelJS with details and formulas | 42 ms | 234 ms | 2.15 s | 2.06 s to 2.72 s |

{tabindex="0" aria-label="Excel generation times"}

These configurations produce different files. At 100,000 rows, **Pivot 4.13.4** included grand totals and compressed the workbook to **0.56 MB**. **AG Grid** omitted grand totals and returned a **6.60 MB** workbook through `getDataAsExcel()`. Its download method, `exportDataAsExcel()`, compresses the file.

For **ExcelJS**, the timer included our JavaScript code to group and sum the rows. Adding the source sheet and 50,000 formulas increased the time from **384 ms to 2.15 s**. We checked cached formula results without recalculating in Excel.

### How we timed the exports

We ran one export at a time on an Apple M1 Pro with 16 GB of RAM, Node.js 24.22.1 and headless Chromium 151. We excluded database queries, browser startup, file checks, disk writes and delivery. After each export we checked every PDF row or workbook total.

The Mac used swap during the large PDF tests. We reran Puppeteer separately after a system restart. Treat close results as a tie and test your own template before deciding how much server capacity you need.

[Download the 63 original timings and output checks](/benchmarks/reporting-exports/timings.json) · [Run the benchmark locally](https://github.com/revolist/revogrid-docs/tree/main/examples/reporting-exports#time-pdf-and-xlsx-generation)

## PDF comparison with 1,000 rows {#pdf-test}

We printed the same four columns with pdfmake, jsPDF AutoTable and Puppeteer. Each report contained 875 shipping charges and 125 credits. We checked the text of every row in order, the column headings on each page and the final balance of **$19,500**.

| Download PDF | Size (kB) | Pages with headings | Matching rows | Credits |
| --- | ---: | ---: | ---: | ---: |
| [pdfmake 0.3.9](/benchmarks/reporting-exports/pdfmake.pdf) | 94 | 23/23 | 1,000/1,000 | 125/125 |
| [jsPDF 4.2.1 + AutoTable 5.0.9](/benchmarks/reporting-exports/autotable.pdf) | 59 | 24/24 | 1,000/1,000 | 125/125 |
| [Puppeteer Core 24.40.0](/benchmarks/reporting-exports/puppeteer.pdf) | 1,362 | 28/28 | 1,000/1,000 | 125/125 |

{tabindex="0" aria-label="PDF results for 1,000 rows"}

**Which PDF library would we use?** For a table sent as an email attachment, AutoTable produced the smallest file in this run. For a statement with paragraphs, tables and a signature, pdfmake lets you lay out the whole document in JavaScript. If the approved template is already HTML and CSS, Puppeteer lets you reuse it.

We used A4 paper, 36 pt margins and 10 pt text throughout. Puppeteer ran Chromium 151. Fonts, cell padding and compression varied by renderer. Changing the template can change both page count and file size. [Compare the same tools on an eight-row invoice](#pdf-results).

## Excel comparison with 500 totals {#xlsx-test}

We grouped the same 1,000 rows by **250 teams and 2 services**. That gives each team an Express total and a Ground total. We reopened the workbooks and checked all 500 amounts against the input data.

| Download XLSX | Matching amounts | Formulas | Source rows | Sheets |
| --- | ---: | ---: | ---: | ---: |
| [RevoGrid Pivot 4.13.4, trial](/benchmarks/reporting-exports/revogrid.xlsx) | 500/500 | 0 | 0 | 1 |
| [AG Grid Enterprise 37.0.0](/benchmarks/reporting-exports/ag-grid.xlsx) | 500/500 | 0 | 0 | 1 |
| [ExcelJS 4.4.0, custom workbook](/benchmarks/reporting-exports/exceljs.xlsx) | 500/500 | 500 | 1,000 | 2 |

{tabindex="0" aria-label="Excel results by workbook and export method"}

**Use a grid export to share a summary.** [RevoGrid Pivot](/pivot/) calculated the totals directly in Node.js. AG Grid calculated them in Chromium and exported the pivot view with [Excel Export](https://www.ag-grid.com/javascript-data-grid/excel-export/). Both wrote numeric amounts in cents. A recipient can sum those cells, but the original shipments are absent from these files.

**Use ExcelJS if recipients need to change the inputs.** We wrote a second sheet for the charges and supplied 500 `SUMIFS` formulas. We checked their stored results with ExcelJS. We didn't run Excel's calculation engine. To try it in Excel, change `Charges!D2` from 3600 to 3700. With automatic calculation enabled, `Summary!B2` should increase by 100 cents.

**Need Excel's field list?** None of the three files contained a PivotTable or pivot cache. [Syncfusion's server-side example](https://ej2.syncfusion.com/javascript/demos/pivot-table/pivot-table-exporting/) exports a native PivotTable that recipients can rearrange. We didn't run that example.

[Download the 1,000-row CSV](/benchmarks/reporting-exports/charges.csv) · [Results in JSON](/benchmarks/reporting-exports/results.json) · [Run the six exports locally](https://github.com/revolist/revogrid-docs/tree/main/examples/reporting-exports)

## Try CSV, Excel and print on the same 8 rows {#parcel-billing}

**The filter changes the CSV. The workbook and statement always include all services.** Try this smaller version of the export test with seven shipments and one optional credit.

1. Select **Express** to see three shipments.
2. Check **Apply $24 credit for S-204**. A new line, C-204, reverses that charge.
3. Leave Express selected and download all three files.

<ParcelReport />

| Download | What it includes | Before credit | After credit |
| --- | --- | ---: | ---: |
| Express CSV | Express only | $105.00 | $81.00 |
| All services XLSX | Express and Ground, grouped by team | $180.00 | $156.00 |
| Printable HTML | Every charge and credit, in order | $180.00 | $156.00 |

{tabindex="0" aria-label="Export totals before and after the credit"}

The **$75 difference** is Ground shipping. The CSV and workbook store cents, so look for 8,100 when you sum the CSV and 15,600 in the workbook's grand total. Open the HTML and choose Print. Page one totals $90.50 and page two totals $65.50. Only page two shows the amount due.

Switch **Group by** to **Team** and select **Retail**. Removing the credit should change Retail from $64.50 to $88.50 and restore the full bill to $180.

### How to keep an invoice independent of a screen filter

Load the approved charges for the account and period after checking access on the server. Use that snapshot for the statement. Apply optional filters to a separate detail view. Even an export of every matching server row will omit Ground if the query includes an Express filter.

The [demo source](https://github.com/revolist/revogrid-docs/tree/main/blog/best-javascript-reporting-libraries) uses [RevoGrid Core](/guide/) for the read-only grid and Pivot for the workbook. The app groups the detail rows, writes the CSV and builds HTML with four short lines per page. For production templates, test long descriptions, fonts and variable row heights.

## RevoGrid Pivot for interactive reporting and Excel exports {#pivot}

With the credit applied, select **Download all services XLSX**. Here are the worksheet values in dollars.

| Team | Express | Ground | Total |
| --- | ---: | ---: | ---: |
| Retail | $36.00 | $28.50 | $64.50 |
| Wholesale | $45.00 | $46.50 | $91.50 |
| **Total** | **$81.00** | **$75.00** | **$156.00** |

{tabindex="0" aria-label="Team and service totals after the credit"}

Retail Express includes a $36 shipment, a $24 shipment and its matching credit. Remove the credit and download again. That cell rises to $60. Wholesale stays at $91.50.

The demo's **Group by** control changes the details only. In a [full Pivot workspace](/demo/pivot-financial), analysts can move fields and [drill through a value](https://pro.rv-grid.com/guides/pivot/concepts/drill-through/) to see individual records. For remote data, the provider has to support drill-through.

<figure class="report-example">
  <img src="/blog/reporting-libraries/revogrid-pivot.webp" width="1110" height="441" loading="lazy" decoding="async" alt="RevoGrid Pivot groups gross profit by product category and year with a grand total row" />
  <figcaption>The financial analysis demo lets an analyst switch measures and inspect category totals. <a href="/demo/pivot-financial">Explore the Pivot demo →</a></figcaption>
</figure>

### How the same report runs without a grid

The workbook button loads the [headless Pivot engine](https://pro.rv-grid.com/guides/pivot/headless/) on demand. It passes every charge in the current bill to the engine, including the credit when selected. The Express button only changes the detail grid and CSV. You can run the same module in a Node.js worker at month end.

<<< ./best-javascript-reporting-libraries/parcel-pivot.mjs

To reproduce the workbook with Node.js 24.13 or later, run `npm ci` in the [trial example project](https://github.com/revolist/revogrid-docs/tree/main/examples/pivot-workflows) or use a [licensed installation](https://pro.rv-grid.com/guides/installation/). Save <a :href="statementUrl" download="statement.mjs">statement.mjs</a> and <a :href="pivotUrl" download="parcel-pivot.mjs">parcel-pivot.mjs</a> alongside the following file, `run.mjs`, and run `node run.mjs` in the project.

```js
import { writeFile } from 'node:fs/promises'
import { charges, credit } from './statement.mjs'
import { parcelWorkbook } from './parcel-pivot.mjs'

await writeFile('parcel.xlsx', await parcelWorkbook([...charges, credit]))
```

For a job that also writes CSV, printable HTML and report JSON, see [headless Pivot in Node.js](/blog/headless-pivot-nodejs).

A saved layout preserves the grouping. Reopening it with new records can change the totals. To reproduce an issued statement, store the approved data revision and template version, or archive the issued file.

### Which RevoGrid export should you use?

| Requested file | Use | What to watch for |
| --- | --- | --- |
| Details currently under review | [Core CSV](/guide/export.plugin) or the separate [pdfmake add-on](/guide/pdf-export) | The PDF add-on follows visible columns and excludes filtered-out rows. The demo writes integer cents to CSV. |
| A printout of an analysis | [Pivot print table](https://pro.rv-grid.com/guides/pivot/concepts/print-report/) | The result is HTML. Your app handles printing or PDF conversion. |
| A workbook of loaded results | [Pivot XLSX](https://pro.rv-grid.com/guides/pivot/concepts/exporting-reports/) | A remote report may have loaded only one window of rows. |
| Every matching group on the server | [Complete remote export](https://pro.rv-grid.com/guides/pivot/server-side/complete-export/) | The backend must support full export. An active Express filter still excludes Ground. |

{tabindex="0" aria-label="RevoGrid export options and data coverage"}

## PDF comparison on an 8-row invoice {#pdf-results}

The [1,000-row test](#pdf-test) let each table flow across pages. For this A5 invoice we also tried a fixed page break in HTML. All three PDFs include the same eight rows, one negative $24 credit and a single $156 amount due.

| Download PDF | Columns | Pages | File size | Where the total appears |
| --- | ---: | ---: | ---: | --- |
| [pdfmake](/blog/reporting-libraries/parcel.pdf) | 3 | 1 | 17.8 kB | Below the table |
| [jsPDF + AutoTable](/blog/reporting-libraries/table.pdf) | 4 | 1 | 3.8 kB | In the table footer |
| [Puppeteer + Chromium 147](/blog/reporting-libraries/print.pdf) | 4 | 2 | 33.7 kB | After the second page subtotal |

{tabindex="0" aria-label="A5 invoice layout and file sizes"}

The HTML template forces a new page after four rows. If support needs to see the same page a customer received, archive the issued PDF. A later template change can move a charge to another page.

To reproduce the last two PDFs, save <a :href="pdfComparisonUrl" download="compare-pdf.mjs">compare-pdf.mjs</a> and <a :href="statementUrl" download="statement.mjs">statement.mjs</a> together. In a fresh Node.js project, set `CHROME_PATH` to your Chrome or Chromium executable. Puppeteer Core expects an installed browser.

```sh
npm install jspdf@4.2.1 jspdf-autotable@5.0.9 puppeteer-core@24.40.0
node compare-pdf.mjs
```

### pdfmake for PDFs maintained in code {#pdfmake}

For a fixed statement that changes twice a year, an [MIT-licensed library](https://github.com/bpampuch/pdfmake/blob/master/LICENSE) and a versioned template may cover the whole job. With [pdfmake tables](https://pdfmake.github.io/docs/0.3/document-definition-object/tables/), you can repeat a header across pages and keep a row together when it fits.

<figure class="report-example">
  <img src="/blog/reporting-libraries/pdfmake.webp" width="840" height="635" loading="lazy" decoding="async" alt="PDF showing seven shipments and a negative $24 credit with $156 due" />
  <figcaption>This sample always includes the credit. All eight lines fit on one A5 page because pdfmake lays out the table automatically. <a href="/blog/reporting-libraries/parcel.pdf">View the generated PDF →</a></figcaption>
</figure>

To reproduce the PDF, use Node.js 22 or later. In an empty directory, run `npm install pdfmake@0.3.9`. <a :href="statementUrl" download="statement.mjs">Download statement.mjs</a> into that directory. It contains the same seven charges, the credit and the currency helpers used above.

Save this as `parcel.mjs` next to `statement.mjs` and run `node parcel.mjs`. Open `parcel.pdf` and check for **−$24.00** on C-204 and **$156.00** due. Remove `credit` from the last line and rerun it to reproduce the original $180 bill.

```js
import pdfmake from 'pdfmake'
import fonts from 'pdfmake/fonts/Roboto.js'
import { charges, credit, money, total } from './statement.mjs'

pdfmake.addFonts(fonts)

function parcelPdf(lines) {
  return {
    pageSize: 'A5',
    pageMargins: 32,
    defaultStyle: { fontSize: 11, color: '#20334c' },
    content: [
      { text: 'Parcel statement', fontSize: 21, bold: true },
      { text: 'All services  /  USD', margin: [0, 4, 0, 18] },
      {
        layout: 'lightHorizontalLines',
        table: {
          headerRows: 1,
          dontBreakRows: true,
          widths: ['auto', '*', 'auto'],
          body: [
            ['Reference', 'Service', { text: 'Amount', alignment: 'right' }],
            ...lines.map(line => [
              line.id, line.service,
              { text: money(line.cents), alignment: 'right' },
            ]),
          ],
        },
      },
      {
        text: 'Amount due  ' + money(total(lines)),
        alignment: 'right', bold: true, fontSize: 15, margin: [0, 16, 0, 0],
      },
    ],
  }
}

await pdfmake.createPdf(parcelPdf([...charges, credit])).write('parcel.pdf')
```

To force a page break, replace `[...charges, credit]` with `Array(10).fill(charges).flat()` in the last line. With pdfmake 0.3.9 and the bundled Roboto fonts, those 70 test rows filled three A5 pages. The table header repeated on all three and the $1,800 total appeared once, on the last page.

Next, add rows until the total lands alone on the next page. Decide whether to keep it with the last shipment or give it a separate summary section. A developer owns that decision each time the layout changes.

## Which reporting library should you choose?

- **Analysts need to investigate a number.** Try Flexmonster or Syncfusion for a dedicated pivot UI, AG Grid Enterprise for an existing AG Grid app, or RevoGrid Pivot for shared browser and Node.js calculations.
- **A BI team owns the dashboard and delivery schedule.** Start with Metabase. With RevoGrid, you'd build the subscription and delivery workflow yourself.
- **Billing staff need to move fields on an invoice.** Try ActiveReportsJS for a fixed form, Bold Reports for existing RDL files or Stimulsoft for browser and Node.js rendering.
- **Developers own the template.** Use AutoTable for wide tables, pdfmake for documents with several sections, Puppeteer for existing print CSS or ExcelJS for spreadsheets with formulas. Consider jsreport when several teams need a shared template service.

To investigate a total, open the [financial reporting demo](/demo/financial-reporting) or [test Pivot with your own data](/trial?source=best-javascript-reporting-libraries).

<style scoped>
.report-example { margin: 20px 0; }
.report-example img { width: 100%; height: auto; border: 1px solid var(--vp-c-divider); border-radius: 8px; }
.report-example figcaption { margin-top: 8px; color: var(--vp-c-text-2); font-size: .875rem; line-height: 1.5; }
</style>
