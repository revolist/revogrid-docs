---
title: "Add an AI Assistant to RevoGrid: Reports and Approved Edits"
description: "Add natural-language filtering, Pivot report changes and approved grid edits with RevoGrid AI Assistant. Run a pinned starter with a server-owned action policy."
excerpt: "Translate a request into a supported operation, preview data and report changes, and let the user Apply or Cancel."
cardTitle: "AI reports and approved grid edits"
image: /blog/revogrid-pro-4/ai-assistant-v2.png
imageAlt: "RevoGrid AI Assistant interface alongside a data grid."
socialImage: /blog/revogrid-pro-4/ai-assistant-v2.png
date: 2026-12-06
author: RevoGrid Team
category: Data Grid
publicationOrder: 3
tags:
  - AI Assistant
  - Data Grid
  - Pivot
  - Natural Language
  - TypeScript
outline: deep
mermaidTheme: neutral
head:
  - - link
    - rel: canonical
      href: https://rv-grid.com/blog/revogrid-ai-assistant-approved-edits
  - - meta
    - property: og:type
      content: article
---

# Add an AI Assistant to RevoGrid: Natural-Language Reports and Approved Edits

**RevoGrid Pro's AI Assistant connects natural-language requests to filtering, native Pivot report configuration, and approved data edits.** Your interpreter proposes a supported operation; the installed grid or product executes it. Data and report changes open a preview with Apply and Cancel. Your application supplies the interpretation endpoint, chooses the permitted operations, and owns authentication and persistence.

This tutorial builds three workflows: filter orders to Europe, summarize revenue by region, and change one order's amount after approval. The [AI Assistant overview](https://pro.rv-grid.com/guides/ai-view-assistant/) explains the product integration. Here, we connect it to a small runnable service and make the expected results explicit.

![RevoGrid AI Assistant interface alongside a data grid.](/blog/revogrid-pro-4/ai-assistant-v2.png)

## Run the complete example

