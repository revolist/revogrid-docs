---
title: "JavaScript Data Grid AI Assistant: Preview and Approve Edits"
description: "Build a JavaScript data grid with AI filtering, edit approval and Pivot reports. Try RevoGrid's live demo, then connect a model through your backend."
excerpt: "Let people filter orders, review proposed edits and rearrange a Pivot report with RevoGrid AI Assistant."
cardTitle: "Add an AI assistant to a data grid"
image: /blog/product-screenshots/revogrid-ai-assistant-approved-edits.jpg
imageAlt: "RevoGrid AI Assistant showing order 101 at 1,200 and asking whether to apply a proposed amount of 1,500."
socialImage: /blog/product-screenshots/revogrid-ai-assistant-approved-edits.jpg
date: 2026-12-04
dateModified: 2026-12-08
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
head:
  - - link
    - rel: canonical
      href: https://rv-grid.com/blog/revogrid-ai-assistant-approved-edits
  - - meta
    - property: og:type
      content: article
---

<script setup>
import AiApprovalDemo from './revogrid-ai-assistant-approved-edits/AiApprovalDemo.vue';
</script>

# Add an AI assistant to a JavaScript data grid

An order amount needs changing from 1,200 to 1,500. Before applying the edit, the person using your app should see which order will change and what value will replace it. A chat response saying "Done" leaves too much to guess.

