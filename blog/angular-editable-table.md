---
title: Angular Editable Table with Validation Using RevoGrid
description: Build an editable Angular table with RevoGrid and signals. Validate stock limits across two cells, keep invalid drafts visible and discard edits safely.
cardTitle: Build an editable Angular table with validation
excerpt: A buyer raises the minimum stock level before changing the maximum. Keep both cells editable and show exactly which limits are in effect.
date: 2026-12-27
author: RevoGrid Team
category: Data Grid
image: /blog/angular-editable-table.png
imageAlt: "Angular stock editor comparing draft minimum and maximum quantities with the applied limits"
demoUrl: "#stock-editor"
tags: ["Angular", "Data Grid", "Validation", "TypeScript"]
---

<script setup>
import StockDemo from './angular-editable-table/StockDemo.vue'
import stockSource from './angular-editable-table/stock.ts?raw'
import editorSource from './angular-editable-table/stock-editor.ts?raw'
const sourceUrl = source => 'data:text/plain;charset=utf-8,' + encodeURIComponent(source)
</script>

# Build an editable Angular table with validation

A buyer wants to change the stock range for bolts from **12–30** to **35–60**. She enters 35 first. For a moment the minimum exceeds the maximum. If the table rejects her first edit, she has to work out which cell to change first.

In this Angular example, the grid keeps 35 visible and explains the problem. The original range stays in effect until both limits make sense and the buyer clicks **Apply changes**. Use the MIT edition of [RevoGrid Core](/guide/angular/) for inline editing. Keep a separate draft in an Angular signal and validate the whole table after each committed cell edit. The application owns the rules, error messages and Apply button. This example needs no Pro plugin.

