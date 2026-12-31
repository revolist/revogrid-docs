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
import { useData } from 'vitepress'
import CompareCta from './CompareCta.vue'
import RoomRelease from './RoomRelease.vue'
import modelSource from './room-release.ts?raw'
import componentSource from './RoomRelease.vue?raw'
const { isDark } = useData()
const sourceUrl = source => 'data:text/plain;charset=utf-8,' + encodeURIComponent(source)
</script>

# SpreadJS alternative: do you need a grid or a workbook?

**Look at what the Save button sends.** If it sends record IDs and quantities to an API, try RevoGrid Core. If users rearrange worksheets, write formulas and send a revised workbook back to a partner, keep SpreadJS on the shortlist. Generating a fresh report is a third option. A grid and an XLSX writer can handle that job together.

We make RevoGrid. We tested the grid and file writer below. The SpreadJS comparison uses MESCIUS documentation and its public demo. We haven’t put a customer workbook through both editors.

## Compare the JSON request with the Excel workbook {#workbook-check}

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

## SpreadJS vs RevoGrid by workflow

| What users need | What to evaluate | Acceptance test |
| --- | --- | --- |
| Release rooms against current bookings | [RevoGrid Core editing](/guide/editing) plus your API, or [SpreadJS TableSheet](https://developer.mescius.com/spreadjs/docs/features/tablesheet) with Data Manager | A booking arrives while the desk edits. The service rejects a release that now exceeds the limit. |
| Send the same two-sheet report every Friday | MIT Core with the ExcelJS writer above, or [SpreadJS TableSheet export](https://developer.mescius.com/spreadjs/docs/features/tablesheet/tablesheet-io) for an existing bound sheet | Change the reserve and check all three decisions. |
| Download the current grid layout | [RevoGrid Pro Excel export](/guide/data-grid-export-excel) | Hide a column and move another. Check the exported column order and visibility. |
| Revise an existing workbook in the browser | [RevoGrid Pro workbook editing](https://pro.rv-grid.com/guides/grid-utilities/workbook-editing/) has [limits of 25 MiB compressed and 200,000 projected cells](https://pro.rv-grid.com/guides/grid-utilities/workbook-editing/#workbook-compatibility). Compare [SpreadJS Excel import and export](https://developer.mescius.com/spreadjs/docs/excelimpexp/excelclient) | Save a copy after one edit. Check the untouched sheets too. |
| Let planners design sheets, add data sources and define calculated columns | [SpreadJS Designer and TableSheet](https://developer.mescius.com/spreadjs/docs/spreadjs-designer-component/spdesignerwork/tablesheet-designer) | Ask a planner to add a second hotel without changing the app code. |

<figure class="room-figure">
  <img src="/blog/react-data-grid-spreadjs.webp" alt="SpreadJS TableSheet with supplier records, filter menus and a TableSheet1 worksheet tab." width="1035" height="583" loading="lazy" decoding="async" />
  <figcaption>The <a href="https://developer.mescius.com/spreadjs/demos/features/table-sheet/overview/react">SpreadJS TableSheet demo</a> shows supplier records inside a workbook. Check how your application loads and saves those rows before replacing the sheet.</figcaption>
</figure>

SpreadJS can [bind an array of objects to a sheet](https://developer.mescius.com/spreadjs/docs/features/binding). If you use TableSheet, inventory the jobs Data Manager performs. Your replacement may need to fetch records, track pending edits and handle rejected updates.

Already using TableSheet? MESCIUS documents an [Excel export to a worksheet table](https://developer.mescius.com/spreadjs/docs/features/tablesheet/tablesheet-io) with `includeBindingSource: true`. With `saveAsView: true`, check the output for missing icon sets, data bars and validation. If the existing export meets the planner’s requirements, you can keep it.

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

### Run the Vue example locally {#room-source}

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

To check the API payload and the file separately, save this as `check.mjs` next to `package.json` and run `node check.mjs`. Reading the saved file checks the formula text and cached value. Use the policy change above to test recalculation.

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
console.log('Saved workbook and stale-result checks passed');
```

## When the original XLSX has to survive

Use the downloaded file as a small test case for each candidate editor. First save an untouched copy. Then repeat with a single quantity change. Comparing the two copies helps distinguish changes introduced by the file converter from changes caused by an edit.

1. In Excel's Name Manager, confirm that `RoomReserve` still points to `Policy!$B$2`. A hard-coded 2 would pass the first visual check.
2. Change the reserve and verify all three decisions. Inspect the formula bar to confirm the limit still uses the named cell. Clear the reserve and confirm all three decisions read **Review** after calculation.
3. Repeat with a customer workbook. Include the features the planner relies on, such as a hidden rate sheet, protected inputs or a printable summary. Have the planner complete the next task with the saved copy.

MESCIUS lists custom names as supported in both directions in its [client-side Excel compatibility table](https://developer.mescius.com/spreadjs/docs/excelimpexp/excelclient). Check the import and export columns separately for each feature you need. The [RevoGrid Pro compatibility notes](https://pro.rv-grid.com/guides/grid-utilities/workbook-editing/#workbook-compatibility) also describe constraints, including read-only rich text cells. Its values-only preview cannot save changes back to the original workbook. Test the actual editing path before committing to a migration.

If the desk and the planner need different tools, move the desk first. Keep workbook editing available to the planner until the saved file passes those checks.

## Compare licensing for a hosted application

As of December 2026, [SpreadJS licensing](https://developer.mescius.com/spreadjs/licensing) covers individual developers and production hostnames. Check internal versus commercial deployment terms and whether you need the Designer Ribbon add-on. For SaaS, compare named hostnames with the Single Domain option for subdomains or Unlimited Domain for multiple domains. [RevoGrid Core uses the MIT license](/guide/licensing). For RevoGrid Pro, count front-end contributors on the project. For hosted applications, additional production hostnames do not add Pro seat fees. Include the time to maintain any report templates you generate yourself.

<CompareCta inline primary-href="/guide/installation" primary-label="Set up RevoGrid Core" secondary-href="/trial" secondary-label="Try RevoGrid Pro" />

<style scoped>
.room-figure { margin: 20px 0; }
.room-figure img { width: 100%; height: auto; border-radius: 10px; border: 1px solid var(--vp-c-divider); }
.room-figure figcaption { margin-top: 8px; color: var(--vp-c-text-2); font-size: .875rem; line-height: 1.5; }
</style>
