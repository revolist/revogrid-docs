---
title: "React Data Grid: Installation and Getting Started"
description: Learn how to use RevoGrid in React with typed props, refs to the underlying grid instance, custom renderers, custom editors, and event handling.
head:
  - - meta
    - name: keywords
      content: React data grid, RevoGrid React, React grid instance methods, React virtual data grid, React editable grid
---

# React Data Grid: Installation and Getting Started

[Explore the React Data Grid](/react-data-grid) · [Try the React demo](/guide/demos/react/react-datagrid) · [Compare React data grid libraries](/blog/top-5-react-datagrid-libraries-2026) · [Review Pro pricing](/pricing)

RevoGrid gives React applications a fast virtualized [React data grid](/react-data-grid) without changing the core grid behavior. You pass `columns` and `source` as props, then use a ref when you need to call instance methods such as `setCellEdit`, `scrollToRow`, or `getVisibleSource`.

<ReactDocsDemo example="hr" label="React HR grid demo" :height="600" />


<!--@include: ./_install.md-->

## Minimal setup

```tsx
<!--@include: ../../demo/react/react-datagrid.tsx-->
```

For an interactive example and sandbox, open the [React Data Grid demo](/guide/demos/react/react-datagrid).

<!--@include: ../parts/_agent-skills.md-->

> Use revogrid to add quantity validation to my React grid. Keep columns stable and test negative values on edit and paste.

## Working with `columns` and `source`

In React, the most maintainable pattern is:

- keep `columns` stable unless configuration really changed
- update `source` from application state
- use grid methods for imperative actions instead of reaching into internal DOM

<ReactDocsDemo example="start" label="React getting started demo" :height="200" />

## Accessing grid instance methods

Use a ref to the wrapped grid element, then call the public API on the underlying instance:

```tsx
import { useRef } from 'react';

function App() {
  const gridRef = useRef<any>(null);

  const focusFirstPriceCell = async () => {
    await gridRef.current?.scrollToRow?.(0);
    await gridRef.current?.setCellEdit?.(0, 'price');
  };

  return (
    <>
      <button onClick={focusFirstPriceCell}>Edit first price</button>
      <RevoGrid ref={gridRef} columns={columns} source={source} />
    </>
  );
}
```

## Custom renderers and editors

Use these pages for React-specific customization:

- [React Cell Template](/guide/react/renderer)
- [React Cell Editor](/guide/react/editor)

## Event handling

React apps usually listen for the same grid events as plain JavaScript:

- `beforeedit`
- `afteredit`
- `beforefilterapply`
- `beforesourceset`

If you need to shape event-driven workflows, start with [Event Patterns and Lifecycles](/guide/events-guide).

## SSR and client-only behavior

RevoGrid depends on browser APIs, so server-rendered React environments should load it on the client side. If your app uses Next.js or another SSR framework, render the grid in a client component or dynamically load it on the client.

For a working example with save conflict recovery, see how to [mount an editable grid in Next.js and save rows to SQLite](/blog/nextjs-editable-data-table).

## Related guides

- [Connect RevoGrid to an external store](/guide/external-data)
- [Programmatic Grid Control](/guide/programmatic-control)
- [Advanced Configuration](/guide/advanced-configuration)
- [Grid Performance and Virtualization](/guide/performance)

If you are choosing a library, [compare React data grids](/blog/top-5-react-datagrid-libraries-2026) by features, integration and licensing.

<!--@include: ./_examples.md-->
