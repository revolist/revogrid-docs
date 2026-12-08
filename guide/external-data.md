---
title: Connect RevoGrid to an external store
description: Use GridControlsProvider and GridControl to connect a ready RevoGrid instance to application-owned data in React, Vue 3, or Angular.
---

# Connect RevoGrid to an external store

Use the grid's `source` prop or input when your framework already exposes the rows as reactive state. When an external store, observable, or SDK provides an imperative subscription, use `GridControlsProvider` and `GridControl` to attach that subscription to the grid when it is ready.

The components are included in the open-source framework wrappers:

| Framework | Import from                  |
| --------- | ---------------------------- |
| React     | `@revolist/react-datagrid`   |
| Vue 3     | `@revolist/vue3-datagrid`    |
| Angular   | `@revolist/angular-datagrid` |

Place the grid and the binding inside the same provider. Each provider connects one grid. Use a separate provider for each independent grid.

## Bind a row subscription

This read-only example sets the initial rows and updates the grid when the store publishes a new dataset. The store implements `getRows()` for the current snapshot and `subscribe(listener)` to return an unsubscribe function. Connect your application's store using this interface.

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
    const publish = () => {
      if (!signal.aborted) {
        grid.source = [...store.getRows()];
      }
    };

    publish();
    return store.subscribe(publish);
  };
}
```

Use your application's `RowStore` implementation or start with this in-memory store. Call `replaceRows()` when your application receives a new snapshot.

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

Keep the mount callback stable so re-rendering leaves the subscription in place.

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

## Connection lifecycle

- `GridControl` calls `mount(host, grid, signal)` when the scoped grid is ready. Return a cleanup function to release subscriptions when the grid is removed or replaced, the control unmounts, or its mount callback changes. Pass the supplied signal to async work such as `fetch`.
- To connect a control outside the provider, pass a ready grid element through its `grid` input. An omitted or `undefined` input uses the nearest provider, and `null` disconnects the control.
- For a custom framework component, use `useGridControls()` in React or Vue 3, or inject `GridControlsScope` in Angular. React returns the grid or `null`, Vue returns a computed ref, and Angular exposes `grid` and `subscribe()`.

Use this binding for dataset-level changes. For incremental edits, see [Data source loading and syncing](/guide/data-sync) and the [Pro example for editing an external store with undo and redo](/blog/data-grid-undo-redo-external-store). For remote paging, sorting, and filtering, see [Server-side data](/guide/server-side-data).
