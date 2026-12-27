---
title: Best JavaScript Spreadsheet Libraries in 2027
description: "Compare six JavaScript spreadsheet libraries by editing, licensing and XLSX support. Download two files with the same formula and different saved totals."
cardTitle: "JavaScript spreadsheet libraries compared"
excerpt: "Choose an editor, calculation engine or file writer. Change the hours on a design quote and inspect the saved XLSX total."
image: /blog/best-javascript-spreadsheet-libraries.png
imageAlt: "A design quote at 12 hours shows a stale $720 total and a corrected $1,080 total"
outline: deep
date: 2026-12-27
author: RevoGrid Team
category: Data Grid
demoUrl: "#workbook-check"
tags:
  - JavaScript
  - Spreadsheet
  - Excel
  - XLSX
---

<script setup>
import WorkbookCheck from './best-javascript-spreadsheet-libraries/WorkbookCheck.vue'
</script>

# Best JavaScript Spreadsheet Libraries in 2027

If your app only generates Excel files, start with **ExcelJS**. If users design the workbook themselves, start with **SpreadJS**. For a shared document, look at **Univer**. If the screen already has a fixed layout, compare **Jspreadsheet**, **Handsontable** and **RevoGrid Pro** by what users need to edit and what the app has to save.

One question can change that shortlist. **Who reads the exported file first?** A designer changes an estimate from eight hours to twelve at $90 per hour. After [recalculation in Excel](https://support.microsoft.com/en-us/excel/change-formula-recalculation-iteration-or-precision-in-excel), the quote shows $1,080. In manual mode the previous result can remain visible. A billing service reads $720 from the same file. [Try both files](#workbook-check) to see which amount your software reads.

We make RevoGrid. We reviewed the product documentation on December 27, 2026. The experiment runs ExcelJS 4.4.0 in your browser. The screenshots show individual product demos. We haven’t run the quote through all six libraries.

## Compare JavaScript spreadsheet libraries by workflow

| Choose | Who calculates formulas? | How XLSX files move in and out |
| --- | --- | --- |
| [SpreadJS](#spreadjs) for custom workbooks | Built-in calculation engine | Client-side import and export. Check developer, deployment and Designer Ribbon licenses. |
| [Univer](#univer) for shared sheets | Univer’s formula engine | Commercial Office conversion requires a backend. Check collaboration licensing separately. |
| [Jspreadsheet](#jspreadsheet) for custom cell controls | Check Formula Pro for advanced and cross-sheet expressions | Commercial XLSX import and export extensions. Budget separately from the MIT Community Edition. |
| [Handsontable](#handsontable) for linked tables | HyperFormula, installed separately | Version 19 supports XLSX import and export. Check your license and explicitly include live formulas. |
| [RevoGrid](#revogrid) for record and workbook editing | Pro supports a subset of formulas | Pro workbook editing uses ExcelJS for opening and saving. MIT Core covers grid editing. |
| [ExcelJS](#exceljs) for programmatic file generation | Your code or another engine | MIT reader and writer for browser or Node.js. No spreadsheet editor. |

## Try the two-sheet XLSX test {#workbook-check}

Leave **Hours** at 12 and press Enter or select **Run XLSX check**. The browser writes and reopens two files. Both have 12 in `Inputs!B2`, a rate of 90 in `Inputs!B3` and the same formula in `Quote!B2`. Only the second file updates the saved total.

<WorkbookCheck />

Download both files. Send the one with the old total to your importer first, then the updated file. Keep both out of Excel until you’ve read the results. If the importer returns **720 and 1080**, it reads the saved results. If it returns **1080 twice**, check whether it recalculates the formula or derives the amount from the inputs. If the total is blank, check whether it exposes formula cells separately.

Now try **8 hours**. Both files should return $720. Testing only the original estimate would let a broken export pass.

### Why can an XLSX formula return a stale result?

In [SpreadsheetML](https://learn.microsoft.com/en-us/office/open-xml/spreadsheet/working-with-formulas), the `<f>` element stores a formula and the optional `<v>` element stores its last calculated value. At 12 hours, the two versions of `Quote!B2` differ in just that value. Here are the relevant XML elements, with styling omitted.

```xml
<!-- Input changed, previous result retained -->
<c r="B2"><f>Inputs!B2*Inputs!B3</f><v>720</v></c>

<!-- Input changed, result updated -->
<c r="B2"><f>Inputs!B2*Inputs!B3</f><v>1080</v></c>
```

[ExcelJS writes the result you supply](https://github.com/exceljs/exceljs#formula-value). A service that reads `<v>` from the first file will still bill eight hours. Opening and saving the file in a recalculating editor before testing can hide the problem.

Here is the essential part of the [second write](https://github.com/revolist/revogrid-docs/blob/main/blog/best-javascript-spreadsheet-libraries/WorkbookCheck.vue), using an ExcelJS workbook with the two sheets already present.

```js
const inputs = workbook.getWorksheet('Inputs');
const quote = workbook.getWorksheet('Quote');
inputs.getCell('B2').value = 12;
inputs.getCell('B3').value = 90;

quote.getCell('B2').value = {
  formula: 'Inputs!B2*Inputs!B3',
  result: inputs.getCell('B2').value * inputs.getCell('B3').value,
};

const bytes = await workbook.xlsx.writeBuffer();
```

Here the application can compute the total with one multiplication. For a workbook where users can change expressions, have a calculation engine evaluate the supported formulas before export. If the engine cannot evaluate one, decide whether to block the export or require the recipient to recalculate. A billing job that reads cached amounts needs a reliable result before anyone opens Excel.

## Browser spreadsheet editors for custom workbooks

### SpreadJS {#spreadjs}

Choose SpreadJS when estimators build their own templates, insert cost lines and maintain formulas. MESCIUS documents a [calculation engine](https://developer.mescius.com/spreadjs/javascript-excel-features) and [client-side Excel import and export](https://developer.mescius.com/spreadjs/docs/v20/excelimpexp/excelclient). That makes it a candidate when files must stay on the device. Check the [developer and production hostname licenses](https://developer.mescius.com/spreadjs/licensing/) for your deployment. Include the Designer Ribbon add-on if you want to embed that authoring interface.

<figure class="sheet-example">
  <img src="/blog/react-data-grid-spreadjs.webp" alt="SpreadJS React TableSheet showing sortable supplier columns, banded rows, and a worksheet tab" width="1035" height="583" loading="lazy" decoding="async" />
  <figcaption>SpreadJS TableSheet places a sortable supplier list inside a worksheet. <a href="https://developer.mescius.com/spreadjs/demos/features/table-sheet/overview/react">Open the SpreadJS demo →</a></figcaption>
</figure>

For a structural test, add a second cost line and sum both lines. Insert a third line between them. Export and inspect the formula range as well as the total. A correct cached number can hide a range that will break on the next edit.

### Univer {#univer}

Choose Univer when two people need to edit the same quote. The [Apache-2.0 core](https://github.com/dream-num/univer) covers the editor. Real-time collaboration and Office conversion are commercial extensions. The [XLSX conversion APIs](https://docs.univer.ai/guides/sheets/features/import-export) require a backend even if you only import a snapshot into your app. Rule out that workflow if files cannot leave the browser.

<figure class="sheet-example">
  <img src="/blog/univer-sheets-forecast.webp" alt="Univer Sheets dashboard with a highlighted APAC growth input and Q4 revenue forecast" width="1440" height="800" loading="lazy" decoding="async" />
  <figcaption>Univer’s forecast links a growth assumption to a revenue model. <a href="https://univer.ai/demo/spreadsheets">Open the Univer demo →</a></figcaption>
</figure>

A snapshot gives your app workbook data to load. For a shared document, import to a server document and open its unit ID in two sessions. Change the hours in one, confirm the new total in the other, then export from the second session.

### Jspreadsheet {#jspreadsheet}

Jspreadsheet fits an embedded worksheet where you choose the controls for each column. For a quote, a dropdown could select the service while a numeric cell accepts hours. The [MIT Community Edition](https://jspreadsheet.com/frameworks/javascript-table) allows commercial use. Check the [extension catalog](https://jspreadsheet.com/products) and [license options](https://jspreadsheet.com/pricing) for Formula Pro, Import from XLSX and Export to XLSX. Test the combination you intend to ship.

<figure class="sheet-example">
  <img src="/blog/react-data-grid-jspreadsheet.webp" alt="Jspreadsheet marketing worksheet with a toolbar, channel dropdowns, ratings, and status toggles" width="744" height="406" loading="lazy" decoding="async" />
  <figcaption>Jspreadsheet uses dropdowns, ratings and switches in one campaign sheet. <a href="https://jspreadsheet.com/frameworks/react-data-grid">Open the Jspreadsheet demo →</a></figcaption>
</figure>

Import a template with a merged customer heading. Change the hours, export and reopen it. Check the merge, the selected service and the dependent total separately. Decide whether the recipient needs a working dropdown in Excel or just its selected value.

## Editable grids, formula engines and XLSX generation

### Handsontable {#handsontable}

Choose Handsontable for keyboard-driven data entry, especially when users paste or edit a range of prices. [Handsontable 19](https://handsontable.com/docs/javascript-data-grid/changelog-19/) supports multiple worksheets and XLSX import and export. For live calculations, install [HyperFormula](https://handsontable.com/docs/javascript-data-grid/formulas-installation/) separately. Review the [grid license](https://handsontable.com/docs/javascript-data-grid/license-key/) and [engine license](https://hyperformula.handsontable.com/guide/licensing.html), especially if a server also runs the calculations.

<figure class="sheet-example">
  <img src="/blog/react-data-grid-handsontable.webp" alt="Handsontable React inventory grid with sell dates, column menus, and in-stock checkboxes" width="686" height="379" loading="lazy" decoding="async" />
  <figcaption>Handsontable pairs dates and stock checkboxes in an inventory grid. <a href="https://handsontable.com/docs/react-data-grid/demo/">Open the Handsontable demo →</a></figcaption>
</figure>

For the two-sheet test, connect both grids to one HyperFormula engine as `Inputs` and `Quote`. Change the rate from $90 to $100. At 12 hours, look for $1,200. A working cell in the browser can still become a static value in the export.

Handsontable’s [Excel export options](https://handsontable.com/docs/javascript-data-grid/export-to-excel/) default to values. For two existing instances called `inputsGrid` and `quoteGrid`, include both sheets by name and opt into formulas. This example assumes the cells already occupy the same addresses as in the downloaded workbook, with no extra row or column headers.

```js
const exporter = quoteGrid.getPlugin('exportFile');
if (!exporter.supportsExportFormat('xlsx')) {
  throw new Error('Check XLSX support and the deployment license');
}
await exporter.downloadFileAsync('xlsx', {
  exportFormulas: true,
  colHeaders: false,
  rowHeaders: false,
  sheets: [
    { instance: inputsGrid, name: 'Inputs' },
    { instance: quoteGrid, name: 'Quote' },
  ],
});
```

Check the [XLSX add-on entitlement](https://handsontable.com/docs/javascript-data-grid/export-to-excel/) for formula export. Before reopening in Excel, inspect whether the file contains the cross-sheet formula and a saved result of 1200. Without the Formulas plugin, enabling formula export can turn text beginning with `=` into a live expression. Keep that option off for untrusted text.

### RevoGrid {#revogrid}

Choose RevoGrid if your app already edits records and also needs to open a customer's workbook. [MIT Core](/guide/installation) handles grid editing. For an existing XLSX file, the [Pro workbook guide](https://pro.rv-grid.com/guides/grid-utilities/workbook-editing/) describes two paths. Check the [workbook limits](https://pro.rv-grid.com/guides/grid-utilities/workbook-editing/#workbook-compatibility) before testing a large file. The editing path allows up to 25 MiB compressed and 200,000 projected cells.

- **WorkbookEditingPlugin** uses ExcelJS to open and save the workbook. Check cross-sheet expressions against the [supported functions](https://pro.rv-grid.com/guides/formula/supported-functions).
- **WorkbookValuesPlugin** displays values from a reader you supply. It can show a stale cached amount and cannot save changes back to the original workbook.

<figure class="sheet-example">
  <img src="/blog/vue-data-grid-workbook-cover.webp" alt="RevoGrid Excel Workbook showing a monthly budget, formula bar, and linked worksheet tabs" width="1104" height="621" loading="lazy" decoding="async" />
  <figcaption>RevoGrid Pro shows a monthly budget with a formula bar and four worksheet tabs. <a href="/demo/excel">Open the workbook demo →</a></figcaption>
</figure>

Try editing a merged heading. Only its leading cell should accept an edit. If users design complex workbooks from scratch or rely on formulas outside the supported set, evaluate a workbook editor such as SpreadJS first.

### ExcelJS {#exceljs}

For a scheduled export or a download button, [ExcelJS](https://github.com/exceljs/exceljs#formula-value) reads and writes worksheets, formats and formulas under the [MIT license](https://github.com/exceljs/exceljs/blob/master/LICENSE). It has no editing interface or calculation engine. The [quote above](#workbook-check) shows the part your application owns. It multiplies hours by rate and supplies the result to the writer.

If you already have a UI and only need to evaluate user-written expressions, test HyperFormula on its own. You still need a way to map workbook cells into the engine and write the results back.

## How to test an XLSX round trip

Use the updated 12-hour download as a starting point. Repeat the same steps in each candidate, then run them on an anonymized customer template.

1. **Edit the source.** Change `Inputs!B2` to 15. Leave `Inputs!B3` at 90. Expect $1,350 on the Quote sheet.
2. **Inspect the export before Excel opens it.** Verify that the hours are numeric, `Quote!B2` still references both inputs, the stored result is 1350 and the dollar format survives. A text value of `$1,350` fails this check.
3. **Edit again in the recipient’s spreadsheet.** With automatic calculation enabled, change the rate to 100. Expect $1,500. If the total stays at $1,350, check whether the exporter replaced the formula with a number.

If users mainly paste rows into a database, skip the workbook test and try the [React inventory editor](/blog/react-spreadsheet-copy-paste-validation-undo-redo). If they send an edited file back to a customer, [open the workbook demo](/demo/excel) and run the same checks with their template.

<style scoped>
.sheet-example { margin: 20px 0; }
.sheet-example img { width: 100%; height: auto; border: 1px solid var(--vp-c-divider); border-radius: 8px; }
.sheet-example figcaption { margin-top: 8px; color: var(--vp-c-text-2); font-size: .875rem; line-height: 1.5; }
</style>
