---
title: Best JavaScript Reporting Libraries in 2027
description: "Compare 17 JavaScript reporting tools for interactive analysis, report design, PDF and Excel. Try RevoGrid Pivot and reconcile CSV, XLSX and print totals."
date: 2026-12-27
dateModified: 2026-12-29
author: RevoGrid Team
category: Pivot
cardTitle: JavaScript reporting libraries compared
excerpt: Compare 17 reporting tools. Try a filtered CSV, a Pivot workbook and a printable bill on the same parcel data.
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
import ParcelReport from './best-javascript-reporting-libraries/ParcelReport.vue'
</script>

# Best JavaScript Reporting Libraries in 2027

A customer disputes an Express shipment on a **$180** bill. The carrier issues a $24 credit, bringing the balance to **$156**. The operator filters the report to Express and sees **$81**. Now the customer asks for a copy of the revised bill. What should the **Export** button send?

We'd give the operator three buttons. One downloads the four Express entries behind the dispute. Another breaks down the entire bill by team and service in Excel. The third prints the revised statement. Each uses the same charges, but only the first should inherit the screen filter.

## Which JavaScript reporting library should you choose?

| What your user needs to do | Our first choice | When we'd switch |
| --- | --- | --- |
| Investigate totals inside a business app | [RevoGrid Pivot](#pivot) for drill-through, saved reports and a headless workbook job | [AG Grid Enterprise or Flexmonster](#analytics) if you already use AG Grid or want a dedicated pivot workspace |
| Move fields on an invoice without a release | [ActiveReportsJS](#active) for fixed pages in the browser | [Bold Reports](#bold) for RDL files or [Stimulsoft](#stimulsoft) for a shared browser and Node.js template |
| Generate PDFs from code | [pdfmake](#pdfmake) for a document with tables, text and totals | [AutoTable or Puppeteer](#pdf-options) for wide tables or existing print CSS |
| Deliver a workbook finance can modify | [ExcelJS](#excel) for a custom workbook | [Syncfusion PivotView](#analytics) if recipients must rearrange a native Excel PivotTable |
| Share a dashboard across products | [Metabase](#analytics) for centrally managed BI | An embedded grid if investigating an exception leads straight to an action in your app |

We make RevoGrid. We selected 17 tools and platforms by who can change the report, where it runs and what the recipient gets. We checked the documentation on December 29, 2026. We ran the parcel example with RevoGrid Core 4.35.0, Pivot 4.13.4 (trial) and ExcelJS 4.4.0 as a workbook reader. We also [rendered three PDFs](#pdf-results) from the same eight entries. The other comparisons use vendor documentation and demos. We didn't benchmark performance or score products we hadn't run.

## Try an interactive billing report and print the statement {#parcel-billing}

1. Select **Express**. Three shipments total $105.
2. Apply the **$24 credit** for S-204. The original charge stays on the bill. A separate line, C-204, reverses it.
3. Leave Express selected. Download the **Express CSV**, **all services XLSX** and **printable HTML**. Open the HTML in a browser and choose Print to see the page breaks.

<ParcelReport />

Sum the CSV’s `Cents` column. The four lines add up to 8,100 cents. Now check the two printed pages.

| Scope | Lines | Amount |
| --- | ---: | ---: |
| Express CSV | 4 | $81.00 |
| Printed page 1, S-201 through S-204 | 4 | $90.50 |
| Printed page 2, S-205 through S-207 and C-204 | 4 | $65.50 |
| **Amount due** | **8** | **$156.00** |

The CSV answers “Which Express charges am I looking at?” The statement answers “What does this account owe?” Printing the filtered rows would omit $75 in Ground charges. Both ways of adding up the bill must agree.

- By service, **$81 Express + $75 Ground = $156**.
- By page, **$90.50 + $65.50 = $156**. The amount due appears once, on the last page.

Switch **Group by** to **Team**. Retail should show $64.50 and Wholesale $91.50. Select Retail and remove the credit. Retail returns to $88.50 and the full bill to $180. If changing the grouping alone changes the bill, inspect which rows reach the statement generator.

### Keep the screen filter out of the invoice query

In a real application, let the server identify the account, check the user’s access and load the approved charges for the billing period. Use that authorized snapshot for the statement. Apply the operator’s optional filters to a separate detail view. Even an export of every matching server row can still omit Ground if the query includes an Express filter.

The demo uses [RevoGrid Core](/guide/) for the read-only detail grid. The workbook uses RevoGrid Pivot. The example code groups the detail rows, sums integer cents, exports the selected details and creates a standalone HTML document with four short lines per page. Your browser handles printing. A production template has to handle long descriptions, different fonts and variable row heights.

[Read the demo source](https://github.com/revolist/revogrid-docs/tree/main/blog/best-javascript-reporting-libraries) to see how the statement keeps its own list of charges.

## RevoGrid Pivot for interactive reporting and Excel exports {#pivot}

The customer asks why Retail still owes money for Express after the credit. Grouping by team gives you $64.50 for Retail. Grouping by service gives you $81 for Express. Neither tells you how much of one belongs to the other.

With the credit applied, select **Download all services XLSX** in the [parcel demo](#parcel-billing). The worksheet stores integer cents. Here are the same values in dollars.

| Team | Express | Ground | Total |
| --- | ---: | ---: | ---: |
| Retail | $36.00 | $28.50 | $64.50 |
| Wholesale | $45.00 | $46.50 | $91.50 |
| **Total** | **$81.00** | **$75.00** | **$156.00** |

Retail Express is the cell to investigate. Its three records are S-201 ($36), S-204 ($24) and C-204 (−$24). Only S-201 remains payable. Remove the credit and download again. That cell rises to $60, Wholesale stays at $91.50 and the bill returns to $180.

This is where we'd choose [RevoGrid Pivot](/pivot/). An analyst can move dimensions, [drill through a value](https://pro.rv-grid.com/guides/pivot/concepts/drill-through/) to its records and [save the layout](https://pro.rv-grid.com/guides/pivot/concepts/report-persistence/) for next month. Your application can open the shipment or initiate a dispute using its ID. For remote data, the provider has to support drill-through.

**Can the recipient regroup this file in Excel?** We opened the parcel XLSX as a ZIP archive. It contains one worksheet with numeric results and no native PivotTable or pivot cache. The demo always exports teams by service. Its **Group by** control changes only the detail view. In a [full Pivot workspace](/demo/pivot-financial), analysts can rearrange fields in the app and export a fresh result.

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

A saved layout answers “How did we group the data?” Reopening it against today's records can change yesterday's figures. To reproduce an issued statement, store the approved data revision and template version, or archive the issued file.

### Which RevoGrid export should you use?

| Requested file | Use | What to watch for |
| --- | --- | --- |
| Details currently under review | [Core CSV](/guide/export.plugin) or the separate [pdfmake add-on](/guide/pdf-export) | The PDF add-on follows visible columns and excludes filtered-out rows. The example writes its own CSV to keep cents numeric. |
| A printout of an analysis | [Pivot print table](https://pro.rv-grid.com/guides/pivot/concepts/print-report/) | The result is HTML. Your app handles printing or PDF conversion. |
| A workbook of loaded results | [Pivot XLSX](https://pro.rv-grid.com/guides/pivot/concepts/exporting-reports/) | A remote report may have loaded only one window of rows. |
| Every matching group on the server | [Complete remote export](https://pro.rv-grid.com/guides/pivot/server-side/complete-export/) | The backend must support full export. An active Express filter still excludes Ground. |

For a customer invoice, start a separate request for the approved account and period. Even a successful export of every filtered group can be $75 short.

## RevoGrid vs AG Grid, Flexmonster, Syncfusion and Metabase {#analytics}

Ask an analyst to save the team-by-service report, reopen it next month and explain a change in one cell. The important difference is how much of that workflow your team wants to own.

| Tool | Where it fits | What to test |
| --- | --- | --- |
| [RevoGrid Pivot](/pivot/javascript-pivot-table) | Your product owns the shipment screen and needs both interactive analysis and scheduled workbooks | Run the same report definition in the app and a worker. Compare totals after changing the data revision. |
| [AG Grid Enterprise](https://www.ag-grid.com/javascript-data-grid/integrated-charts-pivot-chart/) | You already use AG Grid and want pivot charts that follow group expansion | Save [grid state](https://www.ag-grid.com/javascript-data-grid/grid-state/) and [chart models](https://www.ag-grid.com/javascript-data-grid/integrated-charts-api-save-restore-charts/) separately. Restore both and expand Retail. Check whether the chart follows the groups you expect. |
| [Flexmonster](https://www.flexmonster.com/api/report-object/) | Analysts want a dedicated pivot workspace with a field list, calculations and formatting | Inspect the saved report's data source and slice. [Excel and CSV from chart view](https://www.flexmonster.com/doc/export-report/) export grid data. Choose an image or PDF to preserve the chart. |
| [Syncfusion EJ2 PivotView](https://ej2.syncfusion.com/javascript/documentation/pivotview/tool-bar) | Finance needs to keep pivoting in Excel and you can deploy a [server-side engine](https://ej2.syncfusion.com/javascript/documentation/pivotview/server-side-pivot-engine) | Use [exportAsPivot](https://ej2.syncfusion.com/javascript/demos/pivot-table/pivot-table-exporting/) and move Service from columns to rows in Excel. Check what source data the recipient can access. |
| [Metabase](https://www.metabase.com/docs/latest/embedding/guest-embedding) | A BI team maintains dashboards that several applications embed | Guest embeds limit drill-through. Check the embedding plan and test whether a [dashboard PDF](https://www.metabase.com/docs/latest/questions/exporting-results) showing charts will satisfy someone expecting underlying transactions. |

If you already pay for AG Grid Enterprise and only need a pivot chart, try that first. For scheduled workbooks the decision is different. [Flexmonster documents a Puppeteer workflow](https://www.flexmonster.com/doc/export-report/) that launches a headless browser. We generated the RevoGrid workbook directly in Node.js with the same module the demo loads. We'd choose RevoGrid for a worker that must run without Chrome. Your team still owns the job schedule, delivery and retries.

For a deeper comparison of analytical engines, see our [JavaScript pivot table guide](/blog/best-js-pivot-in-2026).

## JavaScript report designers compared by deployment

A browser editor tells you where authors move fields. Ask where the template is processed, who supplies the data and which service generates a PDF when nobody has a browser open.

| Designer | Processing model | Reason to shortlist |
| --- | --- | --- |
| [ActiveReportsJS](#active) | Client-side JavaScript | Fixed forms, continuous reports and browser authoring |
| [Bold Reports](#bold) | Web API or existing Bold Reports server | RDL assets and SSRS workflows |
| [Stimulsoft Reports.JS](#stimulsoft) | Browser or Node.js | Share templates between preview and batch jobs |
| [Telerik Reporting](https://www.telerik.com/products/reporting/documentation/designing-reports/report-designer-tools/web-report-designer/overview) | Browser designer backed by a dedicated ASP.NET REST service | A .NET team wants the service to manage report storage and rendering |
| [DevExpress Reporting](https://docs.devexpress.com/XtraReports/401256/web-reporting/knockout-reporting/report-designer/report-designer-integration-with-npm-yarn) | JavaScript client with a .NET reporting backend | A DevExpress application needs an embedded end-user designer |
| [FastReport Online Designer](https://www.fast-report.com/products/online-designer) | Browser editor paired with WebReport for .NET or VCL | Existing FastReport templates and infrastructure |
| [ReportBro](https://github.com/jobsta/reportbro-designer) | JavaScript designer with a Python renderer | Python applications that need visual PDF and XLSX design. Compare [AGPL and commercial options](https://www.reportbro.com/pricing/index). |

For an all-JavaScript deployment, narrow the list to ActiveReportsJS and Stimulsoft first. Browser rendering still needs a safe data source. For example, Stimulsoft documents a [server adapter for SQL](https://www.stimulsoft.com/en/samples/reports-js/nodejs/starting-sql-adapters-from-the-http-server). For an existing .NET estate, take one production template through the service you already operate before switching engines.

### ActiveReportsJS for forms with fixed positions {#active}

Imagine folding the statement into a window envelope. The address must stay in the same place whether the shipment list takes one page or ten. [ActiveReportsJS](https://developer.mescius.com/activereportsjs) embeds the designer and viewer in a browser. Its [fixed page layout](https://developer.mescius.com/activereportsjs/docs/ReportAuthorGuide/report-configuration/Report-Layouts) lets authors reserve a region for data and specify where overflow continues.

<figure class="report-example">
  <img src="/blog/reporting-libraries/activereportsjs.webp" width="1051" height="685" loading="lazy" decoding="async" alt="ActiveReportsJS invoice designer with address expressions, page dimensions and margins" />
  <figcaption>The invoice author can position the address fields against the page grid. <a href="https://developer.mescius.com/activereportsjs/demos/Reports/Invoice">Open the invoice and choose Edit in Designer →</a></figcaption>
</figure>

Try the longest customer name and enough shipments to force a continuation page. Print at actual size. If the address shifts, you'll catch the problem before a customer does. Include staging and production hosts when reviewing [deployment keys](https://developer.mescius.com/activereportsjs/licensing).

### Bold Reports for existing RDL files {#bold}

If your organization already owns hundreds of reports, start with the hardest one to migrate. The [JavaScript report designer](https://help.boldreports.com/embedded-reporting/javascript-reporting/report-designer/designer-guide/) edits RDL reports. Its [service configuration](https://help.boldreports.com/embedded-reporting/faq/difference-between-report-service-url-and-report-server-url/) distinguishes the Web API that processes requests from the report server that stores reports.

<figure class="report-example">
  <img src="/blog/reporting-libraries/bold-reports.webp" width="1185" height="740" loading="lazy" decoding="async" alt="Bold Reports viewer on page one of a two-page order invoice with shipping details and product lines" />
  <figcaption>Use the page controls to check where a long order continues. <a href="https://demos.boldreports.com/javascript/#/report-viewer/invoice/">Open the Bold Reports invoice →</a></figcaption>
</figure>

If you already run Bold Reports Report Server, reuse its built-in processing endpoints for the viewer and designer. If your templates live on SSRS, configure a Bold Reports Web API for processing and point the server URL at SSRS. Run the same parameter set through the original system and the new viewer. Compare page count, subreport totals, missing images and expression results. Check [community license eligibility](https://www.boldreports.com/community-license/) before assuming a free deployment.

### Stimulsoft Reports.JS for browser previews and Node.js batches {#stimulsoft}

A customer previews one statement online. At midnight a worker generates the month's statements for every account. [Stimulsoft Reports.JS](https://www.stimulsoft.com/en/products/reports-js) supplies report design, viewing and export tools and supports [rendering a PDF in Node.js](https://www.stimulsoft.com/en/samples/reports-js/nodejs/exporting-a-report-to-pdf). This makes it a useful candidate when both paths need to consume the same template.

<figure class="report-example">
  <img src="/blog/reporting-libraries/stimulsoft.webp" width="1170" height="775" loading="lazy" decoding="async" alt="Stimulsoft Reports.JS billing statement with invoices, payments and a running balance" />
  <figcaption>The billing statement puts payments and invoices in the same ledger. <a href="https://demo.stimulsoft.com/#Js/BillingStatement">Open the Stimulsoft statement →</a></figcaption>
</figure>

Run the worker with the actual container fonts and locale. Check the last line on each page against the browser preview. Review the [developer licensing options](https://www.stimulsoft.com/en/online-store) with the team that will maintain those jobs.

## PDF and Excel libraries for reports maintained in code

If only developers change the template, start with the source format you already maintain. A ledger, a printable HTML page and an Excel workbook each have different layout rules.

### jsPDF-AutoTable vs Puppeteer vs pdfmake {#pdf-options}

| Library | Input and runtime | Best test on the parcel bill |
| --- | --- | --- |
| [jsPDF + AutoTable](https://github.com/simonbengtsson/jsPDF-AutoTable) | JavaScript rows or an HTML table in a jsPDF document | Add fuel, tax, weight and zone columns. Split the table horizontally and repeat the shipment ID on every page. |
| [Puppeteer](https://pptr.dev/api/puppeteer.page.pdf) | A page rendered by a browser controlled from Node.js | Load the printable HTML from the demo. Check that print CSS produces two pages and that fonts and logos load before PDF generation. |
| [pdfmake](https://github.com/bpampuch/pdfmake) | A JavaScript document definition in the browser or Node.js | Let the table flow across pages, repeat column headings and print one final balance. |

AutoTable's `horizontalPageBreak` and `horizontalPageBreakRepeat` are useful when a landscape page still can't fit every column. Puppeteer makes sense if the HTML is already the approved layout and you can run a browser in the worker. Render a dedicated print page with the full statement. A virtualized grid may have only the rows in view mounted in the DOM.

### What changed when we printed the same bill three ways? {#pdf-results}

We gave each renderer the same seven shipments and one credit, chose A5 paper and extracted the text from each PDF. All three included eight detail lines, a negative $24 credit and a single $156 amount due. The page count followed our layout choices.

| Open the actual PDF | Layout we supplied | Result |
| --- | --- | --- |
| [pdfmake 0.3.9](/blog/reporting-libraries/parcel.pdf) | A three-column table followed by a balance | One page. The total follows the final row. |
| [jsPDF 4.2.1 + AutoTable 5.0.9](/blog/reporting-libraries/table.pdf) | Four columns including Team, with a last-page table footer | One page. The balance sits inside the table. |
| [Puppeteer Core 24.40.0 + Chromium 147](/blog/reporting-libraries/print.pdf) | The demo's HTML with a CSS page break after four entries | Two pages. The printed subtotals are $90.50 and $65.50. |

The distinction matters if a customer cites “page two” in a dispute. A newly generated PDF can have the right total but no second page. Archive the issued file if support needs to see exactly what the customer received.

To reproduce the last two PDFs, save <a :href="pdfComparisonUrl" download="compare-pdf.mjs">compare-pdf.mjs</a> and <a :href="statementUrl" download="statement.mjs">statement.mjs</a> together. In a fresh Node.js project, set `CHROME_PATH` to your Chrome or Chromium executable. Puppeteer Core expects an installed browser.

```sh
npm install jspdf@4.2.1 jspdf-autotable@5.0.9 puppeteer-core@24.40.0
node compare-pdf.mjs
```

### When to use jsreport instead of a PDF library

If the carrier needs to manage templates, run scheduled jobs and expose a rendering API, look at [jsreport](https://jsreport.net/learn/get-started). Developers edit HTML and template expressions in a browser studio. A Node.js service renders the document, with [Chrome for PDF](https://jsreport.net/learn/chrome-pdf). Its [scheduler](https://jsreport.net/learn/scheduling) can run the monthly job. Test what happens when the same account is queued twice before connecting delivery.

Count stored templates before budgeting. The [self-hosted free plan](https://www.jsreport.net/learn/faq) allows five stored templates. A complete template supplied inline to the render API is treated differently. That matters if every customer has a separate saved layout.

### ExcelJS for a workbook with formulas and multiple sheets {#excel}

Suppose finance wants one sheet with raw charges and another with a reconciliation formula. [ExcelJS](https://github.com/exceljs/exceljs) lets you control the cell types, styles, formulas and worksheets. The [streaming writer](https://github.com/exceljs/exceljs#streaming-io) runs in Node.js. In the browser, plan for the whole workbook in memory.

For the parcel workbook, sum cells B3 and C3 and compare the result with D3. The expected result is 6,450 cents. A string like `"$36.00"` can look right while contributing nothing to a spreadsheet sum. Check the cell types when reading the file back. If you write formulas with ExcelJS, supply cached results for readers that won't recalculate them.

Use Pivot when users decide which dimensions belong on the axes. Use ExcelJS when finance specifies the exact workbook layout. For people who need to edit sheets inside the product, try the [RevoGrid workbook](/excel-data-grid).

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

## What belongs in the cost comparison?

For an open-source starting point, [RevoGrid Core](https://github.com/revolist/revogrid), [pdfmake](https://github.com/bpampuch/pdfmake) and [ExcelJS](https://github.com/exceljs/exceljs) are MIT-licensed. Core covers the detail grid in this example. The Pivot workbook uses Pro Advanced. [Puppeteer](https://github.com/puppeteer/puppeteer) uses Apache 2.0 and adds a browser to your deployment.

Three deployment choices can change the quote before you add a single user.

- **Browser preview and overnight rendering.** [ActiveReportsJS](https://developer.mescius.com/activereportsjs/licensing) generally licenses client and server execution separately. Its unlimited-domain license covers both. List the production domains and the worker.
- **Moving a small installation to Kubernetes.** [Bold Reports Community](https://www.boldreports.com/community-license/) has organization eligibility rules and covers one application. Check the hosting restrictions even if your team qualifies. Kubernetes and autoscaling require a paid plan.
- **Letting customers design their own reports.** Show the vendor what customers can create, reuse and distribute. The [Stimulsoft developer agreement](https://www.stimulsoft.com/licenses/DLA-License.pdf) distinguishes a designer embedded in a business application from a standalone design product. Review [Telerik's redistribution terms](https://www.telerik.com/purchase/license-agreement/reporting-dlw-s) as well if your product exposes a designer.

For commercial products, ask vendors to quote the same setup. Give them the developer count, number of report authors, staging and production hosts, customer-facing deployments and unattended workers. Ask whether customers can edit templates and whether a second deployment needs its own key. Include the engineering time to maintain fonts, retries, storage and delivery in both estimates.

## How to test a reporting library before buying

Give each shortlisted tool the same input and ask a developer and a report author to run these checks together.

1. **Add a credit after the first page.** Confirm the full amount changes exactly once. Regroup by team and reconcile the same amount.
2. **Change the output scope.** Request a statement while looking at one service. Then request a separate export of that service alone. Label both downloads so the recipient knows what each contains.
3. **Break the layout.** Use a description that wraps to three lines, a missing logo and a total that barely fits. Check the printed pages and the archived PDF.
4. **Reproduce last month's statement.** Change a rate and rename a team. Regenerate the old statement using the original data snapshot and template version. Decide whether retaining the original document is simpler.
5. **Hand off a change.** Ask the person responsible for next month's statement to add a column. Record whether they need a designer license, a developer release or a change to the reporting service.

For the parcel carrier, we'd use a document renderer for customer statements and an analytical view for operations. Both would read the same approved charge snapshot. If the product only sends a PDF, we'd start with pdfmake and skip the grid.

If your requirement is investigating totals, try the [financial reporting demo](/demo/financial-reporting) or [test Pivot with your own data](/trial?source=best-javascript-reporting-libraries).

<style scoped>
.report-example { margin: 20px 0; }
.report-example img { width: 100%; height: auto; border: 1px solid var(--vp-c-divider); border-radius: 8px; }
.report-example figcaption { margin-top: 8px; color: var(--vp-c-text-2); font-size: .875rem; line-height: 1.5; }
</style>
