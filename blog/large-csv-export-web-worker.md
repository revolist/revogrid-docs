---
title: "Export Large CSV Files in JavaScript with a Web Worker"
description: "Try a large CSV export from a JavaScript data grid. Use RevoGrid Pro to format rows in a Web Worker, preserve sort and filter order, and measure responsiveness."
excerpt: "Move CSV formatting off the main thread while retaining grid export semantics and measuring responsiveness."
cardTitle: "Export large CSV files with a Web Worker"
image: /blog/large-csv-export-web-worker.png
imageAlt: "Orders grid with an active cell selection and a CSV export panel showing Web Worker batch progress."
socialImage: /blog/large-csv-export-web-worker.png
outline: deep
date: 2026-12-02
dateModified: 2026-12-05
author: RevoGrid Team
category: Engineering
tags:
  - Data Grid
  - CSV
  - Web Workers
  - Performance
  - React
head:
  - - link
    - rel: canonical
      href: https://rv-grid.com/blog/large-csv-export-web-worker
  - - meta
    - property: og:title
      content: "Export Large CSV Files in JavaScript with a Web Worker"
  - - meta
    - property: og:description
      content: "Try a large CSV export from a JavaScript data grid. Use RevoGrid Pro to format rows in a Web Worker, preserve sort and filter order, and measure responsiveness."
  - - meta
    - property: og:type
      content: article
  - - meta
    - property: og:url
      content: https://rv-grid.com/blog/large-csv-export-web-worker
---

<script setup>
import CsvExportExample from './large-csv-export/CsvExportExample.vue'
</script>

# Export Large CSV Files in JavaScript with a Web Worker

![Orders grid with an active cell selection and a CSV export panel showing Web Worker batch progress.](/blog/large-csv-export-web-worker.png)

To export a large CSV from a JavaScript data grid, format rows in a Web Worker and send them in bounded batches. RevoGrid Pro’s `ExportCsvWorkerPlugin` exports the loaded grid data in its current sort and filter order. Virtualization reduces rendered DOM nodes. Export still has to serialize every included field.

## Try the CSV download

Sort by Amount or filter Customer to `Alpine, Inc.`. Once the grid updates, download the CSV. The grid contains 10,000 sample orders. The file follows the current view across all its loaded rows, including rows outside the viewport. Customer names include commas, quotes, and Unicode so you can inspect how the file escapes text.

<CsvExportExample />

## What makes a CSV export expensive?

A CSV encoder has to inspect values, escape quotes and delimiters, handle line breaks, and assemble bytes or strings. Even if every row is already in memory, this work can monopolize the browser's main thread. The user notices unresponsive buttons and stalled scroll, not the number of rows currently rendered.

There are three separate costs:

| Stage | Work |
| --- | --- |
| Resolve export data | Determine rows, order, columns, headers and field mappings |
| Serialize | Encode each cell, escape values, insert delimiters and construct file parts |
| Deliver | Assemble the Blob, create a download or upload to another service |

Putting the serialization stage in a worker does not make the other stages free. Sending a giant object graph to a worker can itself cause expensive structured cloning and extra memory use.

## A bounded export pipeline

The worker export captures the ordered row membership and column mapping from the grid stores, then creates one batch at a time.

```text
Visible grid store rows + ordered columns
    |
    +--> write headers once
    |
    +--> project bounded batch to exported fields
              |
              +--> clone-safe primitive values --> worker formatter
              |
              +--> complex values / unavailable worker
                       --> main-thread formatter after yielding
    |
    v
Ordered Blob parts --> final CSV Blob --> download
```

The released implementation caps a batch at 2,048 rows and targets 16,384 cells per batch (at least one row, so a very wide single row can exceed that target). These are implementation details, not configurable API guarantees or benchmark results. Projecting the fields prevents unrelated row properties from entering the worker. The encoder awaits each worker result before requesting the next batch; it does not queue the entire dataset into worker messages.

Complex values use the main-thread formatter so they retain the existing CSV serialization behavior. If a worker cannot start or fails, subsequent formatting uses the bounded fallback and yields between batches. This reduces the size of individual main-thread jobs, but does not guarantee that each job finishes within a frame budget.

## React implementation

