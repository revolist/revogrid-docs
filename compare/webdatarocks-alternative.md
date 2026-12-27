---
title: "WebDataRocks Alternative: Does Your Pivot Need More Than 1 MB?"
description: "Compare free WebDataRocks with paid RevoGrid Pivot. Measure JSON size in a live ticket report and see when grouping data costs you drill-down detail."
outline: deep
aside: true
editLink: false
lastUpdated: true
tags:
  - comparison
  - webdatarocks
  - pivot
head:
  - - meta
    - property: og:type
      content: website
  - - meta
    - property: og:image
      content: https://rv-grid.com/blog/webdatarocks-alternative.png
  - - meta
    - property: og:image:alt
      content: Support tickets grouped for a Pivot report.
  - - meta
    - name: twitter:card
      content: summary_large_image
  - - meta
    - name: twitter:image
      content: https://rv-grid.com/blog/webdatarocks-alternative.png
  - - meta
    - name: twitter:image:alt
      content: Support tickets grouped for a Pivot report.
---

<script setup>
import CompareCta from './CompareCta.vue'
import TicketPayload from './TicketPayload.vue'
</script>

# WebDataRocks alternative: what happens when your report exceeds 1 MB?

A support manager needs total minutes by queue. When Billing looks high, she wants to open the tickets behind that number. Those two tasks can lead to different choices of JavaScript pivot table.

