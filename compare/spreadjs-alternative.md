---
title: "SpreadJS vs RevoGrid: Editable Data Grids and Excel Workbooks"
pageClass: compare-page spreadjs-alternative-page
description: Compare SpreadJS and RevoGrid for API-backed grids, XLSX editing, formula recalculation and licensing. Try the Vue demo and download a two-sheet workbook.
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
import { useData } from 'vitepress'
import CompareCta from './CompareCta.vue'
import RoomRelease from './RoomRelease.vue'
import modelSource from './room-release.ts?raw'
import componentSource from './RoomRelease.vue?raw'
const { isDark } = useData()
const sourceUrl = source => 'data:text/plain;charset=utf-8,' + encodeURIComponent(source)
</script>

# SpreadJS vs RevoGrid: when to switch and what to keep

**RevoGrid Core is a good SpreadJS alternative when people edit records and your application owns the rules.** A reservations desk can paste quantities into a grid, correct mistakes and send a batch to an API. If the team also needs a weekly spreadsheet, the same records can feed a report template.

Keep **SpreadJS** on the shortlist when planners build the template themselves, connect data sources or write formulas that other sheets depend on. For an existing XLSX that needs a few controlled edits inside your application, compare **RevoGrid Pro Workbook Editing** with SpreadJS using a real file.

