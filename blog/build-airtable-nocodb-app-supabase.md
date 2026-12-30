---
title: "Build an Airtable Alternative with Supabase and RevoGrid"
cardTitle: Build an Airtable Alternative with Supabase
description: "Build an Airtable alternative with Supabase and RevoGrid. Try the live grid, then run the TypeScript starter with editable records, saved views, and sign-in."
excerpt: "Try a Supabase-backed task grid, inspect its requests, and copy the TypeScript starter to build your own Airtable-style app."
date: 2026-12-21
author: RevoGrid Team
category: Data Grid
tags: [Data Grid, Supabase, PostgreSQL, Airtable, NocoDB, TypeScript]
image: /blog/build-airtable-nocodb-app-supabase.webp
imageAlt: "Supabase task grid with workbook-style view tabs and an open status editor."
outline: [2, 2]
head:
  - - link
    - rel: canonical
      href: https://rv-grid.com/blog/build-airtable-nocodb-app-supabase
---

<script setup>
import { ref } from 'vue'
import TaskWorkspace from './build-airtable-nocodb-app-supabase/TaskWorkspace.vue'
import RequestInspector from './build-airtable-nocodb-app-supabase/RequestInspector.vue'

const workspace = ref()
</script>

# Build an Airtable Alternative with Supabase and RevoGrid

Airtable and NocoDB let teams work with structured records in a spreadsheet-style interface. A team can edit tasks in a table, save a filtered view for urgent work, or group the same records by status on a board. This tutorial shows how to build that experience inside your own application with RevoGrid and Supabase.

The launch tracker uses the [RevoGrid planning workspace](/demo/). Grid, Kanban, Gantt, Scheduler, and Calendar share the same task model. The starter covers single-user workspaces with saved-view presets and row-level access.

## Try the live Supabase project tracker

Start on **Grid** and select **New task**. Enter a title and keep the default scheduled day. After saving, open **Kanban** to find the task in Planned. Open **Gantt** to see its time span, **Scheduler** to see its assigned slot, and **Calendar** to see the day it occupies.

> **Why Supabase is read-only here** Every visitor starts with the same sample tasks. The demo can read those rows, and any changes you make stay in this tab until reload. To save changes to a database, run the starter in your own Supabase project.

<div id="browse-the-same-tasks-in-supabase" style="scroll-margin-top: 90px"></div>

<div id="try-views" style="scroll-margin-top: 90px">
  <TaskWorkspace ref="workspace" />
</div>

The workspace loads shared sample tasks from Supabase. To show them in all five views, the demo maps each row to a task with a sample owner and a one-hour slot on its due date. All views share the same task state in your tab. **Refresh from Supabase** updates the shared rows and keeps your local changes. If the connection drops, the demo keeps the last loaded data. It starts with an offline sample if the first request fails.

[Download the TypeScript starter](/downloads/supabase-projects.zip) to create a copy in your own Supabase project and save changes after sign-in.

## How RevoGrid reads and writes Supabase records

The interactive workspace reads 12 sample rows from `public.demo_launch_tasks`. The downloadable starter creates `public.tasks` in your own project and seeds it with the same task content.

| Field | Public planning demo | Your Supabase starter |
| --- | --- | --- |
| `id` | Integer primary key from the sample table | PostgreSQL-generated UUID |
| `title`, `status`, `priority` | Edit in your tab. The grid and board share the result. | Save after signing in. The database validates the edit. |
| `due_date` | Date used to place the task in Gantt, Scheduler, and Calendar | Optional date field in the grid and record form |
| `owner_id` | The public table has no user ownership field. Demo assignees are sample display data. | Supabase Auth UUID used by the row-level security policies |

The planning adapter maps status to a Kanban column and turns a due date into a sample 09:00–10:00 UTC slot. Start and end timestamps, resource assignments, and dependencies would be additional fields or tables in a production planning app.

