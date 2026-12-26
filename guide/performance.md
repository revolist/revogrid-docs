---
title: RevoGrid Performance and Virtualization
description: Understand RevoGrid virtual rendering, frame sizing, targeted updates, browser resource limits, asynchronous filtering, and when to load data on the server.
head:
  - - meta
    - name: keywords
      content: RevoGrid performance, virtual scrolling grid, frameSize, disableVirtualX, disableVirtualY, jobsBeforeRender
---

# RevoGrid Performance and Virtualization

RevoGrid is designed to stay responsive with large datasets by rendering only what is needed. This guide explains the main performance-related props and when to use them.

## Virtual rendering is the default

The grid renders:

- visible rows and columns
- a small buffer outside the viewport
- pinned regions in coordinated viewports

Virtualization limits DOM rendering; it does not limit the memory occupied by the loaded rows, indexes, plugin state or generated export. Expensive cell templates, repeated source replacement, sorting, filtering, formulas, grouping, layout and network work can each dominate the cost. The right optimization depends on the operation, data and enabled features.

Three distinct scopes matter:

- `getSource()` reads the loaded source for a row region, including rows excluded by current filtering.
- `getVisibleSource()` reads the projected rows after local sorting and filtering, including off-screen rows. It is not a DOM-viewport API.
- The rendered viewport is a smaller set of rows and columns plus a buffer and pinned regions.

Do not use the rendered cells as the authoritative set of data for a total, a save or an export. If only a remote window is loaded, neither source method represents the entire backend dataset. Use [server-side data](/guide/server-side-data) for a bounded remote query.

## `frameSize`

`frameSize` defines how many extra rows and columns are rendered outside the visible area.

```ts
grid.frameSize = 1;
```

Consider a higher value if fast scrolling exposes blank areas. A larger buffer can also increase template mounting and memory cost, so measure before increasing it.

Use a smaller buffer if off-screen rendering is the bottleneck, and verify that scrolling remains acceptable.

Starting point:

- `1` is a good default for most apps
- increase it gradually if you see visible blanking during very fast scrolls

## `disableVirtualX`

`disableVirtualX` disables lazy rendering for columns.

```ts
grid.disableVirtualX = true;
```

This can help when:

- the grid has only a small number of columns
- you prefer stable DOM for horizontally visible cells
- initial rendering is more important than horizontal virtualization

Do not enable it by default for wide grids.

Example:

```ts
grid.disableVirtualX = grid.columns.length < 10;
```

## `disableVirtualY`

`disableVirtualY` disables lazy rendering for rows.

```ts
grid.disableVirtualY = true;
```

This is only appropriate when the row count is small enough that full vertical rendering is affordable.

Example:

```ts
grid.disableVirtualY = grid.source.length < 100;
```

## `jobsBeforeRender`

`jobsBeforeRender` lets you defer the first meaningful render until required async work is ready.

```ts
grid.jobsBeforeRender = [
  fetch('/api/schema').then(r => r.json()),
  fetch('/api/initial-grid-state').then(r => r.json()),
];
```

Good use cases:

- schema or permissions that must load before columns are built
- plugin bootstrapping that would otherwise cause immediate double rendering
- initial app state that must exist before the first visible grid

Typical setup:

```ts
const schemaJob = fetch('/api/columns').then(r => r.json());
const settingsJob = fetch('/api/grid-settings').then(r => r.json());

grid.jobsBeforeRender = [schemaJob, settingsJob];
```

## Renderer performance tips

- keep `cellTemplate` work small
- avoid network requests from inside renderers
- avoid rebuilding large arrays or objects on every cell render
- prefer data precomputation before assigning `source`

Bad pattern:

```ts
cellTemplate: () => {
  const expensive = largeArray.filter(x => x.active);
  return h('div', expensive.length);
}
```

Better pattern:

```ts
const activeCount = largeArray.filter(x => x.active).length;

cellTemplate: () => h('div', activeCount)
```

## Update methods for smoother UX

When you need to update a specific visible cell, `setDataAt` is often cheaper than rebuilding the entire grid state from scratch.

See [Programmatic Grid Control](/guide/programmatic-control).

## Source updates and scroll position

A full source replacement is a dataset-level update, not merely a repaint. It can affect the user's active editor, selection, scroll position and plugin state. Prefer incremental updates when records change individually; when your store publishes immutable snapshots, use a deliberate refresh strategy and retain stable record IDs.

A version-specific example: Core 4.35.0 switches to an asynchronous filtering path for a source of at least 15,000 rows with active filters. The filtered projection may temporarily be empty while the latest result is prepared, preventing an unfiltered flash. In a controlled browser test replacing a sorted and filtered source while scrolled away from the top, positions were retained below that threshold (14,996 rows), but reset at 15,000 and on a 100,000-row workload. The final sorted/filtered rows were correct. See the [tagged Core source](https://github.com/revolist/revogrid/blob/v4.35.0/src/plugins/filter/filter.constants.ts) for the version-specific threshold; it is not a public configuration contract.

For a continuously refreshed workspace, save the logical row's stable ID before replacing the source. When the latest projection has completed, resolve that ID against the new displayed rows and use the public scroll method if the record is still present. Restore only if the user has not navigated since the refresh; do not force the old position after a query change or a deliberate scroll. Avoid arbitrary timers and do not bypass the pending-filter guard.

See [Data loading and syncing](/guide/data-sync), [State persistence](/guide/state-persistence) and [Programmatic Grid Control](/guide/programmatic-control).

## Performance checklist

- use plain values before custom templates
- keep row data normalized before it reaches the grid
- prefer `setDataAt` for targeted updates
- use `getVisibleSource()` for the complete locally projected result, not for just the mounted cells
- use server-side pagination, filtering, sorting, or grouping when the full dataset should not live in the browser
- leave virtualization enabled unless the dataset is genuinely small

## Measure your production workload

There is no universal safe maximum row count. The loaded payload, number of columns, row heights, pins, cell complexity, feature combinations, device memory and browser determine the result. A scrolling benchmark alone cannot predict edit or export performance.

For a representative workload, record the exact Core and plugin versions, build mode, browser, viewport and hardware. Measure initial render, sustained scrolling, source refresh during sorting/filtering, edit-to-commit latency, memory growth, and export time separately. Verify that row identities and computed values remain correct, not just that rendering finishes. Run repeated observations and report failed cases and tail latency as well as a median.

For a remote application, also measure request latency, retry/cancellation behavior, stale response handling and the cost of loading a new window. Use the [benchmarks](/benchmarks) as reproducible starting workloads, not a capacity guarantee.

## Related guides

- [Benchmarks](/benchmarks)
- [Understanding Viewports](/guide/viewports)
- [Server-side data, pagination, sorting, and filtering](/guide/server-side-data)
- [Best Practices](/guide/patterns)
- [Programmatic Grid Control](/guide/programmatic-control)
- [API: RevoGrid](/guide/api/revoGrid)
