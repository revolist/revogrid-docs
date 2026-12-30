# Compare six reporting exports

From a checkout of this repository, use Node.js 24.13+ and a local Chrome or Chromium executable. This example uses the RevoGrid trial registry and AG Grid Enterprise for evaluation. Follow the [RevoGrid](https://rv-grid.com/trial) and [AG Grid](https://www.ag-grid.com/license-pricing/) terms for your deployment.

```sh
cd examples/reporting-exports
npm ci --ignore-scripts
export CHROME_PATH="/path/to/chrome"
npm test
```

On macOS, the standard Google Chrome executable is `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`. The test writes to `results/`. The [published files](../../public/benchmarks/reporting-exports) include the input CSV, six outputs and results.json. The script reuses the article's [source data](../../blog/best-javascript-reporting-libraries/statement.mjs) and [headless Pivot module](../../blog/best-javascript-reporting-libraries/parcel-pivot.mjs).

## What the checks cover

- Each of 125 batches has seven shipments, one credit and two teams. Batch numbers make the references and team names unique. Moving 0 to 124 cents from Wholesale Express to Retail Express keeps each batch at $156 while varying the team totals. The CSV and spreadsheets store integer cents.
- All PDFs use A4 paper, 36 pt margins, 10 pt text and the same four columns. PDF.js extracts text, ignoring whitespace. The test checks the header on each page, all 1,000 lines in order and one final amount due. Text extraction cannot detect clipping. Browser version, fonts, padding and compression can affect layout and file size.
- RevoGrid Pivot runs in Node.js. AG Grid runs in a local headless browser. Both export their pivot results. The custom ExcelJS workbook includes the source data plus a summary sheet with SUMIFS formulas and cached results.
- The test reopens all three files with ExcelJS, checks 250 unique team labels and 500 numeric results, counts formulas in those cells, compares source rows and checks the ZIP entries for native PivotTable and cache parts. It reads cached formula results without recalculating in Excel.

To check recalculation in Excel, open `exceljs.xlsx` with automatic calculation enabled. Increase `Charges!D2` from 3600 to 3700. Expect `Summary!B2` to change from 3600 to 3700 while `Summary!C2` stays at 2850.

## Time PDF and XLSX generation

After installation, keep `CHROME_PATH` set and run `npm run benchmark`. The full benchmark generates large documents in memory and can take several minutes. For one renderer, run e.g. `npm run benchmark -- autotable`. The full run writes `results/timings.json`. A filtered run writes a separate file such as `results/timings-autotable.json`. Individual cases also appear in `results/timings/`. A failed check stops the command before that case can enter the report.

The [timing data](../../public/benchmarks/reporting-exports/timings.json) includes the three observations behind each median, byte counts, output checks, dependency versions and environment. [benchmark.mjs](./benchmark.mjs) runs each combination of renderer and size in a fresh Node process, one at a time. Each process runs one untimed 1,000-row export, then three timed exports. Node collects garbage before each timed run. The browser cases reuse a browser within a case and open a fresh page per export.

The input uses 125, 1,250 or 12,500 batches. Each new batch adds eight rows and two teams. The cent adjustment cycles every 125 batches. Data preparation, package loading, browser and page startup, output checks, file writes and network delivery are outside the timer.

| Case | Work inside the timer |
| --- | --- |
| RevoGrid Pivot | Create the headless controller, group and sum, then generate the XLSX in Node. Version 4.13.4 compresses the workbook. The sheet includes grand totals. |
| AG Grid Enterprise | Start with records in the browser, create the grid in pivot mode, aggregate and call `getDataAsExcel()`. Version 37.0.0 returns an uncompressed workbook from this API. Copying the finished file back to Node happens after timing. |
| ExcelJS summary | Group and sum with a JavaScript Map and write a single worksheet of values in Node. ExcelJS supplies the workbook writer. |
| ExcelJS with details | Group and sum, write all shipment and credit rows on a second sheet, then write one SUMIFS formula with a cached result per team and service. No spreadsheet recalculation is timed. |
| pdfmake and jsPDF AutoTable | Format the input, lay out the four-column table, paginate and generate PDF bytes in Node. |
| Puppeteer | Format the input in Node, send it to Chromium, build the HTML table, print and receive the PDF bytes in Node. The timed run disables PDF tagging. The script appends the rows together in a document fragment. It records `htmlMs` through the DOM update and `printMs` for the print request, including layout and transfer to Node. The downloadable 1,000-row comparison uses tagged output. |

Every timed export goes through the same checks as the downloadable examples. The PDF checks read all pages in order. The workbook checks cover 500, 5,000 or 50,000 numeric results. Timings describe these particular templates and workloads. They do not measure dashboard responsiveness, database queries, concurrent jobs or a cold application launch.

### Large Chromium reports

Puppeteer uses one HTML table for 1,000 or 10,000 rows. At 100,000 rows the worker prints ten sections of 10,000 rows each and closes each page before creating another one. It joins them into a single PDF with pdf-lib. Only the last section prints the balance. Timing includes subsequent page setup, printing, transferring the PDF bytes and merging. The `pageSetupAndMergeMs` field includes all time outside the HTML and print phases.

The original single-table Chromium attempts at 100,000 rows yielded no verified result. We stopped one long run. The Mac restarted during the next attempt, and we couldn't determine the cause. We then reran Puppeteer at all three sizes with the section limit. The published JSON records both start times and contains only completed, verified samples. The other renderers ran before the restart. Memory pressure was high during the large PDF runs. Check the sample spread before comparing medians.

## Compare both grids in Chromium

The [matched grid timings](../../public/benchmarks/reporting-exports/grid-timings.json) are a separate run from the 63 original exports above. We tested AG Grid Enterprise 37.0.0 and an **unreleased local Pivot build** based on `e2af1bc74` using esbuild 0.28.2. The JSON identifies both browser bundles by SHA-256. The published 4.13.4 trial still compresses XLSX. The article's original examples and `npm run benchmark` continue to use that release.

The local build leaves column collapse enabled and writes uncompressed XLSX by default. It batches field discovery, reuses keys for repeated column values, checks whether the number of groups exceeds the summary limit and builds the row hierarchy index on first use. Neither grid receives a drill-down request during this export test.

After installing the example dependencies, set `CHROME_PATH` as above. Supply a compatible Pivot headless bundle that exposes `window.RG.createPivotController`. To compile one from an authorized Pro checkout with dependencies installed, run the following from the example folder. The exact local changes used for this run have yet to ship. Label your own build accurately.

```sh
export PRO_ROOT="/path/to/revogrid-pro"
mkdir -p results
export PIVOT_BUNDLE="$PWD/results/pivot-browser.js"
"$PRO_ROOT/node_modules/.bin/esbuild" "$PRO_ROOT/packages/pivot/src/headless.ts" \
  --bundle --platform=browser --format=iife --global-name=RG --outfile="$PIVOT_BUNDLE"
export PIVOT_BUILD="your Pivot version or source revision"
npm run benchmark:grids
```

[benchmark-grids.mjs](./benchmark-grids.mjs) writes `results/grid-timings.json`. Both grids receive the same rows, group by team, pivot by service, sum integer cents and include row and column grand totals. Pivot uses its default column settings. Each grid gets one 1,000-row warm-up per size, then five timed exports on fresh pages in one Chromium process. The script alternates which grid runs first.

- Preparation starts with loaded code and rows in memory. It ends when Pivot commits its refresh or AG Grid returns from `createGrid()`. AG Grid creates a grid in the page. Pivot uses a headless controller. This phase includes setup and grouping, so it cannot isolate the time spent summing values.
- XLSX time covers `controller.exportXlsx()` or `api.getDataAsExcel()` through the final byte array, including any work deferred until that call. Total time spans both phases. Each median is calculated independently.
- Outside the timer, the script checks that every ZIP entry is stored without compression and reopens every workbook. It verifies all team and service amounts, each team's total, both service totals and the grand total against the input. File transfer, validation and cleanup are excluded.
