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

## Repeat the typed RevoGrid run

Use Core 4.35.0 and Pro 4.13.4 for the December 26 rerun. After installing the pinned benchmark dependencies, install these two packages using your licensed Pro registry configuration:

```sh
npm install --no-save --package-lock=false --legacy-peer-deps @revolist/revogrid@4.35.0 @revolist/revogrid-pro@4.13.4
npm run build -- revo mui ag
TZ=UTC npm test -- revo revoTyped mui muiTyped ag
```

The [RevoGrid adapter](adapters/revo.js) uses the same grid and export plugin in both setups. In the typed run, the range-edit handler parses the amount as a number and the order date as a UTC date. The date column sets the Excel format to `yyyy-mm-dd`. The runner reads the actual browser download with SheetJS and requires 100 numeric amounts and 100 Excel dates in the typed cases. Setting the Node reader and browser to UTC keeps date-only comparisons consistent across machines.

## Outputs

The runner generates `orders.xlsx`, its plain-text representation `orders.tsv`, and one JSON report and downloaded XLSX per case in `results/`. A failed paste, correction or workbook comparison sets a nonzero exit status. Numeric and date counts are observations in the text-column runs. The `revoTyped` and `muiTyped` controls require all 100 amounts and all 100 dates to retain their types.

Glide’s adapter supplies its own SheetJS workbook writer. The other adapters call the grid’s export plugin, service or API. The test exercises the plain-text clipboard path. Copying rich HTML from desktop Excel, importing an XLSX file into a grid, and using a typed-column setup for every library are different experiments.