The [starter source](https://github.com/revolist/revogrid-docs/tree/main/examples/ai-assistant-workflows) includes both browser integrations, an HTTP interpretation service, a narrow action policy, tests, and an optional model adapter.

```sh
git clone https://github.com/revolist/revogrid-docs.git
cd revogrid-docs/examples/ai-assistant-workflows
npm ci
npm run dev
```

Open `http://127.0.0.1:5178`. Use Node 24.13 or newer. The starter pins Core **4.32.5**, Pro and Pivot trial **4.5.2**, TypeScript **5.9.3**, and Vite **8.3.5**. Its `.npmrc` selects the public trial registry and its lockfile fixes the dependency graph. Use [licensed packages](https://pro.rv-grid.com/guides/installation/) for production; trial obfuscation also makes trial bundles unsuitable as production-size benchmarks.

The default **scripted mode recognizes only the displayed suggestions**. It checks the complete HTTP → validation → native UI path without model credentials. It does not interpret arbitrary natural language. The optional live mode is described below.

| Request | What to do | Expected result |
| --- | --- | --- |
| Only Europe | Submit in Orders | Orders 101 and 103 remain visible. Source values are unchanged. |
| Set order 101 amount to 1500 | Cancel the preview | Order 101 stays at 1200. |
| Set order 101 amount to 1500 | Submit again, then Apply | Order 101 becomes 1500; order 103 remains 2400. |
| Show total amount by region | Cancel, then repeat and Apply in Report | Cancel preserves Year columns. Apply removes that axis: Europe 300, Asia 700, grand total 1000. |

Orders and Report deliberately use independent fixtures. This example does not synchronize an editable order store with an analytical report. For that separate workflow, see [an editable grid dashboard](/blog/editable-data-grid-dashboard).

## Decide which changes need approval

The assistant distinguishes view commands from prepared actions. A default filter/sort command updates view criteria directly. A data edit or `pivot.configure` action prepares a preview first. Do not promise that every request opens an approval dialog.

```mermaid
flowchart TD
    Prompt["User request"] --> Interpret["Application interpreter"]
    Interpret --> Validate["Validate supported result"]
    Validate --> Kind{"Operation"}
    Kind -->|"Filter or sort"| View["Update view criteria"]
    Kind -->|"Data or report change"| Preview["Show proposed change"]
    Preview --> Decision{"User decision"}
    Decision -->|"Cancel"| Keep["Keep current state"]
    Decision -->|"Apply"| Recheck["Recheck permissions and current state"]
    Recheck --> Owner["Call the existing grid or Pivot API"]
```

The interpreter never receives a callback capable of writing to the grid. It returns JSON. The browser validates that JSON against its configured fields and action registry before calling the existing owner. See the [request and response contract](https://pro.rv-grid.com/guides/ai-assistant/quick-start/).

## Connect the Orders assistant

The starter creates a normal grid with `AdvanceFilterPlugin`, `HistoryPlugin`, and `AiAssistantPlugin`. The first supplies filtering, History owns accepted local data changes, and the assistant supplies the interaction.

```ts
import {
  AdvanceFilterPlugin,
  AiAssistantPlugin,
  HistoryPlugin,
} from '@revolist/revogrid-pro';

grid.plugins = [AdvanceFilterPlugin, HistoryPlugin, AiAssistantPlugin];
grid.filter = true;
grid.columns = [
  { prop: 'id', name: 'Order', readonly: true, filter: 'number' },
  { prop: 'region', name: 'Region', readonly: true, filter: 'string' },
  { prop: 'amount', name: 'Amount', filter: 'number' },
];

grid.aiAssistant = {
  interpret: interpreter('grid'),
  mountTo: document.getElementById('orders-assistant')!,
  fields: [
    { field: 'region', label: 'Region', valueType: 'string', operators: ['equal'] },
    { field: 'amount', label: 'Amount', valueType: 'number', operators: ['equal'] },
  ],
  dataActions: {
    rowKey: 'id',
    enabled: ['cells.update'],
    maxRows: 1,
    canMutate: ({ before, after }) => before?.id === 101 &&
      after?.id === 101 && typeof after.amount === 'number' &&
      Number.isFinite(after.amount) && after.amount >= 0 && after.amount <= 10000,
  },
  ui: {
    mode: 'chat',
    suggestions: ['Only Europe', 'Set order 101 amount to 1500'],
  },
};
```

`interpreter` is our application function in the starter, not a RevoGrid export. It posts the prompt to `/api/interpret/grid`, forwards the abort signal, rejects failed HTTP responses, and returns the parsed result. The full source also waits for grid initialization and disposes the assistant when the page closes.

The stable key matters: order **101** remains the target after filtering or sorting. A visible row index would identify a different record when the view changes. The model cannot add or delete rows here because those actions are not enabled. The native [data-action implementation](https://pro.rv-grid.com/guides/ai-assistant/actions/) checks writable fields and the configured mutation policy during preparation and again at Apply.

The service returns this result for the edit request:

```json
{
  "kind": "action",
  "name": "cells.update",
  "input": {
    "rows": [101],
    "values": { "amount": 1500 }
  }
}
```

Receiving the result does not save the edit. The preview shows the old and proposed values. Cancel leaves the source untouched; Apply commits through the local grid owner. If the underlying data changes while approval is pending, the proposal must be prepared again.

## Configure a Pivot report through its native adapter

A Pivot displays aggregate rows, so ordinary grid edits must not operate on that projection. The report assistant uses `createPivotAiActions` from `@revolist/pivot`, disables flat-grid field commands, and exposes only its approved dimensions.

```ts
grid.aiAssistant = {
  interpret: interpreter('pivot'),
  mountTo: document.getElementById('pivot-assistant')!,
  fields: [],
  executor: {
    read: () => ({ sort: [] }),
    async apply() {
      throw new Error('Use native Pivot actions for this report.');
    },
  },
  actions: createPivotAiActions(pivot, {
    fields: ['region', 'year', 'amount'],
    readRows: false,
  }),
  ui: {
    mode: 'chat',
    suggestions: ['Show total amount by region'],
  },
};
```

Here `pivot` is the installed `PivotPlugin` instance, retrieved after the initial report is ready. The [complete Pivot assistant guide](https://pro.rv-grid.com/guides/pivot/ai-assistant/) covers that lifecycle. The starter starts with Region rows and Year columns, then proposes:

```json
{
  "kind": "action",
  "name": "pivot.configure",
  "input": {
    "rows": ["region"],
    "columns": [],
    "values": [{ "field": "amount", "aggregator": "sum" }]
  }
}
```

An empty `columns` array removes the Year axis. Omitting it would preserve the current axis. Pivot performs the calculation after approval: the model does not add the numbers. Europe contains 100 + 200, Asia contains 300 + 400, and the grand total is 1000.

The adapter also documents a bounded `pivot.read` action, but the starter disables it: the installed trial 4.5.2 analytical read failed during browser verification while report configuration and rendering passed. This does not establish the behavior of a licensed build. Enable reads only after verifying your build and native analytical-query capability. Never treat loaded rows of a server-side report as complete database totals; use an application-owned analytical action for [server-side Pivot](/blog/server-side-javascript-pivot-sql).

## Keep the action policy on the server

The example endpoint accepts a prompt but constructs every executable response itself. Its model-facing proposal has only two fields: an operation from a fixed catalog and an optional numeric amount. `server/policy.mjs` rejects unexpected properties, unknown operations, invalid amounts, and operations belonging to the other assistant.

| Responsibility | RevoGrid | Application |
| --- | --- | --- |
| Prompt, chat and approval UI | `AiAssistantPlugin` | Decide placement and suggestions |
| Filtering and report calculation | Existing grid/Pivot engines | Choose available fields and operations |
| Local edit preview and replay checks | Native data actions and History | Supply stable IDs and `canMutate` policy |
| Interpret natural language | Calls your `interpret` function | Model integration, credentials, usage limits |
| Save business records | Custom prepared action can call your service | Authenticate, authorize, validate versions and commit |

The included server is **a localhost fixture with no user login or database**. It binds to loopback and rejects other hosts and origins. Before publishing an endpoint, connect your existing authenticated session and tenant/report policy. Browser action descriptors describe capabilities; they cannot grant a caller permission to use them.

For persistent edits, preparation should fetch the authorized current record and produce a versioned proposal. Apply must recheck permission and the expected version, commit through your service, then publish the accepted result. This local `cells.update` example does not provide that transaction. The [custom actions guide](https://pro.rv-grid.com/guides/ai-assistant/integrations/) and [batch conflict tutorial](/blog/data-grid-batch-editing-conflict-resolution) provide the next steps.

## Enable live natural-language interpretation

The runnable service includes an optional OpenAI Responses adapter in `server/provider.mjs`. Export `OPENAI_API_KEY` and `AI_MODEL` in the server environment and restart `npm run dev`; the chosen model must support structured outputs. Other providers can replace that adapter without changing the RevoGrid integration.

The adapter requests a constrained JSON proposal, then the application validates and translates it to the native result. It rejects refusals, incomplete responses, and invalid proposals. Provider credentials remain on the server. [Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs?api-mode=responses) constrains response shape; it does not establish that the requested change is correct or authorized.

Only the prompt is forwarded in this starter. It does not send source rows, previous conversations, or returned report results to the model. Prompt text itself can still contain business information. Production integrations with dynamic field catalogs should review [disclosure controls](https://pro.rv-grid.com/guides/ai-assistant/data-privacy/) and build schemas from server-approved capabilities.

The reproducible tests use scripted responses. Live interpretation needs separate evaluation with your chosen model: paraphrases, ambiguous requests, attempts to edit other IDs, invalid numbers, and unsupported operations. Do not count a working scripted suggestion as a successful language-understanding test.

## Verify failure paths as well as Apply

Run `npm test` and `npm run build` in the starter. The tests exercise the server-owned policy and provider-response parsing, while TypeScript checks the installed product APIs. In the UI, also try:

- Cancel an edit, then reopen and Apply it. Cancel must leave no committed change.
- Prepare an edit and manually change its source value before Apply. Request a fresh preview after the stale proposal is rejected.
- Ask the Report assistant to edit an order. It must not write into aggregate rows.
- Stop a pending interpretation. The browser forwards cancellation through the request.
- Stop the local server. An HTTP failure must appear as an error, without a completed data change.

For more operations, open the [live AI Assistant demos](https://pro.rv-grid.com/guides/ai-view-assistant/) and [RevoGrid Pro product page](/pro/). The useful integration boundary stays the same: the interpreter proposes, the user approves data changes, and the existing grid or product owner executes the supported operation.
