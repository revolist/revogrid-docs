---
title: "SpreadJS Alternative: Editable Grid or Excel Workbook?"
pageClass: compare-page spreadjs-alternative-page
description: Compare SpreadJS and RevoGrid for editable records and Excel workbooks. Edit a room block, then test a named cell and formulas in a two-sheet XLSX file.
image: /blog/spreadjs-alternative.png
outline: deep
aside: true
head:
  - - meta
    - property: og:type
      content: article
  - - meta
    - property: og:image
      content: https://rv-grid.com/blog/spreadjs-alternative.png
  - - meta
    - property: og:image:alt
      content: A hotel room release grid with a reserve per block and an Excel download.
  - - meta
    - name: twitter:card
      content: summary_large_image
  - - meta
    - name: twitter:image
      content: https://rv-grid.com/blog/spreadjs-alternative.png
  - - meta
    - name: twitter:image:alt
      content: A hotel room release grid with a reserve per block and an Excel download.
---

<script setup>
import CompareCta from './CompareCta.vue'
import RoomRelease from './RoomRelease.vue'
</script>

# SpreadJS alternative: do you need a grid or a workbook?

**RevoGrid Core is a good SpreadJS alternative when users edit records that your application owns.** If customers build their own worksheets, change formulas or send a revised workbook back to a partner, keep SpreadJS on the shortlist.

Consider a hotel that sets aside 30 rooms for a conference. Guests have booked 22. The hotel keeps two more rooms for late arrivals, leaving six to sell to the public. The reservations desk needs to submit a block ID and a quantity. The conference planner wants to try different reserve policies in Excel before signing off.

## Compare the JSON request with the Excel workbook {#workbook-check}

Double-click **4** in the Release column for B-14. Enter **6** and press **Enter**. Change **Reserve per block** from 2 to 3. Now only five rooms can go back on sale. The demo hides the JSON preview and disables the download until you resolve the conflict.

<RoomRelease />

Return the reserve to **2** and download the workbook. In Excel, change `Policy!B2` to **3** and recalculate. Look at `Blocks!E2` and `Blocks!F2`. The limit should fall to **5** and the decision should switch to **Review**. B-15 and B-16 should still say **OK**.

The JSON preview contains no policy. It would be enough for a reservation service that already knows the rules and rechecks availability when it receives the request. The workbook carries its own rule so the planner can change it offline. Each limit uses the name `RoomReserve` to refer to `Policy!B2`. The Excel decision formula only checks whether a release exceeds the limit. The browser also rejects blanks, fractions and negative quantities.

RevoGrid Core handles [cell editing](/guide/editing). The example checks the quantities in JavaScript and uses [ExcelJS](https://github.com/exceljs/exceljs#defined-names) to create a **new** workbook in your browser. It sends nothing to a booking service. Preserving a customer’s existing template takes a separate test.

## SpreadJS vs RevoGrid by workflow

| What users need | What to evaluate | Acceptance test |
| --- | --- | --- |
| Release rooms against current bookings | RevoGrid Core with an application API | A new booking arrives while the desk is editing. The service rejects a release that now exceeds the limit. |
| Send the same two-sheet report every Friday | Core with a file writer such as ExcelJS | Open the file in the planner's Excel version and change the reserve. |
| Download the current grid layout | [RevoGrid Pro Excel export](/guide/data-grid-export-excel) | Hide a column and move another. Check the exported column order and visibility. |
| Revise an existing workbook inside the application | [RevoGrid Pro workbook editing](https://pro.rv-grid.com/guides/grid-utilities/workbook-editing/) and [SpreadJS Excel import and export](https://developer.mescius.com/spreadjs/docs/excelimpexp/excelclient) | Open a real file, change one release, save a copy and check the untouched sheets too. |
| Let planners design sheets, add data sources and define calculated columns | [SpreadJS Designer and TableSheet](https://developer.mescius.com/spreadjs/docs/spreadjs-designer-component/spdesignerwork/tablesheet-designer) | Ask a planner to add a second hotel without a developer changing the application. |

SpreadJS also supports [binding arrays of objects to a sheet](https://developer.mescius.com/spreadjs/docs/features/binding). If you already use [TableSheet](https://developer.mescius.com/spreadjs/docs/features/tablesheet), check which jobs its Data Manager performs. Replacing the visible table can leave your team responsible for fetching records, tracking edits and handling rejected updates.

## Moving a bound sheet to RevoGrid Core

Start with the code that runs when the desk clicks Save. If it already sends records, capture one request and response as a regression test. Reuse the field names in the grid and compare the next request against that example.

```js
// Each block has a stable ID, rooms held, bookings and a proposed release.
grid.source = blocks
grid.columns = [
  { prop: 'block', name: 'Block', readonly: true },
  { prop: 'release', name: 'Release' },
  { prop: 'held', name: 'Held', readonly: true },
  { prop: 'booked', name: 'Booked', readonly: true },
]

function releaseRequest(blocks, reserve) {
  return blocks.map(({ block, held, booked, release }) => {
    const limit = Math.max(0, held - booked - reserve)
    if (!/^\d+$/.test(String(release)) || Number(release) > limit) {
      throw new Error(`${block} needs a whole number from 0 to ${limit}`)
    }
    return { block, release: Number(release) }
  })
}
```

A blank means the desk has yet to decide. Zero is an explicit decision to keep the rooms. Test both with [clipboard paste](/guide/clipboard) as well as a single edit. On the server, read current bookings and check the whole batch before committing it in one transaction. If a block fails, return its ID and revised limit so the desk can fix the draft.

## When the original XLSX has to survive

Use the downloaded file as a small test case for each candidate editor. First save an untouched copy. Then repeat with a single quantity change. Comparing the two copies helps distinguish changes introduced by the file converter from changes caused by an edit.

1. In Excel's Name Manager, confirm that `RoomReserve` still points to `Policy!$B$2`. A hard-coded 2 would pass the first visual check.
2. Change the reserve and verify all three decisions. Inspect the formula bar to confirm the limit still uses the named cell.
3. Repeat with a customer workbook. Include the features the planner relies on, such as a hidden rate sheet, protected inputs or a printable summary. Have the planner complete the next task with the saved copy.

MESCIUS lists custom names as supported in both directions in its [client-side Excel compatibility table](https://developer.mescius.com/spreadjs/docs/excelimpexp/excelclient). Check the import and export columns separately for each feature you need. The [RevoGrid Pro compatibility notes](https://pro.rv-grid.com/guides/grid-utilities/workbook-editing/#workbook-compatibility) also describe constraints, including read-only rich text cells. Its values-only preview cannot save changes back to the original workbook. Test the actual editing path before committing to a migration.

If the desk and the planner need different tools, move the desk first. Keep workbook editing available to the planner until the saved file passes those checks.

## Compare licensing for a hosted application

For [SpreadJS](https://developer.mescius.com/spreadjs/licensing), count developers and production hostnames, and check whether you need the Designer Ribbon add-on. [RevoGrid Core uses the MIT license](/guide/licensing). For RevoGrid Pro, count front-end contributors on the project. Additional production hostnames do not add seat fees. Include the time to maintain any report templates you generate yourself.

<CompareCta inline primary-href="/guide/installation" primary-label="Set up RevoGrid Core" secondary-href="/trial" secondary-label="Try RevoGrid Pro" />