[Try the editable grid](#workbook-check) · [Check the saved workbook](#when-the-original-xlsx-has-to-survive) · [Compare licensing](#compare-licensing-for-a-hosted-application)

## SpreadJS vs RevoGrid by workflow

| Requirement | RevoGrid | SpreadJS |
| --- | --- | --- |
| Edit records from an API | [Core editing](/guide/editing) binds columns to record fields. The application handles validation and persistence. | [Worksheet binding](https://developer.mescius.com/spreadjs/docs/features/binding) supports arrays and individual cells. [TableSheet](https://developer.mescius.com/spreadjs/docs/features/tablesheet) adds Data Manager views, relationships and synchronization. |
| Calculate a result | Use application code for fixed rules. For user-authored formulas, check the [Pro function list](https://pro.rv-grid.com/guides/formula/supported-functions) and test the expressions in your file. | TableSheet supports calculated columns and worksheet references. Check whether users need to define those columns themselves. |
| Generate a new XLSX | Use [Pro Excel export](/guide/data-grid-export-excel) for a grid layout, or Core with ExcelJS for a custom report like the one below. | [TableSheet export](https://developer.mescius.com/spreadjs/docs/features/tablesheet/tablesheet-io) writes a worksheet table. Export options affect which features survive. |
| Edit an existing XLSX | [Pro Workbook Editing](https://pro.rv-grid.com/guides/grid-utilities/workbook-editing/) uses ExcelJS. The documented limits are **25 MiB compressed and 200,000 projected cells**. | [Client-side Excel import and export](https://developer.mescius.com/spreadjs/docs/excelimpexp/excelclient) covers named ranges, formulas, validation and protected sheets. Check each direction separately. |
| Let users design the model | Developers configure the grid and decide which editing tools to expose. | [Designer and TableSheet](https://developer.mescius.com/spreadjs/docs/spreadjs-designer-component/spdesignerwork/tablesheet-designer) let users configure data sources, relationships and calculated columns. Check the Designer Ribbon add-on. |

**How we compared them.** We develop RevoGrid. We ran the Vue example, inspected its XLSX files and tested a specific RevoGrid Trial build in Chromium. The SpreadJS column draws on MESCIUS documentation and the public TableSheet demo. We haven’t run these files through SpreadJS.

### What changes if you already use TableSheet?

<figure class="room-figure">
  <img src="/blog/react-data-grid-spreadjs.webp" alt="SpreadJS TableSheet with supplier records, filter menus and a TableSheet1 worksheet tab." width="1035" height="583" loading="lazy" decoding="async" />
  <figcaption>The <a href="https://developer.mescius.com/spreadjs/demos/features/table-sheet/overview/react">SpreadJS TableSheet demo</a> shows supplier records inside a workbook. Check how your application loads and saves those rows before replacing the sheet.</figcaption>
</figure>

A worksheet bound to an array may need only a field mapping. A TableSheet backed by Data Manager can also define how related records load, when changes are submitted and how edits reach the server. Trace one update from the edited cell to the network request before estimating migration work.

There are two Excel export details worth checking before you replace a working screen.

- **TableSheet formatting.** MESCIUS requires `includeBindingSource: true` for [TableSheet Excel export](https://developer.mescius.com/spreadjs/docs/features/tablesheet/tablesheet-io). With `saveAsView: true`, the exported table can include conditional formatting results while omitting icon sets, data bars and data validation.
- **Pivot refresh.** A [PivotTable backed by Data Manager](https://developer.mescius.com/spreadjs/docs/excelimpexp/excelclient) can retain its cached data in Excel. The connection to the original Data Manager source is lost. Ask the recipient to refresh the report with a new booking before signing off.

## Try the same booking in a grid and a workbook {#workbook-check}

The grid below uses **RevoGrid Core**. The app checks each release in JavaScript and uses **ExcelJS** to create a new workbook. The [test of the Pro workbook editor](#when-the-original-xlsx-has-to-survive) follows the demo.

A hotel sets aside 30 rooms for a conference. Guests have booked 22. Holding two more rooms for late arrivals leaves **six** to sell to the public. The reservations desk needs to submit a quantity. The planner wants to try other reserve policies in Excel.

1. Double-click **4** in the **Release** column for B-14. Type **6** and press **Enter**. Check that the JSON preview pairs B-14 with 6.
2. Change **Reserve per block** from 2 to **3**. The limit drops to five. B-14 needs review, the preview disappears and Download XLSX is disabled until you resolve the conflict.
3. Return the reserve to **2** and choose **Download XLSX**. Keep the release at six for the workbook test.

<ClientOnly>
  <RoomRelease :dark="isDark" />
</ClientOnly>

**Reset example** discards unfinished typing and restores the starting quantities and reserve. Only Release is editable in the grid. Leaving the cell commits the edit. Press Escape to cancel it. A blank means the desk has yet to decide. Zero explicitly keeps all remaining rooms. Try both in B-14. Neither the preview nor the download sends data to a service.

### What changes when the planner edits Excel?

In `room-release.xlsx`, open the **Policy** sheet. Change **B2** from 2 to **3** and recalculate. The name `RoomReserve` points to that cell. On **Blocks**, check columns E and F.

| Block | Proposed release | Limit and decision at 2 | Limit and decision at 3 |
| --- | ---: | --- | --- |
| B-14 | 6 | 6 · OK | 5 · Review |
| B-15 | 3 | 6 · OK | 5 · OK |
| B-16 | 0 | 0 · OK | 0 · OK |

For B-14, the limit in `Blocks!E2` uses `MAX(0,C2-D2-RoomReserve)` when the reserve is a nonnegative whole number. Clearing `Policy!B2` or entering −1 or 1.5 leaves the limits blank and marks all three releases **Review**. Entering a numeric zero applies a valid policy with no reserve. The decision in `Blocks!F2` requires a numeric limit and a whole release between zero and that limit.

```text
=IFERROR(IF(AND(ISNUMBER(E2),ISNUMBER(B2),B2>=0,B2=INT(B2),B2<=E2),"OK","Review"),"Review")
```

With a valid policy, clear `Blocks!B2` or enter −1 or 1.5 and expect **Review**. Enter a numeric zero and expect **OK**. These checks assume the held and booked inputs are valid. A service accepting a workbook still needs to validate every release against its current bookings and policy.

[ExcelJS writes formulas and the results you supply](https://github.com/exceljs/exceljs#formula-value). The download requests recalculation on open, but a reader that only exposes saved values may still show the cached **6 · OK** after `Policy!B2` is changed in a file writer. Inspect the formula and its cached value separately, then recalculate in the planner’s Excel version. A cached **OK** should never authorize a release.

We loaded the exported formula text and defined name into HyperFormula 3.3.0, using the workbook’s input values. The engine reproduced the table at reserves 2 and 3, rejected blank, negative and fractional reserves, and accepted numeric zero. Repeat the check on the whole workbook in your candidate editor.

## When the original XLSX has to survive {#when-the-original-xlsx-has-to-survive}

A new report starts from records your application already understands. Editing a customer workbook adds a second obligation. The next person opening the file must still be able to change the policy and trust the result.

For RevoGrid, choose the [workbook editing plugin](https://pro.rv-grid.com/guides/grid-utilities/workbook-editing/) for this test. The values-only preview reads saved results and cannot write changes back. Hidden sheets remain available to supported cross-sheet formulas in the editor. Rich text cells and the non-leading cells in a merge are read-only.

### What we found in the room workbook

We used Core 4.35.0, RevoGrid Trial 4.13.4 and ExcelJS 4.4.0 in Chromium. We opened each file with `WorkbookEditingPlugin`, exported it with `exportBlob()` without editing and read the saved values independently with openpyxl. The table shows the limit and decision for B-14 with six rooms proposed for release.

| File opened | Expected after calculation | Shown in the editor | Saved result |
| --- | --- | --- | --- |
| Downloaded example, reserve 2 | 6 · OK | Blank · Review | 6 · OK |
| Same formulas, reserve changed to 3 by a file writer | 5 · Review | Blank · Review | 6 · OK |
| Simplified limit, reserve 2 | 6 · OK | 6 · OK | 6 · OK |
| Simplified limit, reserve changed to 3 by a file writer | 5 · Review | 5 · Review | 6 · OK |

For the last two rows we replaced the limit formulas in E2 through E4 with `MAX(0,C2-D2-RoomReserve)`, adjusting the row references. This isolates the arithmetic and named reference. It removes the checks for invalid policies, so keep those checks in production. In both reserve-3 files, we deliberately left the old saved results in place before import. The [local script](#room-source) creates all four files in table order.

**The last row matters if another service reads the file.** The person looking at the grid saw a warning. A service reading only the saved decision would have seen approval. These results apply to the tested Trial build. Repeat the check on the version you plan to deploy.

### Acceptance checks for either editor

1. **Save an untouched copy.** Check that `RoomReserve` still points to `Policy!$B$2` and that the limit formula still uses the name. Inspect saved results before opening the file in Excel, which may recalculate them.
2. **Change one input in the editor.** Set the reserve to 3, commit the edit and save a second copy. Check for **5 · Review** on B-14 in the editor, in saved values and after recalculation in Excel. Clear the reserve and verify that all three rows require review.
3. **Repeat with a customer template.** Use a copy with a hidden rate sheet, protected inputs and a printable summary. Confirm that a permitted input changes the total, a locked cell rejects the edit and the printed summary still fits. Include any charts or PivotTables the recipient refreshes.

If the desk passes its API tests while the workbook fails these checks, move the desk first and keep the planner’s existing editor.

## Moving a bound sheet to RevoGrid Core

Capture one successful request and one rejection from your current application. In this example, the desk sends all three block IDs and quantities. It omits the reserve because the server owns that policy.

<figure class="room-figure">
  <img src="/blog/spreadjs-room-release.webp" alt="RevoGrid Core shows a proposed release of six for B-14 against a limit of five. Download XLSX is disabled." width="734" height="400" loading="lazy" decoding="async" />
  <figcaption>The Vue example keeps the proposed six rooms visible while the desk resolves the conflict. The application recalculates the limit after each change.</figcaption>
</figure>

| Existing behavior | What to carry over |
| --- | --- |
| Bound rows | Map field names to `columns[].prop` and pass records to `source`. Use the block ID in requests even after sorting. |
| Editable cells | Mark Block, Held and Booked read-only. Recreate any custom editors and check keyboard navigation, focus and [clipboard paste](/guide/clipboard). |
| Edit events | The Vue component commits single-cell edits in `beforeedit` so the row and its limits are current before a download. It refreshes the preview after range edits through `afteredit`. Reloading discards this local draft. |
| Save and rejection | Have the service read current bookings and policy, validate the entire batch and commit in one transaction. Return the block ID and new limit on conflict. Keep the draft available for correction. |

### Can two desks save at once?

The preview shows the request body only. For a shared service, return a strong ETag with the batch and require the client to send it back in [`If-Match`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/If-Match). Check the revision and write the batch atomically. Advance the revision on each successful write.

Try opening revision 7 at two desks. Desk A raises B-14 to 6 and saves revision 8. Desk B edits only B-15, but its request still contains 4 for B-14. Reject that stale request with HTTP 412 even though every number is within its limit. Keep B’s draft, load revision 8 and let the user reapply the B-15 edit before retrying.

## Compare licensing for a hosted application

Consider a team of four front-end developers working on the same day. All four use the component. The product runs on `desk.example.com` and `planner.example.com`.

| Option | What to include in the estimate |
| --- | --- |
| [RevoGrid Core](/guide/licensing) | MIT license. Keep the copyright and license notice. Budget for your own save logic and report maintenance. |
| [RevoGrid Pro](/pricing) | Four developer seats in this example. The two production hostnames and their end users add no deployment fees. Count front-end contributors even when they work through a wrapper. |
| [SpreadJS](https://developer.mescius.com/spreadjs/licensing) | Four developer licenses and deployment coverage for both production hostnames. Compare named hosts with the Single Domain option. Specify internal or commercial use and include any Designer Ribbon deployment fees. |

For a fair estimate, price the same deliverable over the same period. Include the engineering work to replace Data Manager synchronization, recreate templates and retest them when a customer changes a workbook. Check the applicable agreements for your deployment model.

<CompareCta inline primary-href="/guide/installation" primary-label="Set up RevoGrid Core" secondary-href="/trial" secondary-label="Try RevoGrid Pro" />

## Run the Vue example locally {#room-source}

We used Node.js 24 and Vue 3. The grid uses MIT Core. The application creates a **new** file with ExcelJS on demand. No Pro plugin or SpreadJS license is required for this example.

```sh
npm create --yes vite@9.4.2 room-desk -- --template vue-ts --no-interactive --no-install
cd room-desk
npm install @revolist/vue3-datagrid@4.35.0 @revolist/revogrid@4.35.0 exceljs@4.4.0
```

Save <a :href="sourceUrl(modelSource)" download="room-release.ts">room-release.ts</a> and <a :href="sourceUrl(componentSource)" download="RoomRelease.vue">RoomRelease.vue</a> in `src/` or copy the matching tabs. Replace `src/main.ts` with the third tab and run `npm run dev`.

::: code-group

<<< @/compare/room-release.ts[room-release.ts]

<<< @/compare/RoomRelease.vue[RoomRelease.vue]

```ts [main.ts]
import { createApp } from 'vue'
import App from './RoomRelease.vue'

createApp(App).mount('#app')
```

:::

Save this as `check.mjs` next to `package.json` and run `node check.mjs` in the Vue project. It checks the API payload and creates two pairs of workbooks. In each pair, the `-stale` file has a reserve of 3 and the saved results from reserve 2. Open each file in your editor and use the [four expected results](#what-we-found-in-the-room-workbook) to check recalculation.

```js
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { newBlocks, releaseRequest, createWorkbook } from './src/room-release.ts';

const blocks = newBlocks();
blocks[0].release = '6';
assert.deepEqual(releaseRequest(blocks, 2)[0], { block: 'B-14', release: 6 });
assert.throws(() => releaseRequest(blocks, 3), /B-14/);
await createWorkbook(ExcelJS, blocks, 2).xlsx.writeFile('room-release.xlsx');
const copy = new ExcelJS.Workbook();
await copy.xlsx.readFile('room-release.xlsx');
assert.equal(copy.getWorksheet('Policy').getCell('B2').name, 'RoomReserve');
const saved = copy.getWorksheet('Blocks');
assert.match(saved.getCell('E2').formula, /MAX\(0,C2-D2-RoomReserve\)/);
assert.equal(saved.getCell('E2').result, 6);
assert.equal(saved.getCell('F2').result, 'OK');

// Changing the policy in this file writer leaves saved formula results intact.
copy.getWorksheet('Policy').getCell('B2').value = 3;
await copy.xlsx.writeFile('room-release-stale.xlsx');
const stale = new ExcelJS.Workbook();
await stale.xlsx.readFile('room-release-stale.xlsx');
assert.equal(stale.getWorksheet('Policy').getCell('B2').value, 3);
assert.equal(stale.getWorksheet('Blocks').getCell('E2').result, 6);
assert.equal(stale.getWorksheet('Blocks').getCell('F2').result, 'OK');
// Repeat with only the arithmetic and named reference in the limit column.
const simple = createWorkbook(ExcelJS, blocks, 2);
const sheet = simple.getWorksheet('Blocks');
for (const row of [2, 3, 4]) {
  const limit = sheet.getCell('E' + row);
  limit.value = {
    formula: `MAX(0,C${row}-D${row}-RoomReserve)`,
    result: limit.result,
  };
}
await simple.xlsx.writeFile('room-release-simple.xlsx');
simple.getWorksheet('Policy').getCell('B2').value = 3;
await simple.xlsx.writeFile('room-release-simple-stale.xlsx');
console.log('Created four room-release workbooks');
```

<style scoped>
.room-figure { margin: 20px 0; }
.room-figure img { width: 100%; height: auto; border-radius: 10px; border: 1px solid var(--vp-c-divider); }
.room-figure figcaption { margin-top: 8px; color: var(--vp-c-text-2); font-size: .875rem; line-height: 1.5; }
</style>
