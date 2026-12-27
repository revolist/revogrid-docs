---
title: How to Build a Self-Service Report Builder in React
description: Build a React report builder with RevoGrid Core. Save a support report as JSON, rerun it on new tickets and recover when a saved filter no longer exists.
cardTitle: Build a self-service report builder in React
excerpt: A support lead reruns yesterday’s report after a new ticket arrives. Try a retired filter and see why silently clearing it changes the answer.
date: 2026-12-27
author: RevoGrid Team
category: Data Grid
image: /blog/editable-data-grid-dashboard.webp
imageAlt: Data grid and dashboard for exploring business records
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

1. Click **Save to JSON**. Billing and Returns each have one late reply to a high-priority ticket.
2. Switch **Group by** to **Channel** and **Count** to **All tickets**. Include ticket T6. You now have four high-priority tickets split between Chat and Email.
3. Click **Run JSON**. The report returns to teams and late replies. Billing still has one. Returns now has two because T6 arrived through Chat and was late.

<ClientOnly>
  <ReportBuilderDemo />
</ClientOnly>

Choose **Load old example**, then **Run JSON**. The saved priority `vip` has disappeared from the product. The demo leaves the current result on screen and tells you which field needs attention. Replace `"vip"` with `"all"` and run it again. The two normal-priority tickets, T4 and T5, bring the count to five. That is what clearing an unknown filter silently would have done.

**Save to JSON** overwrites the text box in memory. Copy its contents to keep a report across reloads. The demo sends no tickets or report definitions to a server.

## Add the builder to a React application

In an existing React 19 and TypeScript application, install the grid and wrapper used here.

```sh
npm install @revolist/react-datagrid@4.35.0 @revolist/revogrid@4.35.0
```

Copy [ReportBuilder.tsx, report.ts and builder.css](https://github.com/revolist/revogrid-docs/tree/main/blog/react-self-service-report-builder) into `src/reports/`. The Vue file mounts the React example in this documentation site. A React application can import the component directly in `src/App.tsx`.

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

Here is the calculation from `report.ts`. Each group gets a count even if every matching ticket was on time.

```ts
export function summarize(source: Ticket[], definition: Definition) {
  const groups = new Map<string, number>();
  for (const ticket of source) {
    if (definition.priority !== 'all' && ticket.priority !== definition.priority)
      continue;
    const label = ticket[definition.group];
    const value = definition.metric === 'tickets' || ticket.late ? 1 : 0;
    groups.set(label, (groups.get(label) ?? 0) + value);
  }
  return Array.from(groups, ([label, count]) => ({ label, count }));
}
```

Try this with T2 alone. Billing should appear with zero late replies. With T4 alone the high-priority filter should leave the grid empty. Those outcomes tell a manager different things about the team’s workload.

## Keep the draft separate from the active report

In `ReportBuilder.tsx`, changing a dropdown updates the active report immediately. Editing JSON changes only the draft. The following excerpt shows the point where a valid draft replaces the active report.

```tsx
const [active, setActive] = useState(initial);
const [draft, setDraft] = useState(encode(initial));
const rows = useMemo(() => summarize(source, active), [active, source]);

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

For a larger catalog of measures and dimensions, [Cube's React QueryBuilder](https://docs.cube.dev/reference/javascript-sdk/reference/cubejs-client-react) offers metadata-driven query controls and validation through its React SDK. If users want to drag multiple fields onto rows and columns, try the [React Pivot tutorial](/blog/react-pivot-table-large-datasets) and its commercial Pivot plugin. For this two-field ticket report, you can verify the entire calculation by expanding **Inspect all source tickets** and counting T1, T3 and T6.
