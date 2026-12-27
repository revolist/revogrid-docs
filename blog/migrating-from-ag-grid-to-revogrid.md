---
title: Migrating from AG Grid to RevoGrid
description: "A practical AG Grid to RevoGrid migration guide for JavaScript, React, Vue, Angular, and Svelte teams moving rowData, columnDefs, renderers, editors, events, filtering, sorting, selection, and advanced grid workflows."
outline: deep
date: 2026-06-17
author: RevoGrid Team
category: Data Grid
tags:
  - Migration
  - AG Grid
  - RevoGrid
  - JavaScript
  - Data Grid
image: /blog/aggrid.png
imageAlt: RevoGrid JavaScript data grid migration preview
head:
  - - meta
    - name: keywords
      content: migrate from AG Grid to RevoGrid, AG Grid migration, AG Grid alternative, RevoGrid migration guide, JavaScript data grid migration, React data grid migration, Vue data grid migration, Angular data grid migration, Svelte data grid, columnDefs rowData source columns
  - - meta
    - property: og:title
      content: Migrating from AG Grid to RevoGrid
  - - meta
    - property: og:description
      content: A practical developer guide for moving from AG Grid to RevoGrid with API mapping, JavaScript and framework examples, migration checklist, and common pitfalls.
  - - meta
    - property: og:type
      content: article
  - - meta
    - name: twitter:card
      content: summary_large_image
  - - script
    - type: application/ld+json
    - |
      {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": "Migrating from AG Grid to RevoGrid",
        "description": "A practical AG Grid to RevoGrid migration guide for JavaScript, React, Vue, Angular, and Svelte teams moving rowData, columnDefs, renderers, editors, events, filtering, sorting, selection, and advanced grid workflows.",
        "author": {
          "@type": "Organization",
          "name": "RevoGrid"
        },
        "publisher": {
          "@type": "Organization",
          "name": "RevoGrid",
          "url": "https://rv-grid.com/"
        },
        "mainEntityOfPage": {
          "@type": "WebPage",
          "@id": "https://rv-grid.com/blog/migrating-from-ag-grid-to-revogrid"
        },
        "datePublished": "2026-06-17",
        "dateModified": "2026-12-26"
      }
  - - script
    - type: application/ld+json
    - |
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "Can RevoGrid replace AG Grid?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes, for many applications. RevoGrid is a strong fit when you need a fast JavaScript data grid with virtualized rendering, editable cells, framework support, custom renderers, events, and a path to advanced Pro workflows. Highly AG Grid-specific Enterprise implementations should be migrated workflow by workflow."
            }
          },
          {
            "@type": "Question",
            "name": "Do I need to rewrite my data?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Usually no. If your existing AG Grid uses an array of plain row objects, that array can usually become RevoGrid source. Most migration work is in columns, events, custom rendering, custom editing, selection behavior, and advanced grid features."
            }
          },
          {
            "@type": "Question",
            "name": "What is the first thing to migrate?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Start with rowData to source and columnDefs to columns. Map field to prop, headerName to name, and basic width/read-only settings. Do not start with custom renderers or Enterprise workflows."
            }
          },
          {
            "@type": "Question",
            "name": "Does RevoGrid work in React, Vue, Angular, and Svelte?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes. RevoGrid has a Web Component foundation and framework integration guides for React, Vue, Angular, Svelte, TypeScript, and plain JavaScript."
            }
          },
          {
            "@type": "Question",
            "name": "Should I migrate all AG Grid features in one release?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "No. Render the basic grid first, then migrate editing, filtering, sorting, selection, export, and advanced workflows in separate, testable steps."
            }
          },
          {
            "@type": "Question",
            "name": "How should I migrate custom AG Grid cell renderers?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Start by classifying each renderer. Simple display formatting should become a cellTemplate or reusable columnType. Interactive framework components should be migrated with the framework-specific renderer APIs. Avoid moving heavy business logic into cell renderers."
            }
          },
          {
            "@type": "Question",
            "name": "How should I migrate AG Grid Enterprise features?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Migrate them by workflow. For example, write acceptance criteria for pivot analytics, row grouping, tree data, Excel export, or server-side loading, then implement each workflow using the relevant RevoGrid core, plugin, or Pro feature."
            }
          }
        ]
      }
---

# Migrating from AG Grid to RevoGrid

