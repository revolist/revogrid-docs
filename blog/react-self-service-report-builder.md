---
title: How to Build a Self-Service Report Builder in React
description: Build a React report builder with RevoGrid Core. Save a support report as JSON, rerun it on new tickets and recover when a saved filter no longer exists.
cardTitle: Build a self-service report builder in React
excerpt: A support lead reruns yesterday’s report after a new ticket arrives. Try a retired filter and see why silently clearing it changes the answer.
date: 2026-12-27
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

A support lead asks, “Which teams replied late to high-priority tickets?” Tomorrow she’ll ask the same question about a different set of tickets. Save the grouping, metric and priority as a small JSON document. When she opens it, validate those choices and calculate the answer from the current records.

In React, keep two pieces of state for the report. The **active definition** drives the controls and totals. A separate **draft** lets the reader edit or import JSON without disturbing the current result. The application defines the available choices and calculates each count. [RevoGrid Core](/guide/react/) displays the results. The example uses the MIT grid and requires no Pro plugin.

[Try the builder](#ticket-report) · [Copy or download the React source](#react-source) · [Test the calculations](#test-report)

## Run yesterday’s report on new tickets {#ticket-report}

1. Click **Save to JSON** to capture the current settings. Billing and Returns each have one late reply to a high-priority ticket.
2. Switch **Group by** to **Channel** and **Count** to **All tickets**. Check **Include new ticket T6**. You now have four high-priority tickets split between Chat and Email.
3. Click **Run JSON**. The report returns to teams and late replies. Billing still has one. Returns now has two because T6 arrived through Chat and was late.

<ClientOnly>
  <ReportBuilderDemo />
</ClientOnly>

Choose **Load old example**, then **Run JSON**. The saved priority `vip` has disappeared from the product. The demo leaves the current result on screen and tells you which field needs attention. Replace `"vip"` with `"all"` and run it again. With T6 still included, the two normal-priority tickets, T4 and T5, bring the count to five late replies. That is what clearing an unknown filter silently would have done.

### Reopen a report after a reload

1. Set **Priority** to **Normal** and choose **Download active report**. The file contains the dropdown settings and version, even if the draft still contains an error.
2. Reload the page. The demo starts on **High** again. Choose **Open JSON file** and select `first-reply-report.json`. Check that the draft says `"normal"` while the dropdown still says **High**.
3. Choose **Run JSON**. Expand **Inspect all 5 source tickets**. Billing and Returns still show one late reply each, but this time the tickets are T5 and T4. Matching totals alone would have missed the change of filter.

**Save to JSON** replaces the text in the draft. Only **Download active report** writes a file. The demo keeps the tickets and the T6 checkbox out of the file and sends no records to a server. It accepts files up to 16 KiB.

## Add the builder to a React application {#react-source}

These commands create a React 19 TypeScript app. We tested them with Node.js 24 and npm. In an existing React app, run just the install command at the project root.

```sh
npm create --yes vite@9.4.2 ticket-reports -- --template react-ts --no-interactive --no-install
cd ticket-reports
npm install @revolist/react-datagrid@4.35.0 @revolist/revogrid@4.35.0
```

Create `src/reports/`. Download these three files into it or copy the matching tabs below. The live demo imports the same source.

- <a :href="sourceUrl(modelSource)" download="report.ts">report.ts</a> defines the tickets, validates saved reports and computes the rows.
- <a :href="sourceUrl(componentSource)" download="ReportBuilder.tsx">ReportBuilder.tsx</a> renders the controls, file actions and grid.
- <a :href="sourceUrl(cssSource)" download="builder.css">builder.css</a> styles the report and stacks the controls on narrow screens.

::: code-group

<<< @/blog/react-self-service-report-builder/report.ts[report.ts]

<<< @/blog/react-self-service-report-builder/ReportBuilder.tsx[ReportBuilder.tsx]

<<< @/blog/react-self-service-report-builder/builder.css[builder.css]

:::

Replace `src/App.tsx` with the following code and run `npm run dev`. In a fresh Vite project, remove the starter’s `import './index.css'` from `src/main.tsx` to avoid its default page layout and colors.

```tsx
import { ReportBuilder } from './reports/ReportBuilder';

export default function App() {
  return <ReportBuilder />;
}
```

<figure class="builder-example">
  <img src="/blog/react-report-builder/support.webp" width="750" height="677" loading="lazy" decoding="async" alt="React app with Team, Late replies and High selected. The grid shows Billing 1 and Returns 2 above the JSON draft." />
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

Choose **All** priorities to include C and bring Billing to two. For live data, validate unique IDs, priorities and reply times at the API boundary. Decide how to treat unanswered tickets before deriving `late`. Render a loading or error message until the request succeeds, then supply a fresh array on each update so React recalculates the active report.

## Decide what a saved report means

The definition for the opening question fits on one line.

```json
{ "version": 1, "group": "team", "metric": "late", "priority": "high" }
```

| Field | Accepted values | What it controls |
| --- | --- | --- |
| `version` | Number `1` | Which format the reader understands |
| `group` | `team`, `channel` | One result row per distinct value |
| `metric` | `tickets`, `late` | Count every matching ticket or only late first replies |
| `priority` | `high`, `normal`, `all` | Which tickets enter the calculation |

The short IDs let you change a label from “Team” to “Support team” without rewriting anyone's reports. A change from first reply time to resolution time changes the metric itself. Give it a new ID so an old report cannot quietly acquire a new meaning.

[AG Grid's grid state](https://www.ag-grid.com/react-data-grid/grid-state/) restores presentation choices such as column order alongside filters. A support lead may also want to open this question in a chart or a weekly email. Keep the question independent of column widths and grid layout so each view can use it.

In `report.ts`, check the version, every field value and the set of keys at runtime. A TypeScript type alone cannot validate text pasted into a form. Reject additional fields too. An older reader that ignores a new `team` restriction could return every team.

## Filter the tickets before counting

The order of operations changes the question. [Metabase's filter guide](https://www.metabase.com/docs/latest/questions/query-builder/filters) describes filtering individual records and filtering summarized results. “Only high-priority tickets” applies to records. “Only teams with two or more late replies” would apply after grouping.

<figure class="builder-example">
  <img src="/blog/react-report-builder/metabase-filter.webp" width="800" height="407" loading="lazy" decoding="async" alt="Metabase custom filter combining Created At and Subtotal conditions with OR." />
  <figcaption><a href="https://www.metabase.com/docs/latest/questions/query-builder/filters">Metabase’s filter editor</a> lets readers combine conditions. Our ticket builder offers one priority selector, so a saved report only needs a single priority value.</figcaption>
</figure>

In `summarize`, the priority check runs first. The remaining tickets create a group even when they contribute zero to its count. Expand **Inspect all 6 source tickets** with T6 enabled to check the totals for the original question.

| Team | High-priority tickets | Late replies | Count |
| --- | --- | --- | ---: |
| Billing | T1, T2 | T1 | 1 |
| Returns | T3, T6 | T3, T6 | 2 |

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

## Keep the draft separate from the active report

In `ReportBuilder.tsx`, changing a dropdown updates the active report immediately. Editing JSON changes only the draft. Only **Run JSON** can apply a draft. It calls `readDefinition` before updating React state.

```tsx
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

If a file is unreadable or too large, the previous draft stays in place. If the file opens but the JSON fails validation, the reader can correct the draft or use **Save to JSON** to restore the current settings. When a version changes, migrate only definitions whose meaning you can preserve. Ask the reader to choose a replacement for a retired priority.

The component passes `rows` to the grid's `source` prop and derives the column headings from the active definition. When validation fails, React still has the last valid definition and the support lead can fix the draft without losing her place.

## When should the report run on a server?

The browser can answer this question when it has every ticket the reader can access. If the grid has only loaded the latest 100 tickets, a local count answers a different question. Send the definition to a service that can aggregate the entire authorized dataset.

For a shared report, store the definition under a report ID and check the reader's access each time they open it. Resolve allowed fields and metrics on the server, apply the reader's data scope and return the grouped rows. Test the same report with two accounts that can see different teams. A report saved by a manager must respect the second reader's narrower access.

For a larger catalog of measures and dimensions, [Cube's React QueryBuilder](https://docs.cube.dev/reference/javascript-sdk/reference/cubejs-client-react) supplies field metadata, query update functions and dry-run validation. Your React application renders the controls. If users want to drag multiple fields onto rows and columns, try the [React Pivot tutorial](/blog/react-pivot-table-large-datasets) and its commercial Pivot plugin.

<figure class="builder-example">
  <img src="/img/react-pivot-table-large-datasets.webp" width="1440" height="900" loading="lazy" decoding="async" alt="RevoGrid Pivot showing sales by year with controls for row and column fields." />
  <figcaption>In the <a href="/blog/react-pivot-table-large-datasets">React Pivot example</a>, users can put years across columns. A support lead who needs teams down the side and channels across the top would use this layout.</figcaption>
</figure>

<style scoped>
.builder-example { margin: 20px 0; }
.builder-example img { width: 100%; height: auto; border: 1px solid var(--vp-c-divider); border-radius: 8px; }
.builder-example figcaption { margin-top: 8px; color: var(--vp-c-text-2); font-size: .875rem; line-height: 1.5; }
</style>