**Keep WebDataRocks** if the CSV or JSON your users need fits its [documented 1 MB limit](https://www.webdatarocks.com/question/data-limitation/) and the license works for your application. Before dropping ticket IDs, try CSV. WebDataRocks rejected our 25,000-ticket JSON file but loaded the same records as CSV. Every ID survived.

**Consider [RevoGrid Pivot](/pivot/)** if users need to explore more detail than fits in that report, particularly if your application already uses RevoGrid or you want the database to calculate totals. Budget for a paid license and, for remote reports, a backend that answers queries and retrieves the underlying records.

We make RevoGrid. We ran the demo with RevoGrid Pivot 4.13.4 and tested local HTTP file imports in WebDataRocks 1.4.24. The reports that loaded agreed on every queue total. [Reproduce the comparison](#same-report) with your own installation.

## How many rows fit in WebDataRocks?

WebDataRocks [cannot use its built-in filters to shrink an oversized input file](https://www.webdatarocks.com/question/data-limitation/). Trim it first, in the export job or API. How many tickets fit depends on the fields you keep. In this example, a single note field adds 94 bytes to each ticket, or 940,000 bytes across 10,000 tickets.

1. Select **Run report**. Under **Inspect queue**, Billing has 3,333 tickets and 33,330 minutes. Ticket T100011 took 15 minutes.
2. Change **Send to Pivot** to **Tickets without notes**. The ID survives and the note disappears. Choose another queue to compare its minutes with the pivot.
3. Increase **Ticket count** to **25,000**. Choose **Download input JSON** and **Download CSV**. Both files keep the same three columns. Then choose **Queue totals only** and see which controls disappear.

<TicketPayload />

The vertical mark represents 1,000,000 bytes. The demo measures compact, uncompressed UTF-8 JSON. This gives you a planning estimate. Check the actual file or response with your WebDataRocks version before committing to a design.

| Data sent for 25,000 tickets | File bytes | Can the manager identify individual tickets? |
| --- | ---: | --- |
| JSON with notes | 3,621,969 | Yes, with the note beside each ID. |
| JSON without notes | 1,271,969 | Yes, with a separate lookup for notes. |
| CSV without notes | 471,990 | Yes, the same IDs and durations as the trimmed JSON. |
| JSON queue totals only | 107 | No. The three rows contain only queue names and minutes. |

### Can changing the file format avoid a migration?

Yes, for these tickets. When we served the two 25,000-row files locally, WebDataRocks showed “File is too large!” for the trimmed JSON. With CSV it displayed **249,988 minutes**, including **83,329** for Billing. The local RevoGrid Pivot calculation above uses the original JavaScript records for both downloads.

[WebDataRocks suggests trying CSV](https://www.webdatarocks.com/question/what-if-my-data-is-largernthan-1mb/) because it writes the field names once. Our CSV has a header, CRLF line endings and no byte order mark. The sample values need no quoting. Use a CSV writer for real text fields and check that IDs with leading zeros stay intact.

The three-row summary also gives **249,988 minutes**. The smallest version answers the manager’s first question. To answer the second, your application needs another way to look up tickets.

## Run the same report in WebDataRocks {#same-report}

Return to **10,000** tickets. Choose **Tickets without notes** and click **Download input JSON**. Repeat with **Queue totals only**. Each file contains exactly the rows measured above. The queue selector only changes the inspection panel.

In WebDataRocks, use **Connect** to load the first local JSON file. In **Fields**, put **Queue** in Rows and **Minutes** in Values. Choose **Sum**. Repeat with the second file. We tested the same inputs by serving each file locally as a JSON data source.

<figure class="queue-example">
  <img src="/blog/webdatarocks/queue-minutes.webp" alt="WebDataRocks showing Access 33,335, Billing 33,330 and Orders 33,330 minutes." width="760" height="382" loading="lazy" decoding="async" />
  <figcaption>WebDataRocks 1.4.24 with the 508,788-byte file. The 107-byte file produces the same 99,995-minute grand total.</figcaption>
</figure>

Double-click **33,330** beside Billing to [drill through to the source records](https://www.webdatarocks.com/doc/js/pivot-table-drill-through/). With the detailed file we saw individual durations such as 6, 9 and 12 minutes. Use the field list inside **Details** to include **Ticket**. The summary opens just one Billing row for 33,330 minutes.

Close **Details**, open **Fields** and look for **Ticket**. Only the larger file lets you add that field under **Queue** and find T100011. Expanding a hierarchy (drill-down) and opening the records behind a value (drill-through) both depend on what the source supplies. Neither can recover IDs from the three totals.

<figure class="queue-example">
  <img src="/blog/webdatarocks/ticket-fields.webp" alt="WebDataRocks Fields panel listing Minutes, Queue and Ticket, with Queue on rows and Sum of Minutes in Values." width="950" height="700" loading="lazy" decoding="async" />
  <figcaption>We checked both field lists. With notes removed, Ticket is still available under All Fields. Loading the summary leaves only Minutes and Queue.</figcaption>
</figure>

The live example uses RevoGrid’s headless engine for the totals and JavaScript to inspect the input rows. The [interactive Pivot component](/pivot/javascript-pivot-table) adds a field panel for people who want to change the grouping themselves.

<figure class="queue-example">
  <img src="/img/react-pivot-table-large-datasets.webp" alt="RevoGrid Pivot with sales by year and configurable row and column fields." width="1440" height="900" loading="lazy" decoding="async" />
  <figcaption>The <a href="/blog/react-pivot-table-large-datasets">RevoGrid Pivot example</a> uses sales data. For the ticket report, start with Queue on rows and the sum of Minutes as the measure.</figcaption>
</figure>

## Measure your own report before switching

Run this against a representative array in your application, including the busiest month and the largest customer. Replace the three field names with the ones your report needs.

```js
function measureTickets(tickets) {
  const size = rows => new TextEncoder().encode(JSON.stringify(rows)).length;
  const detail = tickets.map(({ Ticket, Queue, Minutes }) => ({
    Ticket, Queue, Minutes,
  }));
  return { fullBytes: size(tickets), detailBytes: size(detail) };
}

console.log(measureTickets([
  { Ticket: 'T100011', Queue: 'Billing', Minutes: 15, Note: 'Follow up' }
]));
```

For CSV, check the exported file’s byte size directly. For JSON, measure the data before HTTP compression. A repeated note like the one in our [sample generator](https://github.com/revolist/revogrid-docs/blob/main/compare/ticket-payload.mjs) compresses well, so a small network transfer can conceal a much larger report.

If the smaller report works, select only those fields in your API or export job. Dropping notes after the browser receives them still transfers the notes to the user. Check saved filters, exports and drill-through views for references to omitted fields.

## WebDataRocks vs. RevoGrid Pivot

| Task | WebDataRocks | RevoGrid Pivot |
| --- | --- | --- |
| Embed a small report | The free [pivot grid](https://www.webdatarocks.com/) includes an interactive reporting UI for CSV and JSON. | The paid [JavaScript Pivot component](/pivot/javascript-pivot-table) includes a field configurator. The demo above uses the headless engine with custom controls. |
| Explore a growing dataset | Generate a focused report within the documented limit. A summary can work if the grouping is fixed. | Test local Pivot with realistic data on your slowest supported device. For larger workloads, implement [server-side aggregation and paging](/blog/server-side-javascript-pivot-sql). |
| Investigate one queue | Include ticket IDs in the source or provide a separate lookup when you send only totals. | Keep detailed rows locally or have your app fetch matching tickets using the active filters and queue. |
| Produce a nightly summary | Your export job can prepare a small CSV or JSON report for the browser. | Run [headless Pivot in Node.js](/blog/headless-pivot-nodejs) to calculate a report outside the UI. |

A fixed summary also limits the calculations users can make. If you send only total minutes by queue, nobody can calculate the average per ticket from those numbers alone. Include ticket counts too, then divide total minutes by total tickets. To regroup by agent, you also need the agent field or a new query.

## Is RevoGrid Pivot a free WebDataRocks alternative?

No. RevoGrid Core is MIT-licensed. Pivot requires [Pro Advanced or Enterprise](/pricing) in production. The [30-day trial](/trial) lets you evaluate it first.

WebDataRocks is [free for commercial and noncommercial projects](https://www.webdatarocks.com/webdatarocks-vs-10-alternatives-choosing-a-javascript-pivot-table-component/) under its own [end user license agreement](https://www.webdatarocks.com/license-agreement/). Review its distribution conditions, end-user acceptance requirements and branding provisions before embedding it in a customer-facing product.

If you need an MIT-licensed pivot table, see [PivotTable.js in our JavaScript pivot table comparison](/blog/best-js-pivot-in-2026). If keeping a familiar reporting interface matters most, WebDataRocks also [recommends Flexmonster](https://www.webdatarocks.com/question/data-size-morethan-1mb/) as a paid upgrade.

## A practical test before you migrate

Take the busiest month and ask the support manager to filter to Billing, open the longest ticket and export the matching list. Compare the ticket IDs and the sum of minutes with the source system.

If the smaller WebDataRocks report passes, keep it. If users only need the totals, try a three-row summary. If they need arbitrary filters over the full history, prototype one [SQL-backed Pivot report](/blog/server-side-javascript-pivot-sql) and a ticket lookup. Apply the same permissions and filters to both queries. Check that the manager can return to the same cell by keyboard after closing a ticket.

<CompareCta primary-label="Try RevoGrid Pivot" secondary-href="/pivot/" secondary-label="Explore Pivot examples" />

<style scoped>
.queue-example { margin: 20px 0; }
.queue-example img { width: 100%; height: auto; border: 1px solid var(--vp-c-divider); border-radius: 8px; }
.queue-example figcaption { margin-top: 8px; color: var(--vp-c-text-2); font-size: .875rem; line-height: 1.5; }
</style>
