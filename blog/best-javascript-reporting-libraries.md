---
title: Best JavaScript Reporting Libraries in 2027
description: "Compare ActiveReportsJS, Bold Reports, Stimulsoft Reports.JS, pdfmake and RevoGrid Pivot. Reconcile a filtered CSV, a printable statement and a PDF."
date: 2026-12-27
author: RevoGrid Team
category: Pivot
cardTitle: JavaScript reporting libraries compared
excerpt: Check one parcel bill in a drill-down grid and a printable statement, then choose a designer, PDF library or analytical component.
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
import statementUrl from './best-javascript-reporting-libraries/statement.mjs?url&no-inline'
import ParcelReport from './best-javascript-reporting-libraries/ParcelReport.vue'
</script>

# Best JavaScript Reporting Libraries in 2027

For a PDF that developers maintain in code, start with **pdfmake**. If business users need to move fields and change page layouts, shortlist **ActiveReportsJS** for fixed forms, **Bold Reports** for existing RDL files, or **Stimulsoft Reports.JS** for a template you also render in Node.js. Choose **RevoGrid Pivot** when the user needs to investigate a number and regroup the records behind it.

A parcel carrier needs both a customer statement and a way to investigate disputed charges. An operator filters the screen to Express shipments and sees **$81**. The customer owes **$156**. Which number should the download contain?

We make RevoGrid. We checked the product documentation on December 27, 2026. The interactive example uses RevoGrid Core and browser printing. We generated the [sample PDF](/blog/reporting-libraries/parcel.pdf) with pdfmake 0.3.9. The other screenshots show each product’s own demo, so you can see what the user works with. We didn’t run a performance comparison.

## Try an interactive billing report and print the statement {#parcel-billing}

1. Select **Express**. Three shipments total $105.
2. Apply the **$24 credit** for S-204. The original charge stays on the bill. A separate line, C-204, reverses it.
3. Leave Express selected. Download the **Express CSV** and the **printable HTML**. Open the HTML in a browser and choose Print to see the page breaks.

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

The demo uses [RevoGrid Core](/guide/) for the read-only detail grid. The example code groups the rows, sums integer cents, exports the selected details and creates a standalone HTML document with four short lines per page. Your browser handles printing. A production template has to handle long descriptions, different fonts and variable row heights.

[Read the demo source](https://github.com/revolist/revogrid-docs/tree/main/blog/best-javascript-reporting-libraries) to see how the statement keeps its own list of charges.

## Compare JavaScript reporting libraries by deployment and workflow

| Start with | Who changes the report? | Where it runs | Example outputs |
| --- | --- | --- | --- |
| [ActiveReportsJS](#active) | An author positions fields in a visual designer | Browser designer and viewer | [PDF, HTML, XLSX, CSV](https://developer.mescius.com/activereportsjs) |
| [Bold Reports](#bold) | A team maintains Report Definition Language (RDL) templates | Browser viewer with a processing service | [PDF, Excel, CSV, Word, PowerPoint, HTML](https://help.boldreports.com/embedded-reporting/javascript-reporting/report-viewer/) |
| [Stimulsoft Reports.JS](#stimulsoft) | Authors share a template across previews and batch jobs | Browser or Node.js | [PDF, Excel, Word, HTML, SVG](https://www.stimulsoft.com/en/products/reports-js) |
| [pdfmake](#pdfmake) | A developer changes the document definition | Browser or Node.js | PDF |
| [RevoGrid Pivot](#pivot) | Analysts regroup measures and inspect source records | Browser or headless engine, with a backend for complete remote exports | [CSV and XLSX](https://pro.rv-grid.com/guides/pivot/concepts/exporting-reports/) |

**Can the report run entirely in the browser?** For data already available to the client, try ActiveReportsJS or [Stimulsoft’s browser PDF workflow](https://www.stimulsoft.com/en/samples/reports-js/javascript/showing-a-report-as-pdf) for visual templates. Use pdfmake for a coded PDF. Bold Reports calls a processing service.

**Who runs the monthly job?** For the Node.js examples, your application schedules delivery, retries failures and archives each statement. If you already have a report server, check its scheduling and distribution features before building a worker. For a spreadsheet export, open the result and confirm the amount column contains numbers a recipient can sum.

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

### RevoGrid Pivot for investigating a number {#pivot}

If the operations team regularly asks new questions, a fixed list of report parameters may become expensive to maintain. With [RevoGrid Pivot](/pivot/), a user can regroup charges by service or team and [drill through a value](https://pro.rv-grid.com/guides/pivot/concepts/drill-through/) to its source records. The [Pro Advanced Pivot plugin](/pricing) handles report interactions that the small Core example above implements by hand.

<figure class="report-example">
  <img src="/blog/reporting-libraries/revogrid-pivot.webp" width="1110" height="441" loading="lazy" decoding="async" alt="RevoGrid Pivot groups gross profit by product category and year with a grand total row" />
  <figcaption>The financial analysis demo lets an analyst switch measures and inspect category totals. <a href="/demo/pivot-financial">Explore the Pivot demo →</a></figcaption>
</figure>

Check what “full export” means before using it for billing. The [local CSV and XLSX writers](https://pro.rv-grid.com/guides/pivot/concepts/exporting-reports/) export the loaded report, which may contain only one window of server data. With backend support, `pivot.exportFullReport('xlsx', options)` fetches the complete **filtered** report. An Express filter still excludes Ground. Generate the statement from the account’s approved charges for the billing period, independently of the analyst’s filters.

For a closer look at analytical components, see the [JavaScript pivot table comparison](/blog/best-js-pivot-in-2026).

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
