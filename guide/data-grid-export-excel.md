---
title: Export Excel
description: Export RevoGrid Pro data to XLSX, choose the workbook writer and import workflow, and validate layout, styles, frozen panes, merged cells and formulas.
head:
  - - meta
    - name: keywords
      content: RevoGrid Excel export, JavaScript data grid Excel export, export grid to XLSX, Excel data table, spreadsheet export, frozen columns Excel, merged cells Excel, formulas Excel export, Pro data grid
---

# Export Excel

Export production grid views to Excel with [RevoGrid Pro](/pro/). The Pro Excel export is built for teams that need more than a raw data dump: it creates workbook files that keep the structure and feel of the grid your users already work with.

Use Excel export when a report needs to leave the browser as a spreadsheet. The file can include column order, visible columns, frozen panes, styling, merged cells and formulas according to the installed writer and export configuration. Check the workbook independently for any features that matter to your users.

::: tip Pro feature
Excel export and import are part of [RevoGrid Pro](/pro/). Core RevoGrid includes [CSV export](/guide/export.plugin), and browser-side PDF export is available through the [`@revolist/revogrid-pdf-export`](/guide/pdf-export) add-on.
:::

## Why Use Pro Excel Export

- Export `.xlsx` workbooks directly from the grid experience.
- Preserve the visible grid layout so exported files match what users see.
- Keep column order and hidden column state in the workbook output.
- Carry pinned or frozen layout into Excel frozen panes.
- Export styled cells for report-ready workbooks.
- Support merged cells and spanned report layouts.
- Keep formula-driven data useful outside the application.
- Use writer-specific options for file name, sheet name and supported workbook settings.
- Use the appropriate Pro workflow for values-only import or editing an existing workbook.

## What Gets Preserved

RevoGrid Pro Excel export uses the projected grid state, not only the original source array or the mounted DOM cells. The table describes available capabilities; exact fidelity depends on the selected provider, active plugins and configuration.

| Grid capability | Excel export behavior |
| --- | --- |
| Column order | Exports columns in the current visible order. |
| Column visibility | Hidden columns stay out of the exported view. |
| Frozen columns and rows | Maps pinned grid regions to Excel-style frozen panes where supported. |
| Cell styles | Preserves table styling and formatting for a closer visual match. |
| Grouped headers | Keeps structured header layout useful in the workbook. |
| Merged cells | Exports merged and spanned regions from Pro merge workflows. |
| Formulas | Works with the Pro formula pipeline so calculated sheets remain useful after export. |

For the related grid features, see [Column Pinning](/guide/column/pin), [Row Pinning](/guide/row/pin), [Cell Merge](/guide/cell/merge), and [Excel Formulas](/guide/cell/formula).

## Quick Example

The exact plugin registration depends on your Pro package setup, but the export flow is intentionally small: enable the Pro Excel export plugin, then send an export configuration with workbook and sheet options.

```ts
const exportConfig: ExportExcelEvent = {
  sheetName: 'Property Data',
  workbookName: 'Properties.xlsx',
};
```

Use your Pro setup to pass this configuration to `ExportExcelPlugin`. The plugin handles workbook creation from the current grid state.

## Workbook Formats

The bundled sheet writer and the optional ExcelJS adapter target modern `.xlsx` files. With these providers, do not select `.xlsm`, `.xlsb`, `.xls` or `.csv` by changing the workbook filename or a `bookType` setting: a different filename does not convert the file contents. An explicitly configured external writer, such as the optional SheetJS adapter, may support other formats; verify the selected writer’s format and feature support. For CSV, use the [CSV export](/guide/export.plugin).

The appropriate Excel workflow also depends on what you need to preserve:

| Task | Workflow |
| --- | --- |
| Import CSV rows | The export plugin’s `importFile()` method handles CSV, not XLSX. |
| Preview cell values from an uploaded XLSX | Optional values-only reader, such as read-excel-file. Do not assume it preserves a full Excel workbook or recalculates formulas. |
| Open an existing workbook for editing | Workbook editing with an optional ExcelJS provider. Validate worksheet structure and required features on real files. |
| Create a new XLSX from the grid | Sheet export using the bundled or a separately selected writer. |

The reader and writer can be selected independently. Review [Export Providers](https://pro.rv-grid.com/guides/excel-export/providers/) before choosing one. The installed package's TypeScript declarations define the available provider options.

## Writing Options

`writingOptions` is writer-specific. Do not pass an option supported only by another spreadsheet library and assume the selected writer will honor it. Use the exact types from the installed package rather than an untyped configuration object.

For example, in the published Trial 4.13.4, dates from the values-only importer need an explicit date format when passed to the default sheet writer, and ExcelJS exports with vertical merges or additional worksheet layout require careful readback. Test those paths with your exact installed version; do not assume a provider change preserves the full workbook.

Before deploying a spreadsheet workflow, download the file, open or parse it independently, and verify the actual extension and format, row/column coordinates, merged ranges, date/number formats, formula behavior and any additional worksheets. A rendered grid is not proof of full workbook fidelity; unsupported Excel features and formula recalculation can require another workflow. If the grid represents a remote window, an export of that window is not necessarily a report for the entire backend dataset. In Trial 4.13.4, direct Excel export rejects when `InfinityScrollPlugin` owns the source. For complete remote reports, fetch a bounded authorized snapshot explicitly or use an application-owned server export.

## Best Use Cases

Excel export is strongest when users expect the exported file to become a working spreadsheet, not just an archive.

- Financial models with formulas and pinned summary regions.
- Operations dashboards where teams sort, filter, and share workbook snapshots.
- Reporting tables with merged headers, grouped columns, and styled totals.
- Compliance workflows that need offline Excel files for review.
- Internal tools where users already rely on Excel for analysis and handoff.

## Choosing An Export Path

| Requirement | Recommended option |
| --- | --- |
| Raw data download | [Core CSV export](/guide/export.plugin) |
| Excel workbook with layout, styles, formulas, merge, and freeze support | [RevoGrid Pro Excel export](/pro/) |
| Shareable table PDF from the browser | [PDF export add-on](/guide/pdf-export) |
| Advanced spreadsheet-like editing before export | [RevoGrid Pro spreadsheet features](/pro/) |

## Related Pro Features

- [RevoGrid Pro](/pro/)
- [Pro feature comparison](/pro/feature-table)
- [Excel Formulas](/guide/cell/formula)
- [Cell Merge](/guide/cell/merge)
- [Column Pinning](/guide/column/pin)
- [Row Pinning](/guide/row/pin)
- [Pro third-party tools and libraries](/pro/policies/3rdparty)
