---
title: Best JavaScript Spreadsheet Libraries in 2027
description: "Compare 10 JavaScript spreadsheet libraries for Excel editing, formulas and XLSX import and export. Test your importer with two downloadable workbooks."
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
import workbookSource from './best-javascript-spreadsheet-libraries/WorkbookCheck.vue?raw'
const workbookSourceUrl = 'data:text/plain;charset=utf-8,' + encodeURIComponent(workbookSource)
</script>

# Best JavaScript Spreadsheet Libraries in 2027

A customer sends a quote in Excel. Your team changes the hours, checks the total and sends the workbook back. If that happens inside an app where people already edit orders or budgets, **[RevoGrid Pro](#revogrid)** is our first pick. You can keep the records screen and give the file its own local workbook editor. If estimators design entire workbooks themselves, start with **[SpreadJS](#spreadjs)**. For a nightly job that generates quotes from approved orders, **[ExcelJS](#exceljs)** may be all you need.

One question can change that shortlist. **Who reads the exported file first?** A designer changes an estimate from eight hours to twelve at $90 per hour. After [recalculation in Excel](https://support.microsoft.com/en-us/excel/change-formula-recalculation-iteration-or-precision-in-excel), the quote shows $1,080. In manual mode the previous result can remain visible. A billing service reads $720 from the same file. [Try both files](#workbook-check) to see which amount your software reads.

We build RevoGrid. We reviewed the vendors’ documentation on December 29, 2026. We [tested four quote files](#measured-results) with RevoGrid Trial, ExcelJS and an older SheetJS CE build, then repeated the export tests with RevoGrid source changes and an additional unsupported formula case. The other recommendations come from documentation. We didn’t measure relative speed or rank products by feature count.

## Compare JavaScript spreadsheet libraries by workflow

| Best fit | Library | What to check before you commit |
| --- | --- | --- |
| Edit records and return a customer’s XLSX | [RevoGrid Pro](#revogrid) | Local ExcelJS adapter, supported formulas and workbook size limits. MIT Core covers grid editing. |
| Let users design workbooks in the browser | [SpreadJS](#spreadjs) | Client-side Excel I/O. Price production deployments and the optional Designer Ribbon. |
| Have several users edit one document | [Univer](#univer) | Apache-2.0 core. Budget for the conversion backend and export quotas. |
| Add a spreadsheet to an app with file services | [Syncfusion EJ2](#syncfusion) | Standard Excel open and save use service endpoints. Check Community License eligibility. |
| Build a worksheet with custom cell controls | [Jspreadsheet](#jspreadsheet) | Check commercial parser, exporter and formula extensions separately from MIT CE. |
| Paste and calculate ranges across linked grids | [Handsontable](#handsontable) | Commercial grid. Check XLSX entitlement and HyperFormula integration. |
| Calculate formulas in an existing UI or Node.js | [HyperFormula](#hyperformula) | Headless engine. Version 4 requires a commercial key. Bring your own file adapter. |
| Embed an open-source calculation engine in a browser | [IronCalc](#ironcalc) | MIT or Apache-2.0. Test the WebAssembly engine and XLSX package with your templates. |
| Generate styled XLSX reports | [ExcelJS](#exceljs) | MIT. Your application supplies formula results. Streaming writer available in Node.js. |
| Import Excel and other spreadsheet formats as data | [SheetJS CE](#sheetjs) | Apache-2.0. Reads formula expressions and stored results without recalculating them. |

**Which part of the spreadsheet do you own?** In an order editor, the price belongs to a record such as `lineId: 42`. Sorting can move that record to a different row. In a workbook, a formula might refer to `Inputs!B2`. Moving a row can change the meaning of the quote. And if the only output is a file, nobody needs an editing surface at all. Decide which object you have to save before comparing toolbars.

## Try the two-sheet XLSX test {#workbook-check}

Leave **Hours** at 12 and press Enter or select **Run XLSX check**. The browser writes and reopens two files. Both have 12 in `Inputs!B2`, a rate of 90 in `Inputs!B3` and the same formula in `Quote!B2`. Only the second file updates the saved total.

<WorkbookCheck />

Download both files. Send the one with the old total to your importer first, then the updated file. Keep both out of Excel until you’ve read the results. If the importer returns **720 and 1080**, it reads the saved results. If it returns **1080 twice**, check whether it recalculates the formula or derives the amount from the inputs. If the total is blank, check whether it exposes formula cells separately.

Try **8 hours** as a control. Both files should return $720. Then try **0 hours**. The first file should still return $720 and the updated file should return a numeric zero. A blank from the updated file means the reader or the import mapping may be dropping zero.

### What we measured in the exported files {#measured-results}

**The quote looked right on screen. Would a billing service read the same amount?** In RevoGrid Trial 4.13.4, opening the stale quote and selecting the Quote tab showed $1,080. Exporting without an edit left $720 in the file. A subsequent RevoGrid source change corrected that result without requiring an edit.

We ran the trial in Chromium with Core 4.35.0 and ExcelJS 4.4.0. Alongside the two downloads, we wrote one file without a formula `result` and another with both hours and result set to zero. The widget above uses ExcelJS alone.

| Input | ExcelJS 4.4.0 read | SheetJS CE 0.18.5 read | Trial display | Trial export | Corrected source export |
| --- | --- | --- | --- | --- | --- |
| 12 hours, old total | 720 | 720 | $1,080 | 720 | **1080** |
| 12 hours, current total | 1080 | 1080 | $1,080 | 1080 | 1080 |
| 12 hours, missing result | `undefined` | Cell omitted | $1,080 | Absent | **1080** |
| 0 hours, valid zero | 0 | 0 | $0 | 0 | 0 |

Both export columns show the stored result **without editing**. On December 30, 2026, we ran the workbook reader, calculation engine and writer in an isolated Chromium test against the baseline and the corrected source. The last column describes that source build. Check your installed version before relying on it.

**After an edit**, the trial and the patched writer agreed. Changing `Inputs!B2` to 15 at $90 per hour saved 1350 in both downloadable quotes. We inspected the worksheet XML and read the results with [openpyxl 3.1.5](https://openpyxl.readthedocs.io/en/stable/tutorial.html) in formula and data-only modes. Both files retained numeric hours, the cross-sheet expression and the dollar format.

### Mixed supported and unsupported formulas

We added `=IFERROR(UNSUPPORTEDXYZ(1),0)` in `Quote!C2` with a saved value of 42. The earlier exporter preserved all workbook caches when evaluation encountered the unsupported function. Even changing the hours to 15 left the unrelated quote total at 720.

We repeated the same cases with an unreleased source change that tracks dependencies. In Chromium, the exported quote contained the following values. We reopened both files with openpyxl in data-only mode and checked the original expression in formula mode.

| Mixed workbook | Earlier source | Dependency-aware candidate |
| --- | ---: | ---: |
| Export without edits, Quote!B2 | 720 | 1080 |
| Change hours to 15, Quote!B2 | 720 | 1350 |
| Unsupported expression, Quote!C2 | 42 | 42 |

A separate source regression verified that `IFERROR(C2,0)` with no existing saved result remained uncached and that a dependent with a previously saved value retained it. Strict export rejected an unresolved formula before writing workbook bytes. Fixed array regions and uncertain dependency graphs still use a conservative fallback.

These are results from development builds and a focused source harness. They do not establish Excel parity or availability in the published Trial. For a billing workflow, keep the same checks against the package version you deploy.

There’s a second trap in the zero-hour file. In [ExcelJS 4.4.0](https://github.com/exceljs/exceljs/blob/v4.4.0/lib/doc/cell.js#L749-L766), `cell.value.result` omitted the zero while `cell.result` returned it. The value getter copies only truthy fields. Here’s how to inspect a file without accidentally treating a free service as an unpriced one.

```js
async function readSavedQuote(file) {
  const book = new ExcelJS.Workbook();
  await book.xlsx.load(await file.arrayBuffer());
  const total = book.getWorksheet('Quote')?.getCell('B2');
  if (!total?.formula) throw new Error('Expected a formula in Quote!B2');
  if (typeof total.result !== 'number' || !Number.isFinite(total.result)) {
    throw new Error('No finite numeric result');
  }
  return total.result;
}
```

This checks for a number. It cannot tell whether that number is current. For this fixed template, compare it with hours times rate before billing. If customers write their own formulas, use a calculation engine that understands those expressions or flag the quote for review.

### Why can an XLSX formula return a stale result?

In [SpreadsheetML](https://learn.microsoft.com/en-us/office/open-xml/spreadsheet/working-with-formulas), the `<f>` element stores a formula and the optional `<v>` element stores its last calculated value. At 12 hours, the two versions of `Quote!B2` differ in just that value. Here are the relevant XML elements, with styling omitted.

```xml
<!-- Input changed, previous result retained -->
<c r="B2"><f>Inputs!B2*Inputs!B3</f><v>720</v></c>

<!-- Input changed, result updated -->
<c r="B2"><f>Inputs!B2*Inputs!B3</f><v>1080</v></c>
```

[ExcelJS writes the result you supply](https://github.com/exceljs/exceljs#formula-value). A service that reads `<v>` from the first file will still bill eight hours. Opening and saving the file in a recalculating editor before testing can hide the problem.

The second write supplies the fresh result to an ExcelJS workbook that already has the two sheets. You can also <a :href="workbookSourceUrl" download="WorkbookCheck.vue">download the Vue example</a>.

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

## RevoGrid Pro for editing an existing Excel workbook {#revogrid}

Suppose a sales rep opens a quote from the orders screen. The order has an ID, an approval status and a price in your database. The attachment has its own worksheets, formulas and formatting. Saving the attachment should never silently approve a new price. Keep the two actions separate and show the rep which amount changed before updating the order.

<figure class="sheet-example">
  <img src="/blog/vue-data-grid-workbook-cover.webp" alt="RevoGrid Excel Workbook showing a monthly budget, formula bar, and linked worksheet tabs" width="1104" height="621" loading="lazy" decoding="async" />
  <figcaption>RevoGrid Pro shows a monthly budget with a formula bar and four worksheet tabs. <a href="/demo/excel">Open the workbook demo →</a></figcaption>
</figure>

### Choose the right RevoGrid integration

| The user asks to… | Start with | What gets saved |
| --- | --- | --- |
| Correct a quantity in the order list | [RevoGrid Core](/guide/installation) | Your app saves the edit against the record ID. |
| See what a supplier sent | [WorkbookValuesPlugin](https://pro.rv-grid.com/guides/grid-utilities/workbook-editing/#preview-a-workbook-with-an-optional-reader) with a reader | Read-only preview. A formula may show its previous result or a blank if none was saved. |
| Return an edited copy of the workbook | [WorkbookEditingPlugin](https://pro.rv-grid.com/guides/grid-utilities/workbook-editing/) with ExcelJS | An updated XLSX download or a blob your app can store. |
| Send a new report from grid data | [Grid formula export](https://pro.rv-grid.com/guides/formula/excel-and-clipboard/) | Choose calculated values or opt into live formulas for the recipient. |

### Open a file and save a revised quote

Use a dedicated local `revo-grid` element for the attachment. The following example assumes the element is registered, Pro is configured and `file` comes from a file picker. Register the plugin once per grid. Load another attachment with the same plugin instance after closing the previous workbook.

```js
import ExcelJS from 'exceljs';
import { WorkbookEditingPlugin } from '@revolist/revogrid-pro';

async function setupQuoteEditor(grid) {
  grid.plugins = [...(grid.plugins ?? []), WorkbookEditingPlugin];
  await grid.componentOnReady();
  const editor = await grid.getPlugin(WorkbookEditingPlugin);
  if (!editor) throw new Error('Workbook editor unavailable');
  return editor;
}

const editor = await setupQuoteEditor(grid);
await editor.open(file, { exceljs: ExcelJS, sheetsLabel: 'Quote sheets' });

// Call from the Save button after committing the active cell edit.
async function saveQuote() {
  await editor.exportFile('quote-revised.xlsx');
}
```

Open the updated 12-hour file from the [experiment](#workbook-check). Change the hours to 15 and press Enter before switching sheets. On `Quote`, check for $1,350. Reopen the downloaded file with a reader that exposes the saved formula result and check that total again. If a number looks wrong, use [formula auditing](https://pro.rv-grid.com/guides/grid-utilities/workbook-editing/formula-auditing/) to trace its inputs. To keep revisions on the order, use `await editor.exportBlob()` and upload the blob with the order’s current revision. After persistence succeeds, pass that same blob to `editor.markSaved(blob)` in the tested build. Check for newer unsaved edits before closing. For a user-initiated close, use `requestClose()` with a discard confirmation.

**Check these limits with a real template.** The [workbook editor](https://pro.rv-grid.com/guides/grid-utilities/workbook-editing/#workbook-compatibility) accepts up to 25 MiB compressed and 200,000 projected cells. A small compressed file can still exceed the cell limit. At least one worksheet must be visible. Only the leading cell of a merged range is editable.

Supported formulas can reference another sheet in the same file, including a hidden rates sheet. A link to a separate `Rates.xlsx` falls outside the [supported formula syntax](https://pro.rv-grid.com/guides/formula/supported-functions/). Also try the [structural edits](https://pro.rv-grid.com/guides/grid-utilities/workbook-editing/structure/) estimators make. Inserting a row through a referenced range can be rejected even when changing a quantity works. If designing and restructuring complex templates is the main job, compare SpreadJS with that exact file.

In a development-source regression, we inserted a row into a table with two amounts, 10 and 20, and entered 5. The exported SUM range expanded from `A2:A3` to `A2:A4`. Its cached total was 35 and a dependent formula on a second sheet saved 70. Reopening the original workbook still returned 30 and 60. A separate source regression rejected dimension changes with fixed arrays, including a fixed array on another worksheet. An isolated editor harness also verified undo of a row insertion and reopening the restored XLSX.

We also tested a proposed package inventory that compares features before and after serialization. It detected missing chart and drawing parts and their relationships, and inspected defined names, tables, validation rules, conditional formatting and print areas. A comparison of package entries and counts cannot detect every semantic change to a chart, format or formula. The proposed downloader requires approval when it detects a possible loss. In the proposed API, application-managed uploads can call `getPackageLosses(blob)` on the exact exported Blob before sending it.

For remote storage, a source example uses HTTP `If-Match` with a strong ETag. Its tests covered conflicting edits and changes made during upload. On conflict, keep the local edits open, show the newer server copy for review, and retry against its revision after merging.

## Browser spreadsheet editors for custom workbooks

### SpreadJS {#spreadjs}

Choose SpreadJS when estimators build their own templates, insert cost lines and maintain formulas. MESCIUS documents a [calculation engine](https://developer.mescius.com/spreadjs/javascript-excel-features) and [client-side Excel import and export](https://developer.mescius.com/spreadjs/docs/v20/excelimpexp/excelclient). That makes it a candidate when files must stay on the device. Check the [developer and production hostname licenses](https://developer.mescius.com/spreadjs/licensing/) for your deployment. Include the Designer Ribbon add-on if you want to embed that authoring interface.

<figure class="sheet-example">
  <img src="/blog/react-data-grid-spreadjs.webp" alt="SpreadJS React TableSheet showing sortable supplier columns, banded rows, and a worksheet tab" width="1035" height="583" loading="lazy" decoding="async" />
  <figcaption>SpreadJS TableSheet places a sortable supplier list inside a worksheet. <a href="https://developer.mescius.com/spreadjs/demos/features/table-sheet/overview/react">Open the SpreadJS demo →</a></figcaption>
</figure>

If an estimate includes charts, check a chart type the editor cannot draw. [SpreadJS v20](https://developer.mescius.com/spreadjs/docs/v20/features/Charts/preserve-unsupported-charts) converts unsupported charts to column charts by default. To preserve one for export, enable `sheet.charts.preserveUnsupportedChart(true)` on the relevant worksheet. Check the returned file in Excel even if every total matches.

For a structural test, add a second cost line and sum both lines. Insert a third line between them. Export and inspect the formula range as well as the total. A correct cached number can hide a range that will break on the next edit.

### Univer {#univer}

Choose Univer when two people need to edit the same quote. The [Apache-2.0 core](https://github.com/dream-num/univer) covers the editor. Univer also publishes [Apache-2.0 server packages](https://docs.univer.ai/server/collaboration/extensions/exchange) for its collaboration stack. The underlying conversion engine enforces export licenses and monthly quotas. The [XLSX conversion APIs](https://docs.univer.ai/guides/sheets/features/import-export) require a backend even if you only import a snapshot into your app. Rule out that workflow if files cannot leave the browser.

<figure class="sheet-example">
  <img src="/blog/univer-sheets-forecast.webp" alt="Univer Sheets dashboard with a highlighted APAC growth input and Q4 revenue forecast" width="1440" height="800" loading="lazy" decoding="async" />
  <figcaption>Univer’s forecast links a growth assumption to a revenue model. <a href="https://univer.ai/demo/spreadsheets">Open the Univer demo →</a></figcaption>
</figure>

The [Univer converter](https://docs.univer.ai/overview/features/shared/file-conversion) recalculates supported formulas during XLSX import and export. We’d therefore expect $1,080 from both downloads on import. We didn’t run that server test. An unavailable external workbook can cause the converter to keep a cached result, so repeat the test with your linked rate card. For a team moving from [Luckysheet](https://github.com/dream-num/Luckysheet), the maintainers recommend Univer and archived the old repository in October 2025.

A snapshot gives your app workbook data to load. For a shared document, import to a server document and open its unit ID in two sessions. Change the hours in one, confirm the new total in the other, then export from the second session.

### Syncfusion EJ2 Spreadsheet {#syncfusion}

Syncfusion is worth a trial if your application already has a document service. The [Spreadsheet API](https://ej2.syncfusion.com/documentation/api/spreadsheet/) exposes `openUrl` and `saveUrl`. The open service converts the uploaded file into a model for the browser, and the save service turns the edited model back into a file. You can also persist the spreadsheet as JSON between editing sessions.

That distinction matters for a draft quote. Save the draft, reload it in another session, then generate the XLSX. Check that the conversion service receives the latest hours. Measure upload, conversion and download separately on a slow connection. If files must stay on the device, try the local RevoGrid or SpreadJS workflow first. Syncfusion offers a [Community License](https://www.syncfusion.com/products/communitylicense) for eligible teams alongside its commercial plans.

### Jspreadsheet {#jspreadsheet}

Jspreadsheet fits an embedded worksheet where you choose the controls for each column. For a quote, a dropdown could select the service while a numeric cell accepts hours. The [MIT Community Edition](https://jspreadsheet.com/frameworks/javascript-table) allows commercial use. Check the [extension catalog](https://jspreadsheet.com/products) and [license options](https://jspreadsheet.com/pricing) for Formula Pro, Import from XLSX and Export to XLSX. Test the combination you intend to ship.

<figure class="sheet-example">
  <img src="/blog/react-data-grid-jspreadsheet.webp" alt="Jspreadsheet marketing worksheet with a toolbar, channel dropdowns, ratings, and status toggles" width="744" height="406" loading="lazy" decoding="async" />
  <figcaption>Jspreadsheet uses dropdowns, ratings and switches in one campaign sheet. <a href="https://jspreadsheet.com/frameworks/react-data-grid">Open the Jspreadsheet demo →</a></figcaption>
</figure>

The [XLSX parser](https://jspreadsheet.com/docs/examples/xlsx-parser) converts a file into worksheet configuration locally. Import a template with a merged customer heading. Change the hours, export and reopen it. Check the merge, the selected service and the dependent total separately. Decide whether the recipient needs a working dropdown in Excel or just its selected value.

## Handsontable and HyperFormula for linked calculations

### Handsontable {#handsontable}

Choose Handsontable for keyboard-driven data entry, especially when users paste or edit a range of prices. [Handsontable 19](https://handsontable.com/docs/javascript-data-grid/changelog-19/) supports multiple worksheets and XLSX import and export. For live calculations, install [HyperFormula](https://handsontable.com/docs/javascript-data-grid/formulas-installation/) separately. Review the [grid license](https://handsontable.com/docs/javascript-data-grid/license-key/) and [engine license](https://handsontable.com/docs/hyperformula/guide/release-notes), especially if a server also runs the calculations.

<figure class="sheet-example">
  <img src="/blog/react-data-grid-handsontable.webp" alt="Handsontable React inventory grid with sell dates, column menus, and in-stock checkboxes" width="686" height="379" loading="lazy" decoding="async" />
  <figcaption>Handsontable pairs dates and stock checkboxes in an inventory grid. <a href="https://handsontable.com/docs/react-data-grid/demo/">Open the Handsontable demo →</a></figcaption>
</figure>

With the [XLSX importer](https://handsontable.com/docs/javascript-data-grid/import-from-excel/), enable the Formulas plugin before loading a sheet. Without it, the grid can receive cached values while the expressions appear separately in `result.formulas`. Check the import report before trusting a correct-looking total. For the two-sheet test, connect both grids to one HyperFormula engine as `Inputs` and `Quote`. Change the rate from $90 to $100. At 12 hours, look for $1,200. A working cell in the browser can still become a static value in the export.

Handsontable’s [Excel export options](https://handsontable.com/docs/javascript-data-grid/export-to-excel/) default to values. For two existing instances called `inputsGrid` and `quoteGrid`, include both sheets by name and opt into formulas. Set the hours and rate cells to `type: 'numeric'` so they export as numbers. This example assumes the cells already occupy the same addresses as in the downloaded workbook, with no extra row or column headers.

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

### HyperFormula {#hyperformula}

If the quote lives in a custom form, you can calculate it without rendering a spreadsheet. [HyperFormula](https://handsontable.com/docs/hyperformula/) runs in a browser or Node.js. Load the inputs and expressions into one engine, change the hours and read the dependent total. Your code still needs to map worksheet names, addresses and types into the engine and pass results back to a writer.

Two details can change the decision. The [version 4 release](https://handsontable.com/docs/hyperformula/guide/release-notes) removed the GPLv3 option available through 3.5.0. A project using the old `gpl-v3` key needs a licensing decision before upgrading. And the [engine limitations](https://handsontable.com/docs/hyperformula/guide/known-limitations) include Excel structured references. If the customer uses `SUM(Items[Amount])`, add that exact expression to your trial. Passing a multiplication test says little about a table-based estimate.

### IronCalc {#ironcalc}

If you need a permissive license for embedded calculations, try [IronCalc](https://github.com/ironcalc/IronCalc). Its Rust engine runs in the browser through [WebAssembly bindings](https://ironcalc.dev/wasm/index.html). The project offers `@ironcalc/wasm` for the engine and `@ironcalc/wasm-xlsx` for workbook I/O under MIT or Apache-2.0 terms.

For a quoting form, test the engine on its own first. Change a rate and check every dependent total. Then add the XLSX package and compare the returned template with the original. Measure the first workbook open with an empty browser cache to include the cost of loading WebAssembly. This is a useful alternative to HyperFormula when your team already owns the editing UI.

## ExcelJS vs SheetJS for file processing

### ExcelJS {#exceljs}

For a scheduled export or a download button, [ExcelJS](https://github.com/exceljs/exceljs#formula-value) reads and writes worksheets, formats and formulas under the [MIT license](https://github.com/exceljs/exceljs/blob/master/LICENSE). It has no editing interface or calculation engine. The [quote above](#workbook-check) shows the part your application owns. It multiplies hours by rate and supplies the result to the writer.

For a large report in Node.js, the [streaming writer](https://github.com/exceljs/exceljs#streaming-xlsx-writer) lets you commit rows as you go. Once committed, a row is gone from the editable model. If the total belongs at the top, compute it before writing that row or put a summary at the bottom. The browser build uses the in-memory document API.

### SheetJS Community Edition {#sheetjs}

Choose [SheetJS CE](https://docs.sheetjs.com/docs/) when suppliers send a mixture of XLS, XLSX, CSV and ODS files and you want to normalize them into records. The [Apache-2.0 edition](https://docs.sheetjs.com/docs/miscellany/license/) lets you inspect a cell before mapping it into an order. Its [formula model](https://docs.sheetjs.com/docs/csf/features/formulae/) separates the expression in `f` from the saved value in `v`. Formula evaluation is a separate Pro capability.

Our [0.18.5 test build](https://github.com/SheetJS/sheetjs/tree/0400a87e622887ec83f6bcde9d0ad3ce99ee13f8) matches the older public npm release. With `cellFormula: true`, it omitted `Quote!B2` entirely when the result was absent. Enabling `sheetStubs` exposed the formula with type `z` and a placeholder zero. Rejecting that type matters if a real zero is valid. [SheetJS recommends its own distribution](https://docs.sheetjs.com/docs/getting-started/installation/nodejs/) because the public registry is behind. Repeat the test on your installed version before relying on that behavior.

Try this with each download. The example assumes a browser `File` and the SheetJS `XLSX` module.

```js
async function inspectQuote(file) {
  const book = XLSX.read(await file.arrayBuffer(), { cellFormula: true, sheetStubs: true });
  const total = book.Sheets.Quote?.B2;
  if (!total) throw new Error('Missing Quote!B2');
  if (total.t !== 'n') throw new Error('Expected a numeric quote total');
  return { formula: total.f, saved: total.v, type: total.t };
}
```

For 12 hours, expect the same formula string in both files and two different numeric values. Keep a missing result distinct from zero. A blank can mean the writer never calculated the quote, while zero might be a valid discount.

**ExcelJS or SheetJS?** For a styled XLSX generated from known data, start with ExcelJS. For a mixed-format import queue, start with SheetJS CE. If the customer has to edit formulas in your app, either choice leaves you with an editor and calculation engine to integrate.

## How to test an XLSX round trip

Use the updated 12-hour download as a starting point. Repeat the same steps in each candidate, then run them on an anonymized customer template.

1. **Edit the source.** Change `Inputs!B2` to 15. Leave `Inputs!B3` at 90. Expect $1,350 on the Quote sheet.
2. **Inspect the export before Excel opens it.** Verify that the hours are numeric, `Quote!B2` still references both inputs, the stored result is 1350 and the dollar format survives. A text value of `$1,350` fails this check.
3. **Edit again in the recipient’s spreadsheet.** With automatic calculation enabled, change the rate to 100. Expect $1,500. If the total stays at $1,350, check whether the exporter replaced the formula with a number.

### What else should survive a round trip?

The quote isolates one failure. For a purchasing decision, take one anonymized workbook from each team that sends you files. Agree on which losses should block a release before running the trial.

| Add to the test file | Action | What to inspect after saving |
| --- | --- | --- |
| A hidden rate sheet and a named discount | Change the discount | Both references still resolve. The rate sheet stays hidden. |
| A product code `00127` and a date | Sort by date and export | The code keeps both zeros. The date still sorts chronologically. |
| A dropdown and a protected price cell | Paste across both | Check which edits were accepted and whether Excel still enforces the rules. |
| A chart tied to line items | Insert a line inside the source range | Inspect the series range and chart after reopening. |
| A formula your editor cannot evaluate | Edit an unrelated cell | Look for a warning, a retained expression or an unexpected static value. |
| A typical month-end file | Open, edit, undo and save on a user’s laptop | Record time to first edit, save time, peak memory and output size. |

Record **passed**, **failed**, **blocked** or **untested** for each mandatory check, with the package version and license tier. A rejected edit with a clear message may be acceptable for a read-only review. A silently changed invoice total should rule out that export path.

If users mainly paste rows into a database, skip the workbook test and try the [React inventory editor](/blog/react-spreadsheet-copy-paste-validation-undo-redo). If they send an edited file back to a customer, [open the workbook demo](/demo/excel) and run the same checks with their template.

<style scoped>
.sheet-example { margin: 20px 0; }
.sheet-example img { width: 100%; height: auto; border: 1px solid var(--vp-c-divider); border-radius: 8px; }
.sheet-example figcaption { margin-top: 8px; color: var(--vp-c-text-2); font-size: .875rem; line-height: 1.5; }
</style>