Install [RevoGrid Pro](https://pro.rv-grid.com/guides/installation/) and the [React data grid](/guide/react/). The worker is an opt-in plugin. Use a single export in flight; this example displays progress as a busy state rather than inventing a percentage that the API does not expose.

```tsx
import { useRef, useState } from 'react';
import { RevoGrid } from '@revolist/react-datagrid';
import { ExportCsvWorkerPlugin } from '@revolist/revogrid-pro';
import '@revolist/revogrid-pro/styles.css';

type Order = { id: string; customer: string; amount: number };
const plugins = [ExportCsvWorkerPlugin];
const columns = [
  { prop: 'id', name: 'Order ID', sortable: true },
  { prop: 'customer', name: 'Customer', sortable: true },
  { prop: 'amount', name: 'Amount', sortable: true },
];

export function OrdersGrid({ rows }: { rows: Order[] }) {
  const grid = useRef<HTMLRevoGridElement>(null);
  const inFlight = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function exportCsv() {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError('');
    try {
      const exporter = (await grid.current?.getPlugins())?.find(
        plugin => plugin instanceof ExportCsvWorkerPlugin,
      );
      if (!exporter) throw new Error('CSV export is not ready');
      await exporter.exportFile({
        filename: 'orders',
        columnDelimiter: ',',
        bom: true,
      });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Export failed');
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  return (
    <>
      <button disabled={busy} onClick={() => void exportCsv()}>
        {busy ? 'Preparing CSV…' : 'Download CSV'}
      </button>
      {error && <p role="alert">{error}</p>}
      <RevoGrid ref={grid} style={{ height: 420 }} readonly filter
        columns={columns} source={rows} plugins={plugins} />
    </>
  );
}
```

For an upload or file validation instead of a download, use `exportBlob(options)`. It returns `null` if the cancelable `beforeexport` event cancels the request. The event also lets the application replace the export data.

Deploy the worker asset alongside the distribution and allow it under your site's Content Security Policy worker-src directive. Test the production bundle, not just the dev server, since the asset URL and policy may differ.

## What exactly goes into the file?

The worker export uses visible grid row and column order, including pinned sections; it excludes filtered or trimmed rows. Here visible refers to the logical grid view rather than just the virtualized viewport. On a remotely paged or infinite source, only loaded rows are available.

Row membership is captured at export start, but values are read as batches are processed. If the user or a remote update changes a cell during export, the file can include values from different moments. A read-only UI alone does not prevent server refreshes. If an exact snapshot is required, freeze the relevant source revision or export from a versioned immutable copy. For a full remote dataset, perform an authorized backend export against the query and a defined revision.

::: info Note
The final Blob still lives in browser memory. This implementation is not a streaming-to-disk writer or an unlimited-size export.
:::

CSV quoting is also not protection against spreadsheet formula injection. If fields contain untrusted strings, define a CSV-to-spreadsheet safety policy for values starting with formula control characters. Preserve the difference between an intentional numeric negative value and a dangerous user-supplied formula-like string.

## Worker versus main-thread measurements

On an Apple M1 Pro with 16 GB of RAM and headless Chromium 158, we exported the same 100,000 loaded rows and eight columns through the RevoGrid Pro 4.5.1 trial build in a local docs preview. The fixture included quoted customer names, Unicode, missing values, and multiline text. We ran one warm-up per mode, then five measured runs per mode in alternating order. CPU throttling was off, and the timing ends when `exportBlob()` resolves. To trigger the plugin’s main-thread fallback, we blocked its worker script request and kept the grid data and export options identical.

| Export path | Median (range) | Longest main-thread task observed |
| --- | ---: | --- |
| Web Worker | 242 ms (233–256 ms) | None at 50 ms or longer |
| Batched main-thread fallback | 321 ms (316–330 ms) | None at 50 ms or longer |

All 12 exports produced the same 5,397,865 bytes and SHA-256 digest. The worker finished sooner on this fixture, and both paths stayed below Chromium’s Long Tasks threshold. Batch cost, device speed, data shape, and worker startup can change the result.

::: details Recreate the 100,000-row fixture

Use the properties in this order with headers ID, Customer, Amount, Status, Currency, Region, Note, and Reference. Use the default comma and CRLF delimiters and set `bom: true`.

```ts
const customers = ['Alpine, Inc.', 'North "Star"', 'Élan'];
const rows = Array.from({ length: 100_000 }, (_, i) => ({
  id: i + 1,
  customer: customers[i % customers.length],
  amount: i / 100,
  status: i % 2 ? 'Paid' : 'Pending',
  currency: 'USD',
  region: 'West',
  note: i % 19 ? null : 'First line\nSecond line',
  reference: `REF-${i}`,
}));
```

Expected SHA-256 for the exported Blob is `42303e616b1cbf7d2fa513673d9bcb2b4243ffe8f0431e08f57c434ce4df8258`.

:::

## Measure responsiveness as well as export duration

A faster total export can still create an unacceptable input delay. Measure at least wall-clock export time, frame gaps, long tasks and the resulting byte length. Compare exactly the same data, export scope, headers and formatting options. Validate the output separately.

The following browser-side harness measures an exporter that returns a Blob. It does not include file-picker/download time. It uses the Long Tasks API where supported and samples animation frame gaps; the latter also reflects OS scheduling, refresh rate and other page activity.

```ts
export async function measureCsv(run: () => Promise<Blob | null>) {
  const longTasks: number[] = [];
  let observer: PerformanceObserver | undefined;
  if (typeof PerformanceObserver !== 'undefined' &&
      PerformanceObserver.supportedEntryTypes.includes('longtask')) {
    observer = new PerformanceObserver(list => {
      for (const entry of list.getEntries()) longTasks.push(entry.duration);
    });
    observer.observe({ type: 'longtask' });
  }

  let maxFrameGapMs = 0;
  let previous = await new Promise<number>(requestAnimationFrame);
  let frame = 0;
  function tick(now: number) {
    maxFrameGapMs = Math.max(maxFrameGapMs, now - previous);
    previous = now;
    frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
  const start = performance.now();

  try {
    const blob = await run();
    const exportMs = performance.now() - start;
    // Allow a frame and queued observer records to arrive after serialization.
    await new Promise<number>(requestAnimationFrame);
    await new Promise<void>(resolve => setTimeout(resolve, 0));
    if (observer) {
      for (const entry of observer.takeRecords()) longTasks.push(entry.duration);
    }
    return {
      exportMs,
      maxFrameGapMs,
      longTaskCount: observer ? longTasks.length : null,
      longestTaskMs: observer ? Math.max(0, ...longTasks) : null,
      bytes: blob?.size ?? null,
    };
  } finally {
    cancelAnimationFrame(frame);
    observer?.disconnect();
  }
}
```

After finding the plugin as in the React example, call `measureCsv(() => exporter.exportBlob({ bom: true }))`. For a synchronous reference encoder, call it inside the same harness and wrap its returned text in a Blob. Ensure the baseline includes equivalent data collection and produces equivalent CSV bytes before comparing results.

Use deterministic fixtures at 10,000, 100,000 and 500,000 rows, with 8 and 32 exported columns. Include quoted text, delimiters, newline characters, Unicode and missing values. Run one cold trial and at least five warm trials per configuration; report median and range, along with browser, version, machine, CPU throttling, row count and file bytes. Run again with the worker asset blocked to measure the fallback. Parse the outputs with a CSV parser and assert row count, order, field values and BOM handling.

Validate byte parity before comparing timing. Use the same grid view and export settings when comparing the worker with its fallback.

## How this differs from synchronous export APIs

[AG Grid CSV export](https://www.ag-grid.com/react-data-grid/csv-export/) documents direct download and string-returning APIs, with controls for row and column scope. Compare export semantics as well as timing; these APIs have different option names and defaults. The documentation alone does not establish a cross-product responsiveness benchmark.

For your own application, a worker is useful for client-owned loaded data. A server job is usually more appropriate for exporting every matching record from a remote database, particularly when the resulting file is too large to hold comfortably in memory.

See the [background CSV export guide](https://pro.rv-grid.com/guides/grid-utilities/csv-export/) for the plugin configuration. The [grid-at-scale demo](/demo/grid-at-scale) demonstrates virtualization independently of export; it is not a CSV benchmark. Try [RevoGrid Pro](/trial) to integrate the worker into your actual dataset and measure the effect.

For differences beyond CSV export, see [RevoGrid vs AG Grid](/compare/ag-grid-alternative).
