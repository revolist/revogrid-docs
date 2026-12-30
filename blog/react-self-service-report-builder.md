---
title: How to Build a Self-Service Report Builder in React
description: Build a self-service report builder in React with RevoGrid Core. Try three live examples, save reports as JSON and rerun them on fresh records.
cardTitle: Build a self-service report builder in React
excerpt: Group support tickets, rerun a saved report when a new ticket arrives, and try recovering a report with a retired filter.
date: 2026-12-27
dateModified: 2026-12-30
author: RevoGrid Team
category: Data Grid
image: /blog/react-self-service-report-builder.png
imageAlt: "High-priority late replies rise from two to three after a new Returns ticket arrives"
demoUrl: "#ticket-report"
tags:
  - React
  - Self-service reporting
  - Embedded analytics
  - TypeScript
---

<script setup>
import ReportBuilderDemo from './react-self-service-report-builder/ReportBuilderDemo.vue'
import modelSource from './react-self-service-report-builder/report.ts?raw'
import componentSource from './react-self-service-report-builder/ReportBuilder.tsx?raw'
import cssSource from './react-self-service-report-builder/builder.css?raw'
const sourceUrl = source => 'data:text/plain;charset=utf-8,' + encodeURIComponent(source)
</script>

# How to build a self-service report builder in React

Yesterday, Billing and Returns each replied late to one high-priority support ticket. Today, a new Returns ticket came in through Chat and missed the first-reply target. A saved report should answer yesterday’s question using today’s tickets. Save the grouping, metric and filter as JSON, then rerun that definition against the current records.