[Try the editor](#stock-editor) · [Download the Angular source](#install-the-angular-grid) · [Test the validator](#test-the-validator)

## Try changing the minimum first {#stock-editor}

1. Click **Try invalid edit**. In the Bolts row, Min becomes 35 and Max stays at 30. Check the **Applied** column and the warning below the table.
2. Double-click **30** in Max, select the existing value, type **60** and press Enter. On a touch screen, tap **Set Max to 60**. The warning clears. Click **Apply changes** to see **35–60** in Applied.
3. Click **Fix minimum** to try a different pair, then click **Discard**. The editor restores **35–60**, even though the page started at **12–30**.

<ClientOnly>
  <StockDemo />
</ClientOnly>

**Try invalid edit** sets the Bolts draft to 35–30. **Fix minimum** sets Min to 18 and **Set Max to 60** changes Max to 60. All three shortcuts leave the other rows alone. Apply updates this page’s in-memory copy. Reload to reset the example.

<figure class="stock-example">
  <img src="/blog/angular-editable-table/applied.webp" width="1436" height="756" loading="lazy" decoding="async" alt="Angular stock editor after applying 35–60 for Bolts. No parts have pending edits and Apply and Discard are disabled." />
  <figcaption>After Apply, Bolts shows 35–60 in Applied. The next Discard returns to that pair.</figcaption>
</figure>

## Install the Angular grid {#install-the-angular-grid}

Use a [Node.js version supported by Angular 22](https://angular.dev/reference/versions). We used Node.js 24.22.1 and npm. These commands create a standalone app. If you already have an Angular 22 app, run just the install command at its root.

```sh
npx --yes @angular/cli@22 new stock-table --standalone --ssr=false --defaults --skip-git --package-manager=npm
cd stock-table
npm install @revolist/angular-datagrid@4.35.0
```

The [Angular wrapper](/guide/angular/) exposes the grid as a component. Download both files into `src/app/` or copy the listings below. They’re the files running in the demo.

- <a :href="sourceUrl(stockSource)" download="stock.ts">stock.ts</a> holds the test inventory, draft conversion and validation rules.
- <a :href="sourceUrl(editorSource)" download="stock-editor.ts">stock-editor.ts</a> contains the standalone component, template and styles.

Then [replace the entry point](#run-the-table) and start the app.

## Validate the two cells together

Start with `stock.ts`. Each applied row stores numbers. Each editable row gets its own copy with text fields so that an empty cell stays distinguishable from zero. The Applied column displays the previous numeric pair.

<<< @/blog/angular-editable-table/stock.ts

Check the text **before** converting to a number. JavaScript turns `Number('')` into zero and `parseInt('12x', 10)` into 12. Neither conversion tells the buyer that a value is missing or mistyped. The rule here accepts whole numbers from 0 to 9,999, written as digits with optional surrounding whitespace. It checks the relationship only after both cells pass that first test.

| Min | Max | Result |
| --- | --- | --- |
| Empty | 30 | Ask for a minimum. |
| 0 | 30 | Accept zero as a valid minimum. |
| 12.5 | 30 | Ask for whole units. |
| 12 | 10000 | Ask for a maximum of 9,999 or less. |
| 30 | 30 | Require a gap between the limits. |
| 35 | 60 | Allow the new range. |

The validator returns every error but withholds the entire numeric array if any row fails. That matches a single Apply button for the whole table. A buyer who edits three parts can see all the corrections to make before applying any of them.

## Connect inline editing to Angular signals

Create `stock-editor.ts`. The two editable columns use the default text editor. Marking Part and Applied as read-only keeps identifiers and previous values out of the editing workflow.

<<< @/blog/angular-editable-table/stock-editor.ts

The cell edit lifecycle keeps the grid and the Angular template in sync.

- **Finish the cell edit.** Press Enter to commit the current cell. Escape or clicking away closes the editor and drops its uncommitted text, including when you click Apply or Discard. Keep `applyOnClose` at its default of `false` so clicking a batch action cannot trigger a late cell write.
- **Wait for the grid to write.** The [beforeedit and afteredit events](/guide/editing#editing-lifecycle-events) mark the beginning and end of the cell commit. The batch buttons are disabled in between. Apply uses the committed draft and Discard restores the last applied rows.
- **Notify Angular.** Mutating a row leaves the array reference unchanged. Spreading the rows creates a new array so the [computed signal](https://angular.dev/guide/signals) runs validation again. The warning and the disabled state both read the same result.
- **Keep a separate copy for Discard.** A shallow copy of the array alone would still share row objects with the applied data. The `drafts()` function creates new objects whenever the editor loads or restores a range. Only `apply()` replaces the numeric records.

The edited count comes from comparing each row’s draft text with its Applied range. Change 12 to 15 and back to 12. The count returns to zero and the buttons disable. Typing `012` still counts as a text edit until Apply converts it to the number 12.

The three shortcut buttons call `editBolts()` and assume the sample contains Bolts. Remove them when you replace the inventory. Give each part a unique SKU and use that stable ID to associate messages with records.

## Run the table {#run-the-table}

In the new project, replace `src/main.ts` with the following entry point. The generated index page already contains the `app-root` element.

```ts
import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { StockEditor } from './app/stock-editor';

@Component({
  selector: 'app-root',
  imports: [StockEditor],
  template: '<stock-editor />',
})
class App {}

bootstrapApplication(App).catch(console.error);
```

Run `npm start` and open [localhost:4200](http://localhost:4200). Click **Try invalid edit**, then set Min for Nuts to **55** and press Enter. You should see two warnings. Click **Fix minimum**. Only the warning for Nuts should remain, and **Apply changes** should stay disabled until you lower its minimum below 50. This catches a common mistake where the last cell edited determines whether the entire table can be saved.

<figure class="stock-example">
  <img src="/blog/angular-editable-table/multiple.webp" width="1436" height="886" loading="lazy" decoding="async" alt="The Angular editor shows two errors. Bolts has Min 35 and Max 30. Nuts has Min 55 and Max 50. Both applied ranges are unchanged." />
  <figcaption>Two invalid rows block the whole batch. Repairing Bolts should leave the warning for Nuts visible.</figcaption>
</figure>

## Test the validator {#test-the-validator}

You can check the rule without launching a browser. Save this as `check.mjs` next to `package.json` and run `node check.mjs` with Node.js 24. The test verifies that fixing just one row cannot release a partial update. It also checks that a blank minimum and zero have different meanings.

```js
import assert from 'node:assert/strict';
import { changedParts, drafts, initial, validate } from './src/app/stock.ts';

const rows = drafts(initial);
rows[0].min = '35';
rows[1].min = '';
assert.equal(validate(rows).errors.length, 2);

rows[0].max = '60';
assert.equal(validate(rows).values, null);
assert.deepEqual(changedParts(rows), ['Bolts', 'Nuts']);

rows[1].min = '0';
const saved = validate(rows).values;
assert.equal(saved[1].min, 0);
assert.equal(drafts(saved)[0].applied, '35–60');
assert.equal(initial[0].min, 12);
console.log('Stock checks passed');
```

## Where should validation happen?

For a rule about one cell, such as a locked part number, you can prevent editing up front. For two dependent limits, validating the draft after each edit lets the buyer change either end of the range first.

Other Angular grids offer different points to enforce that decision. [AG Grid's cell validation](https://www.ag-grid.com/angular-data-grid/cell-editing-validation/) can revert an invalid value or keep the editor open. For this Min/Max rule, [AG Grid full-row editing](https://www.ag-grid.com/angular-data-grid/cell-editing-validation/#full-row-editing-validation) also provides `getFullRowEditValidationErrors`. Use it to compare both proposed values before the row can commit. The example above lets the buyer leave a row invalid while editing other parts and checks the whole batch before Apply.

[Kendo UI for Angular](https://www.telerik.com/kendo-angular-ui/components/grid/editing/validation) supports validation through Reactive Forms. If your application already uses a form per row, place the comparison on the parent group as an [Angular cross-field validator](https://angular.dev/guide/forms/form-validation#cross-field-validation). Keep one owner for each draft so the table and form agree on which values are pending.

## Move Apply to an API

For a shared inventory, send the validated numeric rows with their stable part IDs and versions. Have the server recheck the limits and return the accepted records. Wait for that response before replacing `this.applied`. Disable edits while the request is pending, or track which draft was sent so a late response cannot erase newer input.

If the server rejects the change, retain the draft and associate the error with the part ID. Sorting can move a row while the request is in flight. The [React and RevoGrid Pro batch editing and conflict resolution guide](/blog/data-grid-batch-editing-conflict-resolution) covers how to recover when another buyer has changed the same record.

To verify the local behavior, [return to the table](#stock-editor), edit two parts and discard both changes. Check each range against Applied before leaving the page.

<style scoped>
.stock-example { margin: 20px 0; }
.stock-example img { width: 100%; height: auto; border-radius: 12px; }
.stock-example figcaption { margin-top: 8px; color: var(--vp-c-text-2); font-size: .875rem; line-height: 1.5; }
</style>
