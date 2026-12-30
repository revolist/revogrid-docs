---
title: JSX and TSX templates
description: Render custom RevoGrid cells and headers with the grid's JSX factory or a framework template adapter.
---

# JSX and TSX templates

Use `cellTemplate` for cell content and `columnTemplate` for column headers. A native grid template returns a RevoGrid VNode. When rendering an actual framework component, use the framework wrapper's template adapter.

## Configure the JSX transform

For a standalone template project, configure TypeScript's classic JSX transform with RevoGrid's `h` factory. The value `"react"` selects the classic transform.

```json [tsconfig.json]
{
  "compilerOptions": {
    "jsx": "react",
    "jsxFactory": "h"
  }
}
```

Import `h` in the TSX module. Keep your framework's JSX transform for other modules. If a framework build also transforms this file, call the template's `createElement` argument directly or isolate the native TSX module under a build that uses the grid factory.

```tsx [status-cell.tsx]
import { h, type CellTemplate } from '@revolist/revogrid';

export const statusCell: CellTemplate = (_createElement, { value }) => (
  <span class="task-status">{String(value ?? '')}</span>
);
```

Bind the template on a column. Values inserted as children are rendered as text.

```ts
import { statusCell } from './status-cell';

const columns = [{ prop: 'status', name: 'Status', cellTemplate: statusCell }];
```

The header version uses the column metadata. It also works in a plain TypeScript file by calling the supplied factory.

```ts
import type { ColumnTemplateFunc } from '@revolist/revogrid';

const statusHeader: ColumnTemplateFunc = (createElement, column) =>
  createElement('span', { class: 'status-header' }, column.name);

const columns = [{ prop: 'status', name: 'Status', columnTemplate: statusHeader }];
```

Keep render callbacks focused on presentation. Derive the content from current row and column values, and run requests, subscriptions or data updates in an event handler or [plugin](./plugin/). Use the [editor API](./cell/editor) when the task needs edit completion, Escape handling or validation.

## Use stable keys

<!--@include: ./cell/_key.warning.md-->

<!--@include: ./cell/_key.md-->

<!--@include: ../guide/demos/jsx/jsx.simple.example.md -->