The example uses [Revo UI](https://ui.rv-grid.com/) for the controls and [RevoGrid Core](/guide/react/) for the read-only results grid. React owns the report definition and calculates the counts. The grid works with the MIT-licensed Core package.

## Try the report builder {#ticket-report}

Start with **Late replies by team** and turn on **Include new ticket T6**. Watch Returns go from one late reply to two.

<ClientOnly>
  <ReportBuilderDemo />
</ClientOnly>

- **Late replies by team.** Select **Save to JSON**, then change **Group by** to **Channel** and **Count** to **All tickets**. Include T6 and select **Run JSON**. The saved team report reopens on six tickets with one late reply for Billing and two for Returns.
- **Volume by channel.** Load the example, then change **Priority** from **High** to **All**. Chat goes from one ticket to two. Email goes from two to three.
- **Retired priority.** Load the example and select **Run JSON**. The invalid draft leaves the three late replies visible. Replace `"vip"` with `"all"` and run it again to see five.

Expand **Inspect all 6 source tickets** in the retired-priority example to see where the extra two came from. T4 and T5 are both normal-priority late replies.

### Reopen a report from disk

1. Set **Priority** to **Normal** and choose **Download active report**. The file captures the active settings even if the draft contains an error.
2. Reload the page. Choose **Open JSON file** and select `first-reply-report.json`. The draft shows `"normal"` while the active **Priority** still shows **High**.
3. Choose **Run JSON**. The total is still two, but the normal-priority results come from T4 and T5. Expand the source tickets to check the difference.

**Save to JSON** copies the current controls into the draft. **Download active report** writes a file with the definition only. The sample tickets and the T6 checkbox stay in the application. The demo reads files locally and accepts up to 16 KiB.

## Define the report in JSON

The opening question has four fields.

```json
{ "version": 1, "group": "team", "metric": "late", "priority": "high" }
```

| Field | Accepted values | What it controls |
| --- | --- | --- |
| `version` | Number `1` | Which definition format the application reads |
| `group` | `team`, `channel` | Which ticket field supplies the result labels |
| `metric` | `tickets`, `late` | Whether to count all matching tickets or only late replies |
| `priority` | `high`, `normal`, `all` | Which tickets enter the calculation |

The ID `team` can stay the same if the UI label becomes “Support team.” Give resolution time its own metric ID so a saved first-reply report keeps its meaning. Keep presentation settings such as column widths out of the definition so the same question can feed a grid, a chart or a weekly email.

### Validate the draft before applying it

The **active definition** drives the dropdowns and results. The **draft** holds anything the reader pastes or opens from disk, including invalid JSON. Changing a dropdown updates the active definition immediately. **Run JSON** validates the draft before applying it.

```tsx
// Excerpt from ReportBuilder.tsx
function run() {
  try {
    setActive(readDefinition(draft));
    setError('');
    setMessage('Ran the definition on current tickets.');
  } catch (reason) {
    setMessage('');
    setError((reason as Error).message + ' The current report is unchanged.');
  }
}
```

`readDefinition` checks the version, field values and number of keys at runtime. Rejecting extra keys matters. If an older reader ignored a new `team` restriction, it could show everyone’s totals. When an ID has been retired, ask the reader to choose a replacement unless you can migrate it without changing the report’s meaning.

### Filter the tickets, then count

Priority is a filter on individual tickets. A condition like “teams with at least two late replies” would apply after grouping. In `summarize`, each ticket that passes the priority filter creates or updates a group. A matching ticket with an on-time reply contributes zero to the late-reply count. This keeps a team with zero visible while omitting teams that have no matching tickets.

| Team | High-priority tickets with T6 enabled | Late replies | Count |
| --- | --- | --- | ---: |
| Billing | T1, T2 | T1 | 1 |
| Returns | T3, T6 | T3, T6 | 2 |

React passes these rows to the grid’s `source` prop and derives the column headings from the active definition. When the ticket array changes, the same definition produces a fresh result.

## Add the builder to a React application {#react-source}

These commands create a React 19 TypeScript app. Use Node.js 24 and npm. In an existing React app, run the install command at the project root.

```sh
npm create --yes vite@9.4.2 ticket-reports -- --template react-ts --no-interactive --no-install
cd ticket-reports
npm install @revolist/react-datagrid@4.35.0 @revolist/revogrid@4.35.0 @revolist/ui@4.13.4 pdfjs-dist@6.4.299
```

This version of Revo UI uses `pdfjs-dist` as a peer dependency. The report builder uses no PDF viewer.

Create `src/reports/`. Download these three files into it or copy them from **Full source**. The live demo imports these same files.

- <a :href="sourceUrl(modelSource)" download="report.ts">report.ts</a> defines the tickets, validates saved reports and computes the rows.
- <a :href="sourceUrl(componentSource)" download="ReportBuilder.tsx">ReportBuilder.tsx</a> renders the controls, file actions and grid.
- <a :href="sourceUrl(cssSource)" download="builder.css">builder.css</a> styles the report and stacks the controls on narrow screens.

<details class="report-source-code">
<summary>Full source</summary>

::: code-group

<<< @/blog/react-self-service-report-builder/report.ts[report.ts]

<<< @/blog/react-self-service-report-builder/ReportBuilder.tsx[ReportBuilder.tsx]

<<< @/blog/react-self-service-report-builder/builder.css[builder.css]

:::

</details>

Replace `src/App.tsx` with the following code and run `npm run dev`. In a fresh Vite project, remove the starter’s `import './index.css'` from `src/main.tsx` to avoid its default page layout and colors.

```tsx
import { ReportBuilder } from './reports/ReportBuilder';

export default function App() {
  return <ReportBuilder />;
}
```

<figure class="builder-example">
  <img src="/blog/react-report-builder/support.webp" width="734" height="549" loading="lazy" decoding="async" alt="React app with Team, Late replies and High selected. The grid lists Billing with one late reply and Returns with two next to the saved definition." />
  <figcaption>Check your local app against this result after you include T6 and run the initial JSON.</figcaption>
</figure>

The example expects one record per ticket. Each record already carries a `late` flag for its first reply. If your source contains a row per message, first produce one record per ticket using your service calendar and response targets. Otherwise three follow-up messages could count as three late replies.

### Use your own tickets

Pass the complete set of tickets the reader may inspect as `records`. This hides the sample T6 checkbox. An empty array keeps the report empty. Omit the prop only when you want the demo records.

Try this replacement for `src/App.tsx`. The two high-priority tickets belong to different teams. The first reply at exactly 30 minutes meets this example’s target, so Returns appears with zero late replies.

```tsx
import { ReportBuilder } from './reports/ReportBuilder';
import type { Ticket } from './reports/report';

const closed = [
  { id: 'A', team: 'Billing', channel: 'Chat', urgent: true, minutes: 45 },
  { id: 'B', team: 'Returns', channel: 'Email', urgent: true, minutes: 30 },
  { id: 'C', team: 'Billing', channel: 'Chat', urgent: false, minutes: 90 },
];

const records: Ticket[] = closed.map(row => ({
  id: row.id,
  team: row.team,
  channel: row.channel,
  priority: row.urgent ? 'high' : 'normal',
  late: row.minutes > (row.urgent ? 30 : 60),
}));

export default function TicketReport() {
  return <ReportBuilder records={records} />;
}
```

Choose **All** priorities to include C and bring Billing to two. The **Load an example** buttons and the T6 checkbox appear only with the sample records. For live data, validate unique IDs, priorities and reply times at the API boundary. Decide how to treat unanswered tickets before deriving `late`. Render a loading or error message until the request succeeds, then supply a fresh array on each update so React recalculates the active report.

## Test the calculations and saved reports {#test-report}

Save this as `check.mjs` next to `package.json` and run `node check.mjs` with Node.js 24. It imports the same TypeScript module as the component. T2 matched the filter and received an on-time reply, so Billing should appear with zero. T4 never passed the filter, so it should produce no row.

```js
import assert from 'node:assert/strict';
import { initial, incoming, readDefinition, summarize, tickets } from './src/reports/report.ts';

const saved = readDefinition(JSON.stringify(initial));
assert.deepEqual(summarize([...tickets, incoming], saved), [
  { label: 'Billing', count: 1 },
  { label: 'Returns', count: 2 },
]);
assert.deepEqual(summarize([tickets[1]], saved), [{ label: 'Billing', count: 0 }]);
assert.deepEqual(summarize([tickets[3]], saved), []);

for (const change of [{ priority: 'vip' }, { team: 'Returns' }, { version: 2 }]) {
  assert.throws(() => readDefinition(JSON.stringify({ ...saved, ...change })));
}
assert.throws(() => readDefinition('{'));
console.log('Report checks passed');
```

## When should the report run on a server?

The browser can answer this question when it has every ticket the reader can access. If the grid has only loaded the latest 100 tickets, a local count answers a different question. Send the definition to a service that can aggregate the entire authorized dataset.

For a shared report, store the definition under a report ID and check the reader's access each time they open it. Resolve allowed fields and metrics on the server, apply the reader's data scope and return the grouped rows. Test the same report with two accounts that can see different teams. A report saved by a manager must respect the second reader's narrower access.

For a larger catalog of measures and dimensions, your React application can populate its controls with Cube’s `useCubeMeta` hook and check queries with `useDryRun`. Both are described in the [Cube React SDK reference](https://docs.cube.dev/reference/javascript-sdk/reference/cubejs-client-react). If users want to drag multiple fields onto rows and columns, try the [React Pivot tutorial](/blog/react-pivot-table-large-datasets) and its commercial Pivot plugin.

<style scoped>
.builder-example { margin: 20px 0; }
.builder-example img { width: 100%; height: auto; border: 1px solid var(--vp-c-divider); border-radius: 8px; }
.builder-example figcaption { margin-top: 8px; color: var(--vp-c-text-2); font-size: .875rem; line-height: 1.5; }
.report-source-code { margin: 20px 0; }
.report-source-code summary { cursor: pointer; font-weight: 600; }
</style>