Migrating from AG Grid to RevoGrid is usually a migration of **grid configuration and user workflows**, not a rewrite of your business data. The most important trap is editability: [AG Grid columns are read-only by default](https://www.ag-grid.com/javascript-data-grid/cell-editing/); [RevoGrid columns are editable unless locked](/guide/editing).

**Versions checked December 26, 2026:** AG Grid Community `37.0.0`, RevoGrid Core and its React, Vue 3, Angular, and Svelte wrappers `4.35.0`, and the public RevoGrid Pro Trial `4.13.4`. The client-side examples below were tested on the current Community and Core builds on December 25. The Pro steps use documented capabilities. Verify your workflow with the plan and paid packages you will deploy. See the [feature table](/pro/feature-table) and [licensing](/guide/licensing).

If your current AG Grid implementation uses plain row objects and column definitions, your first RevoGrid version can often keep the same row array, map `columnDefs` to `columns`, and replace `rowData` with `source`. Use separate copies of mutable row objects while comparing screens; otherwise edits in one grid can affect the other. After that, migrate editing, validation, renderers, filtering, sorting, selection, export, and advanced grid workflows in controlled steps.

This guide is written for developers who already have an AG Grid screen and want a practical migration path to [RevoGrid](/), a high-performance JavaScript data grid with an MIT-licensed core, Web Component architecture, framework wrappers, virtual rows and columns, editing, custom cells, and a path into [RevoGrid Pro](/pro/) features.

If you are still comparing vendors, start with the [AG Grid Alternative](/compare/ag-grid-alternative/) page. If you are ready to port code, use this migration guide.

::: tip Migration principle
Do not try to make RevoGrid look like AG Grid internally. Keep the same product workflow, but map it to RevoGrid's API, event model, and Web Component foundation.
:::

## What changes during migration?

The first migration layer is simple:

| AG Grid | RevoGrid | Meaning |
| --- | --- | --- |
| `rowData` | `source` | The data array rendered by the grid. |
| `columnDefs` | `columns` | The column model. |
| `field` | `prop` | The row key used by a column. |
| `headerName` | `name` | The visible column header. |
| `gridOptions` | Element props / wrapper props | Configuration passed to `<revo-grid>` or a framework wrapper. |
| `createGrid(element, gridOptions)` | `<revo-grid>` / framework wrapper | RevoGrid is rendered as a Web Component or through a wrapper. |

The second migration layer is where most real work happens:

| Workflow | Why it needs attention |
| --- | --- |
| Custom renderers | Component contracts differ. Port behavior, not renderer classes. |
| Custom editors | Editor registration and lifecycle hooks differ. |
| Value formatting | Use a cell template or column type for display; migrate input parsing separately. |
| Editing rules | AG Grid often enables editing with `editable`; RevoGrid locks columns with `readonly`. |
| Events | AG Grid callback props become RevoGrid DOM custom events. |
| Selection and clipboard | Spreadsheet-like workflows should be tested as user journeys. |
| Enterprise workflows | Pivot, grouping, tree, export, server-side data, and tool panels should be migrated one by one. |

## The migration in one table

| AG Grid concept | RevoGrid concept | Migration note |
| --- | --- | --- |
| `rowData` | `source` | Usually the same array of row objects. |
| `columnDefs` | `columns` | Map `field` to `prop`, and `headerName` to `name`. |
| `defaultColDef` | Shared column normalization or `columnTypes` | Use reusable RevoGrid column types for repeated sizing, formatting, parsing, and editor behavior. |
| `gridOptions` | Element props or wrapper props | Assign properties to `<revo-grid>` or pass props through React, Vue, Angular, or Svelte. |
| `createGrid(element, gridOptions)` | `<revo-grid>` element | RevoGrid is a Web Component; initialize it by defining the custom element and assigning props. |
| `field` | `prop` | `prop` is the row key used by a RevoGrid column. |
| `headerName` | `name` | `name` controls the displayed column header. |
| `width` | `size` | Column width in pixels. |
| `minWidth` | `minSize` | Minimum column width. |
| `maxWidth` | `maxSize` | Maximum column width. |
| `pinned: 'left'` | `pin: 'colPinStart'` | Use RevoGrid column pinning semantics. |
| `pinned: 'right'` | `pin: 'colPinEnd'` | Use for right-side pinned columns. |
| `editable: true` / omitted (default `false`) | `readonly: false` / `readonly: true` | Resolve `defaultColDef` and column types before applying the inverse rule. |
| `valueFormatter` | `cellTemplate` or `columnTypes` | Display is separate from the stored value. `cellParser` normalizes values for filtering, not display or edit commits. |
| `valueGetter` | Derived row field or custom cell template | If a value must also sort, filter or export consistently, materialize it in the row model. |
| `valueSetter` | `beforeedit` / `afteredit` plus app state update | Keep business writes in your application state layer when possible. |
| `cellRenderer` | `cellTemplate` or framework renderer | RevoGrid supports custom cell rendering and framework-specific renderers. |
| `cellEditor` | `editors` and column editor config | Register editors and assign them to columns or column types. |
| `sortable` | `sortable` | [AG Grid sorts by default](https://www.ag-grid.com/javascript-data-grid/row-sorting/); explicitly enable sortable RevoGrid columns. Use `order` and optional `cellCompare`. |
| `filter` | `filter` grid prop plus column filter config | Enable filtering at grid level, then configure columns. |
| `onCellValueChanged` | `afteredit` | Handle both single-cell and range event shapes; persist by stable row ID, not viewport index. |
| `readOnlyEdit: true` + `onCellEditRequest` | `beforeedit` / `beforerangeedit` + app-owned update | RevoGrid `readonly` prevents editing; it does not request external updates. Cancel grid writes when the store owns the write. |
| `getRowId` | Stable ID in each row model | Keep your domain `id`; use event row models for writes after reordering, sorting, or filtering. |
| `onCellClicked` | Cell/focus events | Listen to RevoGrid DOM custom events. |
| `api` / `columnApi` | Grid element public methods | Use the underlying grid element for methods such as `setCellEdit`, `scrollToRow`, and `getVisibleSource`. |
| AG Grid modules | RevoGrid plugins and Pro modules | Migrate advanced features by workflow, not by trying to match every module name. |

The most important change is mental: AG Grid is commonly configured through one large `gridOptions` object. RevoGrid can be configured directly as a browser-native element:

```ts
const grid = document.querySelector<HTMLRevoGridElement>('revo-grid');

if (grid) {
  grid.columns = columns;
  grid.source = rows;
  grid.filter = true;
}
```

Framework wrappers use the same core model. React, Vue, Angular, and Svelte pass `columns` and `source` into the same Web Component foundation.

## Recommended migration strategy

A successful grid migration should avoid a large rewrite. Treat it as a set of small, testable layers.

| Phase | Goal | Output |
| --- | --- | --- |
| 1. Inventory | Understand how AG Grid is used today. | List of columns, renderers, editors, events, selection rules, export flows, and Enterprise features. |
| 2. Data and columns | Render the same data in RevoGrid. | `source` and `columns` working without custom UI. |
| 3. Sizing and layout | Match viewport, pinned columns, column widths, row height, and theme basics. | Grid looks structurally correct. |
| 4. Editing and validation | Reconnect user edits to application state. | `beforeedit` / `afteredit` handlers and locked columns. |
| 5. Formatting and renderers | Port custom display logic. | Cell templates, framework renderers, and reusable column types. |
| 6. Filtering and sorting | Rebuild search and ordering behavior. | Built-in or custom filtering/sorting behavior. |
| 7. Selection and clipboard | Recreate spreadsheet-like UX. | Tested keyboard, range, copy/paste, and selection flows. |
| 8. Advanced workflows | Move grouping, tree, pivot, export, server-side, Gantt, or scheduler features. | One workflow migrated at a time. |
| 9. Acceptance tests | Prove behavior with real user journeys. | Regression tests before removing AG Grid. |

::: warning Do not start with renderers
If the first migration commit includes every renderer, editor, filter, and Enterprise workflow, it becomes hard to debug. Start with plain text cells. Once rows, columns, sizing, and scrolling work, add custom behavior back.
:::

## Step 1: Move rows from `rowData` to `source`

AG Grid examples typically start with `rowData`:

```ts
const rowData = [
  { make: 'Tesla', model: 'Model Y', price: 64950, electric: true },
  { make: 'Ford', model: 'F-Series', price: 33850, electric: false },
  { make: 'Toyota', model: 'Corolla', price: 29600, electric: false },
];
```

In RevoGrid, the equivalent property is `source`:

```ts
const source = [
  { make: 'Tesla', model: 'Model Y', price: 64950, electric: true },
  { make: 'Ford', model: 'F-Series', price: 33850, electric: false },
  { make: 'Toyota', model: 'Corolla', price: 29600, electric: false },
];
```

For most client-side grids, this is a property rename. Preserve an immutable application ID on each row. RevoGrid `source` is a mutable grid-facing array; clone records or use an intentional proxy/store adapter if the application has immutable state. Unlike AG Grid, a RevoGrid column binds to `model[prop]`; flatten nested AG Grid fields (for example `customer.name`) into explicit fields or provide an adapter, and handle writes deliberately.

You should review the row model only if your AG Grid implementation depends heavily on:

- row nodes;
- transaction APIs;
- generated group rows;
- server-side row models;
- tree paths;
- value getters that derive fields at render time;
- row IDs used by selection, update, or backend synchronization.

Those should be migrated as explicit workflows instead of hidden inside the first rendering pass.

### Keep your domain model separate

A grid migration is a good time to separate **domain data** from **grid state**.

Good domain row:

```ts
const order = {
  id: 'ORD-1001',
  customer: 'Acme Manufacturing',
  status: 'approved',
  total: 12800,
  currency: 'USD',
};
```

Grid state that should usually live outside the row:

```ts
const gridState = {
  selectedOrderIds: ['ORD-1001'],
  sort: [{ prop: 'total', order: 'desc' }],
  filters: {
    status: { type: 'eq', value: 'approved' },
  },
};
```

This makes the migration easier because RevoGrid receives clean `source` data while your application remains responsible for persistence, permissions, and workflow state.

## Step 2: Move `columnDefs` to `columns`

AG Grid column definitions often look like this:

```ts
const columnDefs = [
  { field: 'make', headerName: 'Make', sortable: true, filter: 'agTextColumnFilter' },
  { field: 'model', headerName: 'Model', sortable: true },
  { field: 'price', headerName: 'Price', editable: true },
  { field: 'electric', headerName: 'Electric' },
];
```

The RevoGrid version uses `prop` and `name`. For the first rendering pass, explicitly lock all columns; Step 7 opens the editable price column only after validation is configured:

```ts
const columns = [
  { prop: 'make', name: 'Make', readonly: true, sortable: true, filter: 'string' },
  { prop: 'model', name: 'Model', readonly: true, sortable: true, filter: false },
  { prop: 'price', name: 'Price', readonly: true, sortable: true, filter: false },
  { prop: 'electric', name: 'Electric', readonly: true, sortable: true, filter: false },
];
```

Use this as the first pass:

| AG Grid column property | RevoGrid column property | Notes |
| --- | --- | --- |
| `field` | `prop` | Required for binding a column to a row property. |
| `headerName` | `name` | Header label. |
| `width` | `size` | Column width in pixels. |
| `minWidth` | `minSize` | Minimum column width. |
| `maxWidth` | `maxSize` | Maximum column width. |
| `pinned: 'left'` | `pin: 'colPinStart'` | Left/start pinned viewport. |
| `pinned: 'right'` | `pin: 'colPinEnd'` | Right/end pinned viewport. |
| `editable` | `readonly` | Invert only after resolving defaults and migrating the editor/validation. |
| `sortable: true` | `sortable: true` | Then use `order` for default sort if needed. |
| `filter: true` | `filter: 'string'` / `'number'` / explicit filter config | Choose matching operators and value types; AG Grid can infer filter types. Also enable filtering on the grid. |
| `cellRenderer` | `cellTemplate` or framework renderer | Port rendering logic after the base grid works. |
| `valueFormatter` | `cellTemplate` or column type | Keep formatting near the column. |

Start by migrating only field binding, labels, sizes, pinning, sorting flags, filtering flags, and read-only rules. Then port renderers and editors once the basic grid is visible.

### A small column conversion helper

For a large grid, use a temporary, **read-only first-pass** converter. This intentionally supports only flat, explicitly configured fields. It fails loudly for unsupported settings instead of silently turning permission callbacks, grouped columns, hidden columns, or derived values into ordinary editable cells. Resolve AG Grid column types before using it. The helper accepts basic `defaultColDef` options and applies AG Grid's default sorting behavior.

```ts
// migration-column.ts
import type { ColDef } from 'ag-grid-community';
import type { ColumnRegular } from '@revolist/revogrid';

const supported = new Set([
  'field', 'headerName', 'width', 'minWidth', 'maxWidth',
  'pinned', 'editable', 'sortable', 'filter',
]);

export function toRevoColumn<T extends object>(
  col: ColDef<T>, defaults: ColDef<T> = {},
): ColumnRegular {
  const resolved: ColDef<T> = {
    ...defaults,
    ...Object.fromEntries(Object.entries(col).filter(([, value]) => value !== undefined)),
  };
  for (const [key, value] of Object.entries(resolved)) {
    if (value !== undefined && !supported.has(key)) {
      throw new Error(`Migrate AG Grid option explicitly: ${key}`);
    }
  }
  const { field, headerName, width, minWidth, maxWidth,
    pinned, editable, sortable, filter } = resolved;
  if (!field || field.includes('.')) {
    throw new Error('Provide an explicit flat row field');
  }
  if (typeof editable === 'function') {
    throw new Error('Migrate conditional editability explicitly');
  }
  if (filter !== undefined && filter !== false &&
      filter !== 'agTextColumnFilter' && filter !== 'agNumberColumnFilter') {
    throw new Error('Choose a RevoGrid filter explicitly');
  }
  return {
    prop: field,
    name: headerName ?? field,
    size: width,
    minSize: minWidth,
    maxSize: maxWidth,
    pin: pinned === 'left' || pinned === true ? 'colPinStart'
      : pinned === 'right' ? 'colPinEnd' : undefined,
    readonly: true,
    sortable: sortable !== false,
    filter: filter === 'agTextColumnFilter' ? 'string'
      : filter === 'agNumberColumnFilter' ? 'number' : false,
  };
}
```

Check that converted `prop` values are unique. This is not a compatibility layer for AG Grid Enterprise, `ColGroupDef`, custom editors, nested data, or persisted column state. Open editing manually only after the value type, editor, permission policy and validation have been ported. Also migrate default column widths, flex sizing, automatic data-type inference, hidden columns and custom headers separately; do not assume the converter preserves them.

::: warning Audit editability
AG Grid defaults to `editable: false`; RevoGrid defaults to editable cells. Match permissions using `readonly` first. Use `beforeedit` and `beforerangeedit` for validation too, and enforce write authorization in the backend. A single-cell hook alone does not cover paste or autofill.
:::

## Step 3: Replace grid creation

AG Grid JavaScript setup commonly creates a grid from a container element and `gridOptions`.

RevoGrid uses a custom element:

```html
<revo-grid style="height: 500px"></revo-grid>
```

Install `@revolist/revogrid`, register the loader once at application startup, wait for the element to be defined and assign grid properties:

```ts
import { defineCustomElements } from '@revolist/revogrid/loader';

defineCustomElements();
await customElements.whenDefined('revo-grid');

const grid = document.querySelector<HTMLRevoGridElement>('revo-grid');

if (grid) {
  grid.readonly = true; // First rendering pass: no writes until editing is ported.
  grid.columns = [
    { prop: 'make', name: 'Make' },
    { prop: 'model', name: 'Model' },
    { prop: 'price', name: 'Price' },
    { prop: 'electric', name: 'Electric' },
  ];

  grid.source = [
    { make: 'Tesla', model: 'Model Y', price: 64950, electric: true },
    { make: 'Ford', model: 'F-Series', price: 33850, electric: false },
    { make: 'Toyota', model: 'Corolla', price: 29600, electric: false },
  ];
}
```

Keep the element height explicit. Like other virtualized grids, RevoGrid needs a real viewport size so it can calculate visible rows and columns.

For setup details, use the [JavaScript quick start](/guide/) and [installation guide](/guide/installation).

## Step 4: Migrate framework wrappers

The RevoGrid API stays close across frameworks because the grid foundation is the same Web Component.

### React

AG Grid React code often centralizes configuration in `gridOptions` or `<AgGridReact>` props. With RevoGrid, pass `columns` and `source` to the React wrapper:

```tsx
import { RevoGrid } from '@revolist/react-datagrid';
import { useMemo, useState } from 'react';

export default function OrdersGrid() {
  const [source] = useState([
    { make: 'Tesla', model: 'Model Y', price: 64950 },
    { make: 'Ford', model: 'F-Series', price: 33850 },
  ]);

  const columns = useMemo(() => [
    { prop: 'make', name: 'Make' },
    { prop: 'model', name: 'Model' },
    { prop: 'price', name: 'Price' },
  ], []);

  return <RevoGrid columns={columns} source={source} readonly style={{ height: 320 }} />;
}
```

Keep `columns` stable with `useMemo` unless the column model really changes. This avoids unnecessary wrapper updates and matches the [React Data Grid](/guide/react/) guide.

### Vue 3

Vue apps can bind the same `columns` and `source` props:

```vue
<template>
  <RevoGrid :columns="columns" :source="source" :readonly="true" style="height: 320px" />
</template>

<script setup lang="ts">
import { ref } from 'vue';
import RevoGrid from '@revolist/vue3-datagrid';

const source = ref([
  { make: 'Tesla', model: 'Model Y', price: 64950 },
  { make: 'Ford', model: 'F-Series', price: 33850 },
]);

const columns = ref([
  { prop: 'make', name: 'Make' },
  { prop: 'model', name: 'Model' },
  { prop: 'price', name: 'Price' },
]);
</script>
```

Use the [Vue 3 guide](/guide/vue3/) for Composition API and renderer examples.

### Angular

Angular bindings use property binding:

```ts
import { Component } from '@angular/core';
import { RevoGrid } from '@revolist/angular-datagrid';

@Component({
  selector: 'orders-grid',
  standalone: true,
  imports: [RevoGrid],
  template: `<revo-grid [columns]="columns" [source]="source" [readonly]="true" style="height: 320px"></revo-grid>`,
})
export class OrdersGridComponent {
  source = [
    { make: 'Tesla', model: 'Model Y', price: 64950 },
    { make: 'Ford', model: 'F-Series', price: 33850 },
  ];

  columns = [
    { prop: 'make', name: 'Make' },
    { prop: 'model', name: 'Model' },
    { prop: 'price', name: 'Price' },
  ];
}
```

Use the [Angular Data Grid](/guide/angular/) guide for wrapper setup and framework renderer patterns.

### Svelte

Svelte can pass the same props directly:

```svelte
<script lang="ts">
  import { RevoGrid } from '@revolist/svelte-datagrid';

  const source = [
    { make: 'Tesla', model: 'Model Y', price: 64950 },
    { make: 'Ford', model: 'F-Series', price: 33850 },
  ];

  const columns = [
    { prop: 'make', name: 'Make' },
    { prop: 'model', name: 'Model' },
    { prop: 'price', name: 'Price' },
  ];
</script>

<RevoGrid {columns} {source} readonly style="height: 320px" />
```

Use the [Svelte Data Grid](/guide/svelte/) guide for installation and framework details.

## Step 5: Migrate events and application state

AG Grid callbacks are often configured as `gridOptions` functions, such as `onCellValueChanged`.

RevoGrid emits DOM custom events from the grid element. The most common migration is to replace AG Grid edit callbacks with RevoGrid edit lifecycle events:

```ts
grid.addEventListener('afteredit', (event) => {
  if (!('prop' in event.detail)) {
    // Range edits have a different shape. See the next section.
    return;
  }
  const { prop, val, model } = event.detail;

  console.log('Edited column', prop);
  console.log('New value', val);
  console.log('Row model', model);
});
```

Use these event groups as a starting point:

| Workflow | AG Grid example | RevoGrid events to inspect |
| --- | --- | --- |
| Start editing | `onCellEditingStarted` | `beforeeditstart` |
| Validate or cancel an edit | `valueSetter`, validation callback, app logic | `beforeedit`, `beforerangeedit` |
| Sync committed edits | `onCellValueChanged` | `afteredit` |
| Filter changes | Filter events | `beforefilterapply` |
| Source replacement | Row data update / transaction flows | `beforesourceset`, `aftersourceset` |
| Sorting | Sort events | `beforesorting`, `beforesortingapply`, `aftersortingapply` |
| Focus and selection | Cell focus / selection callbacks | Focus and selection events from the grid API docs |

For more detail, use [Event Patterns and Lifecycles](/guide/events-guide), [Editing](/guide/editing), and [Programmatic Grid Control](/guide/programmatic-control).

### Keep writes in one place

A normal RevoGrid edit writes to the model passed in `source`. Do not pass read-only or frozen store objects directly. Choose one write owner:

- **Mutable grid-facing rows:** subscribe to `afteredit` to persist committed changes. Treat the single-cell detail and range detail as separate cases. Store updates must be keyed by the model's stable ID, not `rowIndex`.
- **App-owned immutable state:** if the old grid used AG Grid's [`readOnlyEdit` / `cellEditRequest`](https://www.ag-grid.com/javascript-data-grid/value-setters/), use a cancelable `beforeedit` handler and an equivalent `beforerangeedit` handler to prevent the default write and dispatch a store update instead; then refresh the grid-facing `source`. Keep permission checks, conflict recovery and rejected writes in the application. Do not equate this mode with RevoGrid `readonly`, which disables editing entirely.
- **Application-owned mutable store:** see [Proxy Source Editing](/guide/proxy-source) and [Connect RevoGrid to an external store](/guide/external-data) for intentionally routed writes and subscriptions.

::: warning Remote refreshes during editing
In Core 4.35.0, single-cell commits yield after `beforeedit` and apply the write using the current virtual row index. Replacing or reordering `source` between validation and commit can therefore write into a different record while `afteredit` still reports the original model ID. A stable ID in the event is necessary for persistence, but does not by itself protect the grid's local write.

Keep the row window and ordering stable through the commit when using grid-owned edits. For asynchronously refreshed grids, prefer app-owned writes: call `preventDefault()` synchronously in both edit hooks, snapshot the requested IDs and values, validate and dispatch those requests by ID, and refresh the view from authoritative state. Do not rely on `afteredit` for canceled writes. A backend must independently authorize the requested records and fields.
:::

For a mutable grid-facing copy, the following helper normalizes `afteredit` details into stable-ID updates. Commit these to your application's persistence layer; `afteredit` itself is not a server acknowledgement. It covers both single cells and range writes; range models and changes use matching row indexes within that event only.

```ts
// migration-edits.ts
import type { AfterEditEvent } from '@revolist/revogrid';

type Patch = { id: string; changes: Record<string, unknown> };
export function committedPatches(detail: AfterEditEvent): Patch[] {
  if ('prop' in detail) {
    if (typeof detail.model.id !== 'string') throw new Error('Missing row ID');
    return [{ id: detail.model.id, changes: { [detail.prop]: detail.val } }];
  }
  return Object.entries(detail.data).map(([rowIndex, changes]) => {
    const model = detail.models[Number(rowIndex)];
    if (typeof model?.id !== 'string') throw new Error('Missing row ID');
    return { id: model.id, changes: { ...changes } };
  });
}
```

Use a handler such as `grid.addEventListener('afteredit', event => persist(committedPatches(event.detail)))` with your own `persist` function. Version and authorize patches server-side. If a save fails, restore the affected cell from authoritative data rather than replacing unrelated unsaved rows. A range paste can contain more than one field and record; handle validation and atomicity before committing it.

## Step 6: Migrate renderers and formatters

Do not copy AG Grid renderer classes or component contracts directly. RevoGrid renderers receive RevoGrid cell props, so the clean path is:

1. Keep raw data in `source`.
2. Move display-only formatting into a cell template or column type.
3. Move interactive UI into a framework renderer only when the cell really needs framework state.
4. Keep expensive calculations out of per-cell render functions.

### Replace simple `valueFormatter` with `cellTemplate`

AG Grid formatter example:

```ts
const columnDefs = [
  {
    field: 'price',
    headerName: 'Price',
    valueFormatter: (params) => `$${Number(params.value).toLocaleString()}`,
  },
];
```

RevoGrid cell template version:

```ts
import type { ColumnRegular } from '@revolist/revogrid';

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const currencyCell: NonNullable<ColumnRegular['cellTemplate']> = (h, props) => {
  const value = props.model[props.prop];

  return h(
    'span',
    { class: { 'cell-money': true } },
    typeof value === 'number' && Number.isFinite(value) ? currency.format(value) : '—'
  );
};

grid.columns = [
  { prop: 'product', name: 'Product' },
  { prop: 'price', name: 'Price', cellTemplate: currencyCell },
];
```

### Use `columnTypes` for repeated formats

If several columns use the same formatter, parser, editor, or sizing rules, create a reusable column type:

```ts
grid.columnTypes = {
  money: {
    size: 140,
    cellTemplate: (h, props) => {
      const value = props.model[props.prop];
      const valid = typeof value === 'number' && Number.isFinite(value);
      return h(
        'span',
        { class: { 'money-cell': true, 'money-negative': valid && value < 0 } },
        valid ? currency.format(value) : '—'
      );
    },
  },
};

grid.columns = [
  { prop: 'revenue', name: 'Revenue', columnType: 'money' },
  { prop: 'cost', name: 'Cost', columnType: 'money' },
];
```

This is usually cleaner than repeating the same `cellTemplate` across many columns. Reuse an `Intl.NumberFormat` instance outside the render function. Keep null values distinct from zero. `cellParser` is for filter comparison and does not normalize edit commits or clipboard/export output; test those separately.

### Renderer migration checklist

For each AG Grid renderer, ask:

| Question | Recommended RevoGrid path |
| --- | --- |
| Is it only text formatting? | Use `cellTemplate` or `columnTypes`. |
| Does it display status, badges, icons, or links? | Use `cellTemplate`; keep it lightweight. |
| Does it need React/Vue/Angular/Svelte state? | Use the framework-specific renderer guide. |
| Does it open menus, dialogs, or tooltips? | Keep the cell renderer small and delegate state to the application. |
| Does it calculate a derived value? | Prefer a derived row field if the calculation is reused. |
| Does it render unsafe HTML? | Escape user-provided content before rendering. |

Use native cell templates for simple formatting. Use framework renderers when you need React, Vue, Angular, or Svelte components inside cells. The [Cell Renderer](/guide/cell/renderer), [React Cell Template](/guide/react/renderer), and [Vue renderer examples](/guide/vue3/renderer) are the best next pages.

## Step 7: Migrate editing

AG Grid commonly uses `editable`, `cellEditor`, value parsers, and value setters.

In RevoGrid:

- `readonly` can lock the whole grid, a specific column, or individual cells through a function;
- `editors` registers custom editor implementations;
- `beforeeditstart` can stop the editor from opening;
- `beforeedit` can validate, cancel, or rewrite single-cell edits before commit; `beforerangeedit` is the corresponding range hook for paste, fill, or range changes;
- `afteredit` can synchronize committed changes with application state.

```ts
grid.readonly = false;
grid.columns = [
  { prop: 'id', name: 'ID', readonly: true },
  { prop: 'name', name: 'Name', readonly: true },
  { prop: 'price', name: 'Price', readonly: false },
];

function parsePrice(value: unknown): number | undefined {
  if (typeof value !== 'number' && typeof value !== 'string') return;
  if (typeof value === 'string' && !value.trim()) return;
  const parsed = Number(value);
  if (Number.isFinite(parsed) && parsed >= 0) return parsed;
}

grid.addEventListener('beforeedit', event => {
  if (event.detail.prop !== 'price') return;
  const parsed = parsePrice(event.detail.val);
  if (parsed === undefined) event.preventDefault();
  else event.detail.val = parsed;
});

grid.addEventListener('beforerangeedit', event => {
  for (const changes of Object.values(event.detail.data)) {
    if (!Object.hasOwn(changes, 'price')) continue;
    const parsed = parsePrice(changes.price);
    if (parsed === undefined) {
      event.preventDefault();
      return;
    }
    changes.price = parsed;
  }
});
```

This example rejects blank, negative and non-finite prices and writes a number, not the editor string. It defines a non-negative-number policy; adapt parsing if you accept locale-specific currency text. Backends must still enforce business rules and authorize every write.

### Port conditional edit rules

AG Grid can use `editable` as a callback to decide whether a cell can enter edit mode:

```ts
const columnDefs = [
  {
    field: 'price',
    editable: (params) => params.data?.status === 'draft',
  },
];
```

In RevoGrid, the closest column-level equivalent is `readonly` as a function. Because the meanings are inverted, return `true` when the cell should be locked:

```ts
function canEditPrice(row: { status?: string }) {
  return row.status === 'draft';
}

grid.columns = [
  {
    prop: 'price',
    name: 'Price',
    readonly: ({ model }) => !canEditPrice(model),
  },
];
```

Use lifecycle events when the rule depends on transient application state, when you need to emit diagnostics, or when the edit should be blocked as part of a broader workflow:

```ts
grid.addEventListener('beforeeditstart', (event) => {
  const { model, prop } = event.detail;

  if (prop === 'price' && !canEditPrice(model)) {
    event.preventDefault();
  }
});
```

For most AG Grid `editable(params)` migrations, prefer column `readonly(params)` first. Add `beforeeditstart`, `beforeedit`, or `afteredit` when you need lifecycle control in addition to the static editability rule.

### Custom editors

Do not port AG Grid editor components one-to-one. First define the product behavior:

- What value type is stored?
- What label is displayed?
- Is the editor free text, select, date, autocomplete, lookup, or complex popup?
- Does it validate locally or through the backend?
- Should the value apply immediately or only after confirmation?

Then implement the RevoGrid editor or choose a reusable column type. Use [RevoGrid Editing](/guide/editing) when migrating edit rules, custom editors, validation, and programmatic edit workflows.

## Step 8: Migrate filtering, sorting, and selection

Start with the simplest RevoGrid equivalents, then rebuild advanced behavior.

### Filtering

Enable filtering at the grid level:

```ts
grid.filter = true;
```

Then configure columns:

```ts
grid.columns = [
  { prop: 'name', name: 'Name', filter: 'string' },
  { prop: 'price', name: 'Price', filter: 'number' },
  { prop: 'internalId', name: 'Internal ID', filter: false },
];
```

For saved filter state, custom filter operations, and multi-filter behavior, use [RevoGrid Filtering](/guide/filters).

### Sorting

RevoGrid supports sorting through column configuration:

```ts
grid.columns = [
  { prop: 'name', name: 'Name', sortable: true, order: 'asc' },
  { prop: 'price', name: 'Price', sortable: true },
];
```

If your AG Grid implementation uses custom comparators, migrate default sorting first, then add custom compare logic only where product behavior requires it.

```ts
grid.columns = [
  {
    prop: 'priority',
    name: 'Priority',
    sortable: true,
    cellCompare: (prop, a, b) => {
      const order: Record<string, number> = { critical: 3, high: 2, normal: 1, low: 0 };
      return (order[a[prop]] ?? 0) - (order[b[prop]] ?? 0);
    },
  },
];
```

Use [Sorting](/guide/sorting) for the current RevoGrid sorting API.

### Selection

AG Grid row selection and range selection can map to different RevoGrid workflows depending on your product:

- row selection for choosing records;
- cell/range selection for spreadsheet-like operations;
- multi-range selection and range tools in Pro workflows;
- keyboard navigation and clipboard workflows;
- selected-row actions in toolbars or context menus.

Do not treat selection as a simple prop rename if users rely on keyboard behavior, copy/paste, range handles, or custom selection summaries. Test those workflows explicitly.

## Step 9: Replace AG Grid Enterprise workflows intentionally

If your AG Grid implementation uses Enterprise features, migrate by user workflow rather than by module name.

| Existing workflow | RevoGrid path |
| --- | --- |
| Large local datasets | Core virtual rows and columns. |
| Advanced filtering | Core filtering plus Pro filter workflows where needed. |
| Excel-like editing | Core editing plus Pro spreadsheet workflows. |
| Row grouping | Core grouping patterns or Pro grouping depending on UX. |
| Tree data | Core tree pattern or Pro TreeDataPlugin for richer hierarchy controls. |
| Pivot analytics | Pro Advanced [Pivot](/pivot/). Rebuild saved report definitions and test totals, drill-down, and opt-in V2 exact-calendar comparisons when a prior period is missing. |
| Integrated Charts | Use licensed Charts for a [grid-linked chart](https://pro.rv-grid.com/guides/charts/grid-integration/) or Pro Advanced Pivot Charts for a linked Pivot report. Rebuild range bindings, filter scope and chart options. Use the [Node.js SVG renderer](https://pro.rv-grid.com/guides/charts/server-rendering) if the report needs a static chart before hydration. |
| Gantt, scheduling and Kanban | Pro Advanced modules. Test dependency shifts and calendars in [Gantt](/gantt/), event reassignment and availability in [Scheduler](/jsscheduler), and transitions and work-in-progress limits in [Kanban](/kanban). |
| Excel import/export | Pro Lite [workbook editing](https://pro.rv-grid.com/guides/grid-utilities/workbook-editing/). Reopen a multi-sheet file and check cross-sheet formulas, named ranges, table references, styles and protected cells. Use formula auditing to trace references. |
| Batch editing, undo and audit | Pro Lite. Test staged writes and [remote conflict review](https://pro.rv-grid.com/guides/data-manage/batch-conflicts/) against the backend’s revision. Use [external-store history](https://pro.rv-grid.com/guides/data-manage/external-edit-history/) when the store owns writes. Durable audit attribution requires application persistence. |
| Live collaboration | Pro Lite [Collaborative Editing](https://pro.rv-grid.com/guides/data-manage/collaborative-editing/) is a separately installed package. Verify presence, conflicting edits, and permissions with the provider and backend you intend to use. |
| In-app AI actions | The Pro assistant needs an application interpreter and policy. For supported [Pivot Charts actions](https://pro.rv-grid.com/guides/pivot-charts/ai-assistant/), test preview, cancel and apply with the required modules. |
| Server-side data | Application-owned pagination and infinite loading, or Pro server loaders for supported workflows. Translate the query contract and verify export scope independently of the loaded viewport. |
| Master-detail | RevoGrid master-detail workflows or custom row/detail layouts. |

This is usually where a migration becomes product-specific. RevoGrid Core and AG Grid Community are both MIT; commercial features require the applicable RevoGrid Pro or AG Grid Enterprise license. Check your [RevoGrid plan and license](/guide/licensing), the [feature matrix](/pro/feature-table) and [AG Grid licensing](https://www.ag-grid.com/license-pricing/) before estimating. An existing AG Grid Enterprise license does not convey RevoGrid Pro rights. Get the basic grid running first, then migrate each advanced workflow with a focused acceptance test. If the required workload relies on AG Grid-specific integrated chart configuration, SSRM grouping/pivot state, or an exact Excel export contract, defer cutover until equivalent behavior is proven.

If you’re using a coding agent during the migration, [install the RevoGrid Agent Skills](/guide/ai-agents/) and give it one feature to check first.

> Use the revogrid-pro skill to check what I need to move my interactive Pivot report. Identify the package and license and show me a matching example before editing the app.

### Example acceptance criteria for advanced workflows

For each advanced feature, write acceptance criteria in product language:

```md
Feature: Order grouping

- Users can group orders by customer.
- Group headers show customer name and order count.
- Group expand/collapse state is preserved when filters change.
- Sorting inside each group follows the selected date order.
- Export includes the visible grouped structure.
```

Use the [Core 4.35.0 and licensed Pro 4.13.4 workbook results](https://rv-grid.com/benchmarks/spreadsheet-round-trip/typed-rerun-results.json) and [download the verified XLSX](https://rv-grid.com/benchmarks/spreadsheet-round-trip/revogrid-pro-4.13.4-typed-export.xlsx) as a fixture for numeric and date types. Repeat the check with the migrated application and the workbooks your users actually open and save. For server reports, compare loaded-row exports with the total authorized filtered result. [Remote grid export](https://pro.rv-grid.com/guides/grid-utilities/grid-remote-export/) · [Complete server Pivot export](https://pro.rv-grid.com/guides/pivot/server-side/complete-export/)

## Step 10: Handle server-side and remote data carefully

Some AG Grid implementations use the grid as a client-side view over a remote dataset. Others rely heavily on AG Grid server-side row model behavior.

Before migration, classify your data strategy:

| Current behavior | Migration approach |
| --- | --- |
| Small/medium local array | Move directly to `source`. |
| Large local array | Move to `source`, then profile custom renderers and formatting. |
| Backend pagination | Keep pagination in the app and feed visible rows into RevoGrid. |
| Infinite loading | Keep a request/cache layer outside the grid and update `source` as pages load. |
| Remote filtering/sorting | Route header sorting, initial load, saved views, and programmatic changes through the same app query or configured Pro loader. Prevent local application for interactions the backend owns. |
| Server-side grouping or pivoting | Define a backend contract and migrate that workflow separately. |

Do not copy an AG Grid [`getRows(params)` datasource](https://www.ag-grid.com/javascript-data-grid/server-side-model-datasource/) into a RevoGrid `source`. AG Grid's Client-Side Row Model and Infinite Row Model differ from its Enterprise SSRM. For RevoGrid, see [Server-side data, pagination, sorting and filtering](/guide/server-side-data) and use the explicit query contract for the chosen [Pro server loaders](https://pro.rv-grid.com/guides/server-data-queries/).

Define a backend query model from your business fields; map sort/filter operators and grouping routes to it rather than storing either library's payload verbatim. Validate allowed fields, operators and values on the server. Abort or ignore stale responses when the user changes filters quickly, keep stable IDs across pages, and verify exact totals against source data rather than totals derived from the currently loaded rows. Prevent the built-in local sort and filter when the backend owns those operations, and follow the edit/refresh boundary in Step 5 before applying a remote response.

In Core 4.35.0, `beforesortingapply` covers a [sortable header click](https://github.com/revolist/revogrid/blob/v4.35.0/src/plugins/sorting/sorting.plugin.ts#L48-L55). Use that event and `beforefilterapply` for the relevant UI interactions if your application owns queries. Cancel local application synchronously and dispatch the normalized query. Initial loads, saved-view restores, and programmatic sort changes should call the same query function directly or use the chosen Pro loader’s contract. Avoid separately applying local sort state to a server-owned row window.

For saved views, export the AG Grid column order, widths, pinning, sort/filter definitions and selection IDs into a versioned application model. Reconstruct the corresponding RevoGrid columns and filters using [state persistence](/guide/state-persistence). Restore selection by record ID when rows are filtered or reordered.

Verify this with two requests: restore a saved sort, then change it again before the first response returns. Deliver the first response last and confirm it cannot replace the newest rows. For an edit in flight, reorder the window between edit validation and commit. Check the requested record ID, the visible row values, and the backend write. Repeat with a paste into two independent records and a rejected value.

Do not hide backend state inside cell renderers. Remote data is easier to maintain when request state, cache state, grid state, and row data are separate.

## Step 11: Theme and UX migration

After the data model works, review visual and interaction parity.

Check these items:

- grid height and responsive layout;
- row height;
- column widths and resizing;
- pinned columns;
- header labels and custom headers;
- hover and focus states;
- editable-cell indication;
- invalid-cell indication;
- empty state;
- loading state;
- toolbar actions;
- context menu actions;
- keyboard navigation;
- dark mode if your product supports it.

Do not aim for pixel-perfect parity with the old grid if the new grid can provide a cleaner UX. Aim for workflow parity first, then improve the UI.

## A minimal before and after

Run either version in a Vite TypeScript browser project. Install `ag-grid-community@37.0.0` for the first version and `@revolist/revogrid@4.35.0` for the second. Use the same `orders.ts` module in both. The business workflow is intentionally small: sort orders by total and edit one draft order's total; approved totals and IDs remain locked. Do not share mutable row objects between the screens.

```ts
// orders.ts
export type Order = { id: string; customer: string; status: 'draft' | 'approved'; total: number };
export const makeOrders = (): Order[] => [
  { id: 'ORD-1001', customer: 'Acme', status: 'approved', total: 12800 },
  { id: 'ORD-1002', customer: 'Globex', status: 'draft', total: 3200 },
  { id: 'ORD-1003', customer: 'Initech', status: 'draft', total: 7600 },
];
```

AG Grid Community (`main.ts`):

```ts
// ag-screen.ts
import { AllCommunityModule, ModuleRegistry, createGrid } from 'ag-grid-community';
import type { GridOptions } from 'ag-grid-community';
import { makeOrders, type Order } from './orders';

ModuleRegistry.registerModules([AllCommunityModule]);
const host = document.createElement('div');
host.style.height = '320px';
document.body.append(host);
const gridOptions: GridOptions<Order> = {
  rowData: makeOrders(),
  getRowId: ({ data }) => data.id,
  columnDefs: [
    { field: 'id', pinned: 'left', headerName: 'ID', editable: false },
    { field: 'customer', editable: false, filter: 'agTextColumnFilter' },
    { field: 'status', editable: false },
    { field: 'total', editable: ({ data }) => data?.status === 'draft',
      valueSetter: ({ data, newValue }) => {
        if (typeof newValue !== 'number' || !Number.isFinite(newValue) || newValue < 0) return false;
        data.total = newValue;
        return true;
      },
    },
  ],
  defaultColDef: { width: 140, sortable: true },
  onCellValueChanged: ({ data, colDef, newValue }) => {
    console.log(data.id, colDef.field, newValue);
  },
};
createGrid(host, gridOptions);
```

RevoGrid Core (`main.ts`):

```ts
// revo-screen.ts
import { defineCustomElements } from '@revolist/revogrid/loader';
import { makeOrders } from './orders';
import { committedPatches } from './migration-edits';

defineCustomElements();
const grid = document.createElement('revo-grid');
grid.style.height = '320px';
grid.filter = true;
// Single-cell migration slice: add range validation before enabling clipboard/range UI.
grid.useClipboard = false;
grid.range = false;
grid.columns = [
  { prop: 'id', name: 'ID', size: 140, pin: 'colPinStart', readonly: true, sortable: true, filter: false },
  { prop: 'customer', name: 'Customer', size: 140, readonly: true, sortable: true, filter: 'string' },
  { prop: 'status', name: 'Status', size: 140, readonly: true, sortable: true, filter: false },
  { prop: 'total', name: 'Total', size: 140, sortable: true, filter: false,
    readonly: ({ model }) => model.status !== 'draft',
  },
];
grid.source = makeOrders();
grid.addEventListener('beforeedit', event => {
  if (event.detail.prop !== 'total') return;
  const value = event.detail.val;
  const parsed = typeof value === 'number' ||
    (typeof value === 'string' && value.trim()) ? Number(value) : NaN;
  if (!Number.isFinite(parsed) || parsed < 0) event.preventDefault();
  else event.detail.val = parsed;
});
grid.addEventListener('afteredit', event => {
  for (const patch of committedPatches(event.detail)) console.log(patch);
});
document.body.append(grid);
```

Use the `migration-edits.ts` helper from Step 5 alongside this example. Click the Total column header to sort ascending, then double-click the draft total for `ORD-1002`, enter `4200` and commit. Check the resulting ID, stored numeric value and untouched approved order. Try `-1`, an approved total, and a blank value; verify nothing is saved. The sample logs changes rather than saving to a backend. AG Grid infers a numeric editor; RevoGrid normalizes the text editor input. If numeric editing is essential, evaluate the optional [number column type](/guide/column/types) and verify your own locale and business constraints. The actual grid uses a browser viewport; server-side rendering requires a separate integration. These two examples were run in Chromium and WebKit with pointer sorting, edit/commit, invalid and blank input rejection, locked approved totals and Escape cancellation.

That is the right first migration target. After that, add back the workflows that make your grid valuable: editing, validation, filtering, sorting, custom cells, selection, export, and advanced modules.

## Suggested migration checklist

Use this order to keep the migration controlled:

1. Create a RevoGrid screen next to the existing AG Grid screen.
2. Copy the same row array into `source`.
3. Convert `columnDefs` to `columns` with only `prop`, `name`, width, pinning, sorting, filtering, and read-only settings.
4. Confirm virtualization, sizing, scrolling, and first paint.
5. Decide the editing policy: default editable, default read-only, or permission-based.
6. Add `beforeeditstart`, `beforeedit`, and `afteredit` for edit workflows.
7. Add filtering and sorting.
8. Port simple formatters to `cellTemplate` or `columnTypes`.
9. Port framework renderers only where the cell really needs framework state.
10. Port custom editors.
11. Reconnect application state synchronization.
12. Migrate selection, clipboard, export, grouping, tree, pivot, and other advanced workflows.
13. Run browser tests around the real user flows before removing AG Grid.

The goal is not to make the first RevoGrid commit feature-complete. Use a route-level feature flag to run the new screen with a small internal cohort; keep the existing grid and saved preferences available until the acceptance tests pass. Do not run competing save handlers in both grids. Roll back the screen without undoing legitimate backend changes if a parity check fails.

## Migration test plan

Before removing AG Grid, test real user journeys instead of only checking screenshots. Record which grid version, plugin tier, browser and dataset were used. Compare persisted rows and exported files, not just displayed text; use the same workload and hardware for performance. Test a read-only control alongside every edit workflow.

| Area | What to test |
| --- | --- |
| Data rendering | Correct row count, empty state, loading state, nested values, null values. |
| Column behavior | Widths, pinned columns, hidden columns, resizing, custom headers. |
| Editing | After sorting/filtering, commit one draft record by ID; verify the approved record is untouched, negative and blank values fail, and Escape discards the draft. |
| Formatting | Currency, dates, percentages, status badges, links, icons. |
| Sorting/filtering | Saved filters, multi-column sorting, numeric sorting, formatted values. |
| Selection | Row selection, cell selection, keyboard navigation, toolbar actions. |
| Clipboard | Paste a multi-row rectangle from Excel containing disallowed and allowed cells, verify exact persisted records and atomicity policy, then undo/redo if the chosen tier supports it. |
| Performance | Large data first paint, scroll performance, renderer cost. |
| Accessibility | Keyboard navigation, focus visibility, screen-reader labels if required. |
| Integration | Reopen a saved view after a schema change, refetch after a rejected save, test out-of-order remote results and source replacement during a pending edit (no wrong-record write), and read exported files independently for IDs, totals and types. |

## Common pitfalls

### Porting renderer components too early

Render the grid with plain text first. Once rows, columns, and sizing are correct, migrate renderers. This makes it clear whether a problem belongs to data mapping or cell UI.

### Treating `editable` as a direct rename

AG Grid often marks editable columns with `editable: true`. RevoGrid uses `readonly` to lock columns or the whole grid. During migration, audit which columns should be editable, which should be locked, and which need permission-based logic.

### Recreating AG Grid internals instead of product behavior

Do not build an AG Grid compatibility layer unless you really need one temporarily. A compatibility layer can be useful for a first pass, but the final code should use RevoGrid concepts directly.

### Hiding too much logic in event handlers

AG Grid applications sometimes accumulate business rules inside grid callbacks. Move reusable rules into application services or store actions, then call them from RevoGrid events. That keeps the grid replaceable and easier to test.

### Migrating all Enterprise features at once

Pivoting, row grouping, server-side data, Excel export, and tool panels are different product workflows. Migrate them separately with clear acceptance criteria.

### Forgetting the Web Component boundary

RevoGrid works across frameworks because the core is a Web Component. That is an advantage, but it also means SSR and browser-only behavior should be handled intentionally. In SSR frameworks, load the grid on the client side.

### Doing heavy work inside every cell

Virtualization keeps the grid fast by rendering visible cells, but expensive custom renderers can still hurt performance. Precompute values when possible, keep templates small, and avoid heavy DOM work inside every cell.

## When RevoGrid is a good migration target

RevoGrid is a strong fit when your product needs:

- large data rendering with virtual rows and columns;
- spreadsheet-like editing;
- custom cells and editors;
- React, Vue, Angular, Svelte, or Web Component usage;
- a grid core that can be extended with plugins;
- advanced workflows such as pivot, Gantt, scheduling, tree, master-detail, edit history, or Excel-oriented workflows through RevoGrid Pro.

It is also a good fit when your team wants the grid to be a foundation for complex product UI rather than just a table replacement.

## What to read next

- [JavaScript Data Grid Quick Start](/guide/)
- [RevoGrid Installation](/guide/installation)
- [React Data Grid](/guide/react/)
- [Vue 3 Data Grid](/guide/vue3/)
- [Angular Data Grid](/guide/angular/)
- [Svelte Data Grid](/guide/svelte/)
- [RevoGrid Editing](/guide/editing)
- [RevoGrid Filtering](/guide/filters)
- [RevoGrid Sorting](/guide/sorting)
- [Column Types and Formats](/guide/column/types)
- [Programmatic Grid Control](/guide/programmatic-control)
- [AG Grid Alternative](/compare/ag-grid-alternative/)

## FAQ

### Can RevoGrid replace AG Grid?

Yes, for many applications. RevoGrid is a strong fit when you need a fast JavaScript data grid with virtualized rendering, editable cells, framework support, custom renderers, events, and a path to advanced Pro workflows. Highly AG Grid-specific Enterprise implementations should be migrated workflow by workflow.

### Do I need to rewrite my data?

Usually no. If your existing AG Grid uses an array of plain row objects, that array can usually become RevoGrid `source`. Most migration work is in columns, events, custom rendering, custom editing, selection behavior, and advanced grid features.

### What is the first thing to migrate?

Start with `rowData` to `source` and `columnDefs` to `columns`. Map `field` to `prop`, `headerName` to `name`, and basic width/read-only settings. Do not start with custom renderers or Enterprise workflows.

### Does RevoGrid work in React, Vue, Angular, and Svelte?

Yes. RevoGrid has a Web Component foundation and framework integration guides for React, Vue, Angular, Svelte, TypeScript, and plain JavaScript.

### Should I migrate all AG Grid features in one release?

No. Render the basic grid first, then migrate editing, filtering, sorting, selection, export, and advanced workflows in separate, testable steps.

### How should I migrate custom AG Grid cell renderers?

Start by classifying each renderer. Simple display formatting should become a `cellTemplate` or reusable `columnType`. Interactive framework components should be migrated with the framework-specific renderer APIs. Avoid moving heavy business logic into cell renderers.

### How should I migrate AG Grid Enterprise features?

Migrate them by workflow. For example, write acceptance criteria for pivot analytics, row grouping, tree data, Excel export, or server-side loading, then implement each workflow using the relevant RevoGrid core, plugin, or Pro feature.