::: info Note
This tutorial connects [RevoGrid AI Assistant](https://pro.rv-grid.com/guides/ai-view-assistant/) to an [editable JavaScript data grid](/excel-data-grid) and a separate [Pivot report](/pivot/javascript-pivot-table). People can filter orders, preview a correction, and change how a report groups its numbers. RevoGrid handles the grid interaction and approval UI; your backend translates requests into the operations your app supports.
:::

![RevoGrid AI Assistant showing order 101 at 1,200 and asking whether to apply a proposed amount of 1,500.](/blog/product-screenshots/revogrid-ai-assistant-approved-edits.jpg)

*The approval preview compares the current and proposed amounts. Order 101 stays at 1,200 until you apply the change.*

## Try the AI data grid in your browser

Try a filter and an edit in the live grid:

1. Choose **Only Europe**. Orders **101** and **103** remain visible.
2. Choose **Set order 101 amount to 1500**. The preview shows the current amount, **1,200**, and the proposed amount, **1,500**.
3. Choose **Cancel changes**. Order 101 keeps its original amount.
4. Submit the same request again, then choose **Apply changes**. Order 101 becomes 1,500; order 103 stays at 2,400.
5. Choose **Undo** above the grid to restore 1,200, then **Redo** to reapply 1,500. **Reset** restores all four orders and clears the conversation and edit history.

<AiApprovalDemo />

Try typing **Show orders with an amount greater than 1,000**. The three suggestions work locally, and other requests go to the demo AI service for interpretation. The grid applies filters in your browser and asks for approval before changing order 101’s amount. [View the inline example source](https://github.com/revolist/revogrid-docs/tree/main/blog/revogrid-ai-assistant-approved-edits), or [open the full AI Assistant demo](https://demo.rv-grid.com/demo.html?demo=ai-view-assistant&framework=ts) to explore more operations.

## Run the complete example

The [starter source](https://github.com/revolist/revogrid-docs/tree/main/examples/ai-assistant-workflows) adds an HTTP interpretation service and a second example: **Orders** uses the same four records as the inline demo, while **Report** has its own data for changing a Pivot layout. The service uses scripted responses by default and includes an optional model adapter for other wording.

```sh
git clone https://github.com/revolist/revogrid-docs.git
cd revogrid-docs/examples/ai-assistant-workflows
npm ci
npm run dev
```

Use Node 24.13 or later and open `http://127.0.0.1:5178`. The starter installs pinned packages from the public trial registry. For production, follow the [licensed installation guide](https://pro.rv-grid.com/guides/installation/).

Select the suggestions shown in each example. Scripted mode returns a preset response for each one:

| Request | What to do | Expected result |
| --- | --- | --- |
| Only Europe | Submit in Orders | Orders 101 and 103 remain visible. Source values are unchanged. |
| Set order 101 amount to 1500 | Cancel the preview | Order 101 stays at 1200. |
| Set order 101 amount to 1500 | Submit again, then Apply | Order 101 becomes 1500; order 103 remains 2400. |
| Show total amount by region | Cancel, then repeat and Apply in Report | Cancel preserves Year columns. Apply removes that axis: Europe 300, Asia 700, grand total 1000. |

Orders and Report have separate sample data, so editing order 101 leaves the report unchanged. To connect an editable grid to charts and KPIs, follow the [editable dashboard tutorial](/blog/editable-data-grid-dashboard).

## Decide which changes need approval

Filtering and sorting change the view immediately. Editing an amount changes a record, so it gets a preview first. The report's `pivot.configure` action also waits for approval before changing the layout.

The interpreter returns JSON describing the requested operation. The browser checks that response against the configured fields and actions, then calls the grid or Pivot API. The [assistant quick start](https://pro.rv-grid.com/guides/ai-assistant/quick-start/) describes the request and response format.

## Connect the Orders assistant

Start with three plugins: `AdvanceFilterPlugin` filters the orders, `HistoryPlugin` manages accepted local edits and undo, and `AiAssistantPlugin` adds the chat and approval controls.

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
    canMutate: ({ before, after }) =>
      before?.id === 101 &&
      after?.id === 101 &&
      typeof after.amount === 'number' &&
      Number.isFinite(after.amount) &&
      after.amount >= 0 &&
      after.amount <= 10000,
  },
  ui: {
    mode: 'chat',
    suggestions: ['Only Europe', 'Set order 101 amount to 1500'],
  },
};
```

The starter's `interpreter` function posts the prompt to `/api/interpret/grid`, forwards cancellation, and returns the parsed response. It throws an error when the HTTP request fails. The complete source also waits for the grid to initialize and disposes the assistant when the page closes.

`rowKey: 'id'` keeps order **101** as the target after filtering or sorting. Using a visible row index would risk editing a different order when the view changes. This configuration allows one amount update at a time, with a value between 0 and 10,000. Row creation and deletion stay unavailable. RevoGrid checks the writable fields and `canMutate` rule when preparing the edit and again when the user clicks Apply; see [supported data actions](https://pro.rv-grid.com/guides/ai-assistant/actions/).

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

This response opens the preview. Apply changes the local record; Cancel leaves it untouched. If someone edits that record while the preview is open, request a fresh preview so the user can review the current value.

## Let the assistant rearrange a Pivot report

"Show total amount by region" changes the report layout. `createPivotAiActions` connects that request to the active Pivot instance, which groups the data and calculates the totals. Give it the dimensions this report supports:

```ts
import { createPivotAiActions } from '@revolist/pivot';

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

Here `pivot` is the installed `PivotPlugin` instance, retrieved after the initial report is ready. The empty `fields` list and custom executor prevent ordinary grid commands from acting on the aggregate rows. The [Pivot assistant guide](https://pro.rv-grid.com/guides/pivot/ai-assistant/) has the full setup and a live report example.

The report starts with Region rows and Year columns. The suggested request returns:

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

An empty `columns` array removes the Year axis. Omitting it would preserve that axis. After approval, Pivot calculates Europe as 100 + 200, Asia as 300 + 400, and the grand total as 1,000. The model only proposes the layout.

This example keeps `readRows: false` and focuses on layout changes. To let the assistant answer questions from report data, configure the adapter's bounded `pivot.read` action separately. For [server-side Pivot reports](/blog/server-side-javascript-pivot-sql), calculate whole-report answers on the backend: the rows currently loaded in the browser may be only one page.

## Save approved changes through your application

The server accepts a proposal containing an operation name and, for an edit, a numeric amount. `server/policy.mjs` checks those values before returning an executable action. An Orders request cannot use a Report operation, and an out-of-range amount is rejected.

| Responsibility | RevoGrid | Application |
| --- | --- | --- |
| Prompt, chat and approval UI | `AiAssistantPlugin` | Decide placement and suggestions |
| Filtering and report calculation | Existing grid/Pivot engines | Choose available fields and operations |
| Local edit preview and replay checks | Native data actions and History | Supply stable IDs and `canMutate` policy |
| Interpret natural language | Calls your `interpret` function | Model integration, credentials, usage limits |
| Save business records | Custom prepared action can call your service | Authenticate, authorize, validate versions and commit |

The starter runs on localhost and keeps edits in memory. In an application with saved orders, connect the endpoint to your authenticated session and check which records the user can change.

Prepare the preview from the current record and its version. When the user chooses Apply, check that version and their permission again, save the change, then update the grid with the accepted result. This prevents a stale preview from overwriting a newer edit. Use a [custom action](https://pro.rv-grid.com/guides/ai-assistant/integrations/) for that service call; the [batch conflict tutorial](/blog/data-grid-batch-editing-conflict-resolution) shows how to review a rejected save.

## Connect your model

The starter includes an OpenAI Responses adapter in `server/provider.mjs`. Set `OPENAI_API_KEY` and `AI_MODEL` in the server environment, then restart `npm run dev`. Choose a model that supports structured outputs. You can replace this adapter with another provider while keeping the same grid integration.

The adapter requests a JSON proposal and passes it through the same application policy as the scripted suggestions. [Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs?api-mode=responses) gives the response a predictable shape; the policy still checks whether the proposed operation is allowed. Refusals, incomplete responses and invalid proposals become errors rather than edits.

Provider credentials stay on the server. Only the prompt is sent to the model in this starter. If your integration needs row samples or report results, configure [what the assistant can disclose](https://pro.rv-grid.com/guides/ai-assistant/data-privacy/) and account for business information people may include in their prompts.

Once the model is connected, try several ways of asking for the same change. Also try an ambiguous request, another order ID and an invalid amount. Scripted suggestions test the grid interaction; these additional checks tell you how the model behaves with your users' wording.

## Check Cancel, conflicts and errors

Run `npm test` and `npm run build` in the starter to check the action policy, response parsing and TypeScript integration. Then try these interactions:

- Cancel an edit, then reopen and Apply it. Cancel must leave no committed change.
- Prepare an edit and manually change its source value before Apply. Request a fresh preview after the stale proposal is rejected.
- Ask the Report assistant to edit an order. It must not write into aggregate rows.
- Stop a pending interpretation. The browser forwards cancellation through the request.
- Stop the local server. An HTTP failure must appear as an error, without a completed data change.

For more operations, open the [AI Assistant examples](https://pro.rv-grid.com/guides/ai-view-assistant/), including filtering, sorting, data edits and connections to other RevoGrid products.
