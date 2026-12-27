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
</script>

# How to build a self-service report builder in React

A support lead asks, “Which teams replied late to high-priority tickets?” Tomorrow she'll ask the same question about a different set of tickets. Save the grouping, metric and priority as a small JSON document. When she opens it, validate those choices and calculate the answer from the current records.

This React report builder lets the support lead change the question without editing code. The application defines the available choices and calculates each count. [RevoGrid Core](/guide/react/) displays the results. The example uses the MIT grid and requires no Pro plugin.

## Run yesterday’s report on new tickets {#ticket-report}

1. Click **Save to JSON** to capture the current settings. Billing and Returns each have one late reply to a high-priority ticket.
2. Switch **Group by** to **Channel** and **Count** to **All tickets**. Check **Include new ticket T6**. You now have four high-priority tickets split between Chat and Email.
3. Click **Run JSON**. The report returns to teams and late replies. Billing still has one. Returns now has two because T6 arrived through Chat and was late.

<ClientOnly>
  <ReportBuilderDemo />
</ClientOnly>

Choose **Load old example**, then **Run JSON**. The saved priority `vip` has disappeared from the product. The demo leaves the current result on screen and tells you which field needs attention. Replace `"vip"` with `"all"` and run it again. With T6 still included, the two normal-priority tickets, T4 and T5, bring the count to five late replies. That is what clearing an unknown filter silently would have done.

**Save to JSON** overwrites the text box in memory. Copy its contents to keep a report across reloads. The demo sends no tickets or report definitions to a server.

## Add the builder to a React application

Start with a React 19 TypeScript project. To create one with Vite, run the first two commands in a new directory. If you already have a project, run only the install command at its root.

```sh
npm create vite@latest ticket-reports -- --template react-ts
cd ticket-reports
npm install @revolist/react-datagrid@4.35.0 @revolist/revogrid@4.35.0
```

Create `src/reports/` and copy each tab into the matching file. These are the files the live demo uses.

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

The example expects one record per ticket. Each record already carries a `late` flag for its first reply. If your source contains a row per message, first produce one record per ticket using your service calendar and response targets. Otherwise three follow-up messages could count as three late replies.

## Decide what a saved report means

The definition for the opening question fits on one line.

```json
{ "version": 1, "group": "team", "metric": "late", "priority": "high" }
```

The short IDs let you change a label from “Team” to “Support team” without rewriting anyone's reports. A change from first reply time to resolution time changes the metric itself. Give it a new ID so an old report cannot quietly acquire a new meaning.

[AG Grid's grid state](https://www.ag-grid.com/react-data-grid/grid-state/) restores presentation choices such as column order alongside filters. A support lead may also want to open this question in a chart or a weekly email. Keep the question independent of column widths and grid layout so each view can use it.

In `report.ts`, check the version, every field value and the set of keys at runtime. A TypeScript type alone cannot validate text pasted into a form. Reject additional fields too. An older reader that ignores a new `team` restriction could return every team.

## Filter the tickets before counting

The order of operations changes the question. [Metabase's filter guide](https://www.metabase.com/docs/latest/questions/query-builder/filters) describes filtering individual records and filtering summarized results. “Only high-priority tickets” applies to records. “Only teams with two or more late replies” would apply after grouping.

In `summarize`, the priority check runs first. The remaining tickets create a group even when they contribute zero to its count. Expand **Inspect all 6 source tickets** with T6 enabled to check the totals for the original question.

| Team | High-priority tickets | Late replies | Count |
| --- | --- | --- | ---: |
| Billing | T1, T2 | T1 | 1 |
| Returns | T3, T6 | T3, T6 | 2 |

To see why zero matters, try these calls in `report.ts` with the sample records. T2 matched the filter and received an on-time reply. T4 never passed the filter.

```ts
summarize([tickets[1]], initial); // [{ label: 'Billing', count: 0 }]
summarize([tickets[3]], initial); // []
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

The component passes `rows` to the grid's `source` prop and derives the column headings from the active definition. When validation fails, React still has the last valid definition and the support lead can fix the draft without losing her place.

## When should the report run on a server?

The browser can answer this question when it has every ticket the reader can access. If the grid has only loaded the latest 100 tickets, a local count answers a different question. Send the definition to a service that can aggregate the entire authorized dataset.

For a shared report, store the definition under a report ID and check the reader's access each time they open it. Resolve allowed fields and metrics on the server, apply the reader's data scope and return the grouped rows. Test the same report with two accounts that can see different teams. A report saved by a manager must respect the second reader's narrower access.

For a larger catalog of measures and dimensions, [Cube's React QueryBuilder](https://docs.cube.dev/reference/javascript-sdk/reference/cubejs-client-react) offers metadata-driven query controls and validation through its React SDK. If users want to drag multiple fields onto rows and columns, try the [React Pivot tutorial](/blog/react-pivot-table-large-datasets) and its commercial Pivot plugin.
