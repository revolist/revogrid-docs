# Projects with RevoGrid and Supabase

This Vite + TypeScript starter connects the RevoGrid Pro table connector to your
Supabase project. It includes email/password authentication, server-side paging
and sorting, inline saves, a create/edit/delete record form, and three view presets.

## Run locally

1. Create a Supabase project. Run [schema.sql](schema.sql) once in its SQL editor
   and make sure the `public` schema is exposed through the Data API.
2. Enable the email/password provider in Supabase Auth and create a confirmed
   test user in the dashboard.
3. To copy the 12 demo tasks, open [seed.sql](seed.sql) and replace
   `PASTE_TEST_USER_UUID_HERE` with that user's ID from **Authentication → Users**.
   Run the SQL in your project's SQL editor. Sign in as this user to see and
   edit the copied records. The seed includes sample task fields only.
4. Copy `.env.example` to `.env.local`. Set the project URL and publishable key
   from the project's Connect dialog. Use the publishable key in browser code.
   Keep database credentials and service or secret keys on the server.
5. In the extracted starter directory, run the following commands with Node.js
   22.12 or later and pnpm.

   ```sh
   pnpm install --frozen-lockfile
   pnpm dev
   ```

6. Open the URL Vite prints, sign in, and use **New task** to create your first
   record. Double-click an editable cell to make an inline change, click a
   column heading to sort, or use **Open** to edit the full record.

The included `.npmrc` points the RevoGrid scope to the public Pro trial registry.
The starter uses the official `@revolist/rv-pro-trial` package under the
`@revolist/revogrid-pro` import name. For licensed use, switch to your licensed
Pro package and registry configuration. Use a release that exports
`createSupabaseConnector` and `createTableLoader`.

Run `pnpm build` to type-check the starter and build the static application.

## Data flow

- `src/data.ts` creates a table connector that supplies the signed-in user's
  current token with each request. The schema grants users access to their own
  tasks and generates each task's ID and owner.
- `src/main.ts` uses `createTableLoader` and `PaginationPlugin` for remote query
  windows. View presets have distinct cache resources. The grid applies
  server-confirmed changes through the query scope and refreshes the active page.
- The active view refreshes on focus, reconnect and a 15-second interval. Use
  **Refresh** to request a fresh read on demand.
- To receive insert and update notifications sooner, enable Postgres Changes
  for `public.tasks` in Supabase and set `VITE_SUPABASE_REALTIME=true` before
  starting Vite. The channel triggers query invalidation and is removed when
  the session changes. Polling also reconciles deletions.
- To check isolation, create tasks as one user, sign out, then sign in as a
  second user and confirm that the second workspace starts with its own records.

## Test the database policies

Run `pnpm test` to apply the actual schema in an ephemeral PostgreSQL database
using PGlite. The test substitutes local roles and a test identity for Supabase
Auth. It checks owner CRUD, invalid field values, cross-account isolation and
anonymous access. Also verify the deployed policies with real accounts.
