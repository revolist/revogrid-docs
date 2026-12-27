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
</script>

# Build an editable Angular table with validation

A buyer wants to change the stock range for bolts from **12–30** to **35–60**. She enters 35 first. For a moment the minimum exceeds the maximum. If the table rejects her first edit, she has to work out which cell to change first.

In this Angular example, the grid keeps 35 visible and explains the problem. The original range stays in effect until both limits make sense and the buyer clicks **Apply changes**. We'll use RevoGrid Core for inline editing and Angular signals for the draft, validation messages and button state.

## Try changing the minimum first {#stock-editor}

1. Click **Try invalid edit**. In the Bolts row, Min becomes 35 and Max stays at 30. Check the **Applied** column and the warning below the table.
2. Double-click **30** in Max, select the existing value, type **60** and press Enter. The warning clears. Click **Apply changes** to see **35–60** in Applied.
3. Change either number again, press Enter and click **Discard**. The editor restores **35–60**, even though the page started at **12–30**.

<ClientOnly>
  <StockDemo />
</ClientOnly>

On a touch screen, tap **Try invalid edit**, then **Fix minimum**. These shortcuts set the Bolts draft to 35–30 and 18–30 respectively. They leave the other rows alone. Apply updates this page's in-memory copy. Reload to reset the example.

## Install the Angular grid

Use an Angular 22 standalone application. In an existing project, run just the package install.

```sh
npx @angular/cli@22 new stock-table --standalone --ssr=false --defaults
cd stock-table
npm install @revolist/angular-datagrid@4.35.0
```

The [Angular wrapper](/guide/angular/) exposes the grid as a component. The two files below are the ones running in the demo. Place them together in `src/app/`.

## Validate the two cells together

Start with `stock.ts`. Each applied row stores numbers. Each editable row gets its own copy with text fields so that an empty cell stays distinguishable from zero. The Applied column displays the previous numeric pair.

<<< ./angular-editable-table/stock.ts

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

<<< ./angular-editable-table/stock-editor.ts

Three details keep the grid and the Angular template in sync.

- **Finish the cell edit.** RevoGrid writes into the draft row. The [afteredit event](/guide/editing) calls `review()` after the write. Pressing Enter commits the cell, and `applyOnClose` also picks up an edit when the user clicks away.
- **Notify Angular.** Mutating a row leaves the array reference unchanged. Spreading the rows creates a new array so the [computed signal](https://angular.dev/guide/signals) runs validation again. The warning and the disabled state both read the same result.
- **Keep a separate copy for Discard.** A shallow copy of the array alone would still share row objects with the applied data. The `drafts()` function creates new objects whenever the editor loads or restores a range. Only `apply()` replaces the numeric records.

The two shortcut buttons and `setMinimum()` are there to reproduce the example. Remove them when wiring the editor to your own inventory.

## Run the table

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

## Where should validation happen?

For a rule about one cell, such as a locked part number, you can prevent editing up front. For two dependent limits, validating the draft after each edit lets the buyer change either end of the range first.

Other Angular grids offer different points to enforce that decision. [AG Grid's cell validation](https://www.ag-grid.com/angular-data-grid/cell-editing-validation/) can revert an invalid value or keep the editor open. [Kendo UI for Angular](https://www.telerik.com/kendo-angular-ui/components/grid/editing/validation) supports validation through Reactive Forms. If your application already uses a form per row, place the comparison on the parent group as an [Angular cross-field validator](https://angular.dev/guide/forms/form-validation#cross-field-validation). Keep one owner for each draft so the table and form agree on which values are pending.

## Move Apply to an API

For a shared inventory, send the validated numeric rows with their stable part IDs and versions. Have the server recheck the limits and return the accepted records. Wait for that response before replacing `this.applied`. Disable edits while the request is pending, or track which draft was sent so a late response cannot erase newer input.

If the server rejects the change, retain the draft and associate the error with the part ID. Sorting can move a row while the request is in flight. The [batch editing and conflict resolution guide](/blog/data-grid-batch-editing-conflict-resolution) covers how to recover when another buyer has changed the same record.
