---
title: Connect RevoGrid to an external store
description: Show rows from an external store and keep them up to date in RevoGrid for React, Vue 3, or Angular.
---

# Connect RevoGrid to an external store

If your rows are already in React state, a Vue ref, or an Angular signal, bind them to `source`. If your store exposes a `subscribe()` method, use `GridControl` to read the current rows and listen for changes once the grid is ready.

Import `GridControlsProvider` and `GridControl` from the same package as your grid. Both are included in the React, Vue 3, and Angular wrappers.

## Read rows from the store

The example shows a read-only list of names. The grid reads the initial rows with `getRows()` and reads them again whenever the store calls its listener. The return value from `subscribe()` tells the grid how to stop listening.

```ts
// row-binding.ts
import type { GridControlMount } from '@revolist/revogrid';

type Row = { id: number; name: string };

export interface RowStore {
  getRows(): readonly Row[];
  subscribe(listener: () => void): () => void;
}

export const columns = [{ prop: 'name', name: 'Name' }];

export function bindRows(store: RowStore): GridControlMount {
  return (_host, grid, signal) => {
    const updateGrid = () => {
      if (!signal.aborted) {
        grid.source = [...store.getRows()];
      }
    };

    updateGrid();
    return store.subscribe(updateGrid);
  };
}
```

Use your own store or copy this small one to try the example.

```ts
// row-store.ts
import type { RowStore } from './row-binding';

let rows = [{ id: 1, name: 'Anna' }];
const listeners = new Set<() => void>();

export const rowStore: RowStore = {
  getRows: () => rows,
  subscribe(listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

export function replaceRows(nextRows: typeof rows) {
  rows = nextRows;
  for (const listener of listeners) {
    listener();
  }
}
```

## Connect the grid

Put the grid and `GridControl` inside the same `GridControlsProvider`. If the page has several grids, give each grid its own provider. The examples create `mountRows` once so rendering the component again keeps the existing subscription.

::: code-group

```tsx [React]
import {
  GridControl,
  GridControlsProvider,
  RevoGrid,
} from '@revolist/react-datagrid';
import { rowStore } from './row-store';
import { bindRows, columns } from './row-binding';

const mountRows = bindRows(rowStore);

export function StoreGrid() {
  return (
    <GridControlsProvider>
      <RevoGrid columns={columns} readonly style={{ height: 320 }} />
      <GridControl mount={mountRows} />
    </GridControlsProvider>
  );
}
```

```vue [Vue 3]
<script setup lang="ts">
import {
  GridControl,
  GridControlsProvider,
  VGrid,
} from '@revolist/vue3-datagrid';
import { rowStore } from './row-store';
import { bindRows, columns } from './row-binding';

const mountRows = bindRows(rowStore);
</script>

<template>
  <GridControlsProvider>
    <VGrid :columns="columns" :readonly="true" style="height: 320px" />
    <GridControl :mount="mountRows" />
  </GridControlsProvider>
</template>
```

```ts [Angular]
import { Component } from '@angular/core';
import {
  GridControl,
  GridControlsProvider,
  RevoGrid,
} from '@revolist/angular-datagrid';
import { rowStore } from './row-store';
import { bindRows, columns } from './row-binding';

@Component({
  selector: 'app-store-grid',
  standalone: true,
  imports: [GridControl, GridControlsProvider, RevoGrid],
  template: `
    <revo-grid-controls-provider>
      <revo-grid
        [columns]="columns"
        [readonly]="true"
        style="height: 320px"
      ></revo-grid>
      <revo-grid-control [mount]="mountRows"></revo-grid-control>
    </revo-grid-controls-provider>
  `,
})
export class StoreGrid {
  readonly columns = columns;
  readonly mountRows = bindRows(rowStore);
}
```

:::

Once the grid displays Anna, call `replaceRows([{ id: 2, name: 'Ben' }])` from your app. The grid should now show Ben.

## When the grid goes away

`GridControl` calls `mount(host, grid, signal)` once the grid is ready. The example returns the store's unsubscribe function. `GridControl` calls it when the grid is removed or replaced, when the control unmounts, or when the mount callback changes. If your callback also starts a request, pass `signal` to `fetch` so the request stops when the connection closes.

To connect a control outside the provider, pass the ready grid element as its `grid` input. Leave `grid` undefined to use the nearest provider, or pass `null` to disconnect.

If you're writing a component that needs to read the current grid, use `useGridControls()` in React or Vue 3. React returns the grid or `null`, and Vue returns a computed ref. In Angular, inject `GridControlsScope` and use its `grid` and `subscribe()` members.

Assigning `source` replaces the row list. For individual cell edits, see [Data source loading and syncing](/guide/data-sync) or the [Pro example with undo and redo](/blog/data-grid-undo-redo-external-store). For loading pages of rows from an API, see [Server-side data](/guide/server-side-data).