[RevoGrid Core](/guide/) handles cells, keyboard navigation, and rendering the visible rows. In the starter, your app validates the edit and the [RevoGrid Pro Supabase connector](https://pro.rv-grid.com/guides/server-data-queries/) sends it to the Supabase Data API. PostgreSQL enforces the signed-in user's permissions and table constraints.

Try each operation below. The inspector uses the starter’s `tasks` table and UUID format. It runs the **actual Pro connector** with a local response in place of a network call. It shows the decoded request without credentials. Changing the operation leaves your sample tasks alone.

<RequestInspector />

Notice how the list request orders tasks by due date and then by ID. Even if several tasks are due on Friday, their order stays predictable across pages. When you edit one, the connector targets its ID. A row number would point to a different task after sorting.

## 1. Set up a Supabase project and seed the tasks

[Download and extract the project](/downloads/supabase-projects.zip). In a fresh Supabase project, run the included `schema.sql` in the SQL editor. Create a test user in Supabase Auth with an email and password, and make sure the Data API exposes the table.

To copy the sample titles, statuses, priorities, and dates into `public.tasks`, copy your test user's UUID from **Authentication → Users**. In the SQL editor, run the included `seed.sql` after replacing `PASTE_TEST_USER_UUID_HERE` with that UUID. The seed belongs to this user. Sign in as that user to edit it.

::: details View the starter schema and access policies
<<< @/examples/supabase-projects/schema.sql
:::

::: details View the seed SQL for the 12 sample tasks
<<< @/examples/supabase-projects/seed.sql
:::

PostgreSQL fills in `id` and `owner_id` on insert. Column grants let the client write only the task fields. [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security) limits each signed-in user to their own rows. This gives you a personal tracker. Sharing tasks with colleagues requires a membership model.

## 2. Connect RevoGrid to Supabase Auth and the Data API

Use Node.js 22.12 or later and pnpm. The starter includes the official RevoGrid Pro trial configuration. Open the extracted project directory in a terminal. Copy `.env.example` to `.env.local` and enter your project URL and **publishable** key.

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_YOUR_KEY
```

Vite exposes these settings to the browser. Keep secret keys, service-role keys and database passwords out of the frontend. See [Supabase's API key guide](https://supabase.com/docs/guides/getting-started/api-keys).

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm dev
```

The test runs the schema in a disposable PostgreSQL database with simulated Auth identities. It checks row isolation and field constraints without touching your project.

Open the local URL and sign in with your test account. The seeded tasks appear if you ran `seed.sql`. Create a high-priority task called **Approve launch copy** and reload. If it reappears, you have verified both a write and a read against your database.

In `src/data.ts`, import `createSupabaseConnector` from `@revolist/revogrid-pro`. The Supabase client manages sign-in. The connector asks for the current access token on each request so the Data API can apply the user's policies.

<<< @/examples/supabase-projects/src/data.ts#connector

## Adapt the Supabase starter with a coding agent {#coding-agent-context}

Download and extract the starter, then open its directory in your coding agent. After [installing the RevoGrid Agent Skills](/guide/ai-agents/), try a small change before editing the database schema.

> Use the revogrid-pro skill to find the title column. Change the header from Task to Task name and verify that the same task names appear in the grid.

For a larger change, give the agent one workflow and the fields it needs. It can use [RevoGrid MCP](/guide/mcp) to look up APIs and check those results against the installed package types.

```text
Adapt this RevoGrid and Supabase starter into a tracker for [workflow].
Keep the task table and saved-view behavior working while you add [fields or view].

Read README.md, schema.sql, seed.sql, src/data.ts, and src/main.ts first.
Keep the RevoGrid Pro Supabase connector and remote table loader. Verify
the installed package exports before changing imports or event handlers.
Update the SQL schema, TypeScript types, client validation, and form together.

Target my development Supabase project. Use the publishable key and
the signed-in user's session. Preserve owner-only row-level security.
Keep credentials in local configuration and provide any SQL for review.

Run pnpm test and pnpm build. Check that a created record survives reload,
edits target the correct ID after sorting, and a second account cannot see
the first account's rows. Report which checks used a live Supabase project.
```

## 3. Add server-side pagination and sorting

Virtualization limits the number of cells rendered in the browser. Remote pagination limits the number of records transferred. You can use both as your table grows.

::: details See the grid columns and remote page loader
<<< @/examples/supabase-projects/src/main.ts#paging
:::

In `src/main.ts`, the starter calls `selectView('all')` before mounting the grid. The public demo loads its small dataset and applies filters in the browser. In the connected starter, the Pro pagination plugin asks for a window of rows. `createTableLoader` translates the requested order and page into a table query. Supabase returns the matching rows and an exact count so the pager knows where to stop. Keep the requested page size within the Data API's row limit. The [server-side data guide](/guide/server-side-data) covers request cancellation, query caching, and filtering across the full dataset.

## 4. Save grid edits to PostgreSQL by ID {#save-grid-edits}

Try clearing a task title. Rejecting that edit before the request saves a round trip. The SQL constraint enforces the rule for every client.

<<< @/examples/supabase-projects/src/main.ts#edit

Cancel the default local edit synchronously, before awaiting the write. See the [RevoGrid editing guide](/guide/editing) for the cell editing lifecycle and validation hooks. When the database accepts the change, refresh the query. Sorting by priority can move an edited task to another page.

Distinguish a rejected write from a failed refresh. If a save succeeded and the reload failed, retry the read. If a response is lost, the database might already have applied the write. The record form disables blind resubmission. Closing it does not unlock creation: refresh searches all authorized tasks by the submitted title, then inspect possible matches and explicitly confirm before creating another task. A matching title is not proof of identity, and no match is not proof of a rejected write. This guard lasts only within the mounted workspace. For exactly-once creation, add a server-side idempotency key and reconciliation policy.

## 5. Create, open, and delete records in a form

A record form gives you room for a date picker, status choices and a delete confirmation. The grid and form use the same table connector. Fetch by ID when opening a record so the form starts with the latest permitted values.

::: details See how the form loads and saves a task
<<< @/examples/supabase-projects/src/main.ts#record
:::

An update or delete can return `null` if no permitted row matches. Tell the user the task is unavailable and reload the view. A successful HTTP response alone doesn't prove the record changed.

## 6. Add Airtable-style saved views

The downloadable starter includes **All tasks**, **Active tasks**, and **High priority** presets. The last preset selects priority 1, regardless of status.

<<< @/examples/supabase-projects/src/main.ts#views

These presets live in code. Give each predicate a distinct query identity and return to page one when the view changes. For user-created views, persist the owner, selected fields, sort order and validated filters. The flat-table connector combines predicates with AND. Use a dedicated query for joins or nested OR conditions.

## 7. Refresh records across tabs with Supabase Realtime

Open the starter in two tabs and rename a task in one. Return to the other tab to check the refresh policy. Polling also picks up deletions that happen while the tab is open.

For lower latency, enable [Supabase Postgres Changes](https://supabase.com/docs/guides/realtime/postgres-changes) for the table. Set `VITE_SUPABASE_REALTIME=true` in `.env.local` and restart Vite. The starter groups rapid inserts and updates into a single refresh and removes the channel on sign-out. It keeps polling every 15 seconds to pick up deletions and missed events.

::: details See how the starter subscribes and cleans up
<<< @/examples/supabase-projects/src/main.ts#realtime
:::

Recreate the query scope when the account or permissions change. For concurrent editing, add a revision number and check the expected revision in a database function before saving. A refresh alone cannot resolve competing writes.

## 8. Use one Supabase task model across five views

<a href="#try-views" @click="workspace?.explore('kanban')">Open the launch board</a>. Change a task's status, then switch back to the grid. All five views use the same task IDs and task state. In your own app, moving a card into Done can call `tasks.update(id, { status: 'done' })` with the signed-in user's session. The downloadable starter implements the writable grid and record form.

| If your users need to… | Build on the task model |
| --- | --- |
| Move work between stages | Map status to a [Kanban column](/kanban/workflow-columns) and persist moves by ID. |
| Book people or equipment | Add resources and start and end times for a [Scheduler](/jsscheduler) event. |
| Plan a release | Add durations and dependencies to build a [Gantt timeline](/gantt). |
| Report progress | Group authorized records by status for a [Pivot table](/pivot/) or [chart](/charts/). |

The planning demo uses the same shared workspace as the [full-screen RevoGrid demo](/demo/). For a large workspace, query each lane or aggregate separately. Counting only the current grid page would understate the team's workload.

## 9. Extend the app with configurable fields and team access

Start with a field definition for the existing status column.

```json
{
  "key": "status",
  "label": "Status",
  "type": "singleSelect",
  "options": ["todo", "in_progress", "done"],
  "editable": true
}
```

Map the key to a RevoGrid column, display a readable label and use the options in the record form. Keep the database constraint aligned with those options. A hidden column still needs server-side protection if its contents are private.

Use typed PostgreSQL columns for stable fields you sort and index often. For user-defined fields, JSONB gives you flexibility at the cost of explicit validation and indexing. Route schema changes through an authorized backend.

To share a project, add a workspace ID to tasks and saved views, then check workspace membership and role in each policy. Test read-only members separately from editors before inviting a team.

## 10. Test row access, edits, and pagination

| Test | Expected result |
| --- | --- |
| Sign in as a second user, then sign out. | The first user's rows never appear. Anonymous reads are denied. |
| Change a task's priority while sorted. | The correct ID updates and the task moves to its new position. |
| Delete the last row on a page. | The count and visible page reconcile with the database. |
| Disconnect during a save. | The app reports uncertainty and lets you check the record before retrying. |
| Paste multiple values or edit from two tabs. | Unsupported bulk edits are blocked and your conflict policy protects important changes. |
| Export a filtered report. | It includes all authorized matches across pages. |

## When to build your own Airtable alternative

Build an embedded tracker when customers need to manage records inside your product, using your schema, login, and business rules. Supabase owns the data and access policies. RevoGrid provides the grid and editing interface. If your team needs a standalone no-code database, Airtable and NocoDB provide ready-made workspaces.

[Download the starter](/downloads/supabase-projects.zip) · [Try the live grid](#try-views) · [Get RevoGrid Pro access](/trial)

## Frequently asked questions

### Can I use RevoGrid Core without Pro?

Yes. Core is MIT-licensed and can display rows fetched by your own Supabase client or by the separately published [MIT Supabase connector](https://www.npmjs.com/package/@revolist/supabase-connector). This starter uses the connector bundled with Pro plus its remote table loader and pagination plugin; those Pro integrations require Pro or its trial.

### Can I use this with React, Vue or Angular?

Yes. Keep the connector and validation in TypeScript. Mount the grid through the [React](/guide/react/), [Vue](/guide/vue3/) or [Angular](/guide/angular/) wrapper and dispose subscriptions and queries when the workspace unmounts.

### Can I build an Airtable-style app on Supabase?

Yes. Supabase provides PostgreSQL, Auth, and a Data API. Use a grid for editing and viewing records, then add workflow-specific views such as a Kanban board. The downloadable starter gives each signed-in user access to their own tasks.

### Does RevoGrid connect directly to PostgreSQL?

The Supabase connector uses the Data API over HTTPS. For another PostgreSQL deployment, put a backend API between the grid and the database.

### Does this include collaborative editing?

The starter provides individual accounts and refreshes records. Presence, shared workspaces and conflict resolution require additional application logic.
