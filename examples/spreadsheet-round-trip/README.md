# Spreadsheet clipboard and XLSX round trip

Run these adapters locally with Node 24, npm and Google Chrome. The fixture contains 100 order labels, decimal amounts and dates. The runner reads the input workbook, writes its formatted cell values to the browser clipboard as tab-separated plain text, pastes into the grid, corrects the first order label with a second paste and downloads an XLSX workbook. It checks every data value and counts native numeric and date-formatted cells. The date count uses SheetJS with `cellDates: true`.

## Run the public adapters

From this directory:

```sh
npm ci --legacy-peer-deps
npm run build -- ag glide handsontable mui slick tabulator
npm test -- ag glide handsontable mui muiTyped slick tabulator
```

The test uses isolated browser contexts and a loopback HTTP server. The first six adapters use the pinned public packages. AG Grid Enterprise and MUI X Premium run locally for evaluation. Handsontable uses its [18.1 evaluation setting](https://handsontable.com/docs/18.1/javascript-data-grid/license-key/) and the ExcelJS-backed export plugin. Follow each vendor’s license when using its packages. Only the test sources and generated workbooks are shared here.

## Include RevoGrid Pro

To repeat the RevoGrid case, make `@revolist/revogrid-pro@4.6.1` available through your licensed package setup; the public dependency lock already includes Core 4.34.0. Then run:

```sh
npm run build -- revo
npm test -- revo
```

<a id="repeat-the-typed-revogrid-run"></a>

## Repeat the typed export comparison

Use Core 4.35.0 and Pro 4.13.4 for the December 26 rerun. After installing the pinned benchmark dependencies, install these two packages using your licensed Pro registry configuration:

```sh
npm install --no-save --package-lock=false --legacy-peer-deps @revolist/revogrid@4.35.0 @revolist/revogrid-pro@4.13.4
npm run build -- revo mui ag
TZ=UTC npm test -- revo revoTyped mui muiTyped ag agTyped
```

The [RevoGrid adapter](adapters/revo.js) uses the same grid and export plugin in both setups. In the typed run, the range-edit handler parses the amount as a number and the order date as a UTC date. The date column sets the Excel format to `yyyy-mm-dd`. The runner reads the actual browser download with SheetJS and requires 100 numeric amounts and 100 Excel dates in the typed cases. Setting the Node reader and browser to UTC keeps date-only comparisons consistent across machines.

The [AG Grid adapter](adapters/ag.js) uses number and date-string columns in its typed run. The date column uses the DateTime Excel style with the same date format. The [MUI X adapter](adapters/mui.jsx) uses the column paste parsers for its typed setup.

## Check free range paste and existing workbook editing

Use the same installed versions as the typed export comparison:

```sh
npm run build -- corepaste agcommunity workbook
TZ=UTC node feature-checks.mjs
```

[The browser test](feature-checks.mjs) creates a three-sheet XLSX and opens it with RevoGrid Pro. It checks cross-sheet formula recalculation and auditing, cell protection, and validation, then reopens the exported workbook with ExcelJS and the grid. It also pastes the original 100-row fixture into RevoGrid Core and AG Grid Community, and verifies that the Community grid accepts a normal single-cell edit.

## Outputs

The runner generates `orders.xlsx`, its plain-text representation `orders.tsv`, and one JSON report and downloaded XLSX per case in `results/`. A failed paste, correction or workbook comparison sets a nonzero exit status. Numeric and date counts are observations in the text-column runs. The `revoTyped`, `muiTyped`, and `agTyped` controls require all 100 amounts and all 100 dates to retain their types.

Glide’s adapter supplies its own SheetJS workbook writer. The other adapters call the grid’s export plugin, service or API. The test exercises the plain-text clipboard path. Copying rich HTML from desktop Excel, importing an XLSX file into a grid, and using a typed-column setup for every library are different experiments.
