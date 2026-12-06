# RevoGrid Scheduler workflows

Three React examples share a small Node/SQLite booking API:

| URL query          | Workflow                                                                         |
| ------------------ | -------------------------------------------------------------------------------- |
| `?example=booking` | Rooms/equipment, working availability, maintenance and double-booking prevention |
| `?example=shifts`  | Weekly employee shifts, templates, leave and interval-based staffing coverage    |
| `?example=remote`  | Range loading, rejected optimistic writes and lost-response recovery             |

## Run

Use Node **24.13 or later**. Versions are pinned in `package.json` and `pnpm-lock.yaml`: Scheduler and Pro trial 4.5.2, RevoGrid and React wrapper 4.32.5, React 18.3.1. `.npmrc` selects the public trial registry. No token is required. Lifecycle install scripts are disabled; the optional Sass watcher build is unnecessary for this example.

```sh
pnpm install --ignore-scripts
pnpm dev
```

Open <http://127.0.0.1:49313/>. The API listens only on `127.0.0.1:49314` and is proxied through Vite. Its local fixture is stored in `.data/bookings.sqlite`. **Reset demo** resets that fixture, including its receipts. The shift planner stores its edits in React memory; reloading it restores the initial shifts.

```sh
pnpm test
pnpm build
```

The build command typechecks the complete example and creates client assets. It is not a production server deployment command.

## Expected results

All dates use UTC and the week of 8 June 2026.

Booking: Room A's workshop starts at 09:00–11:00. Moving it to 11:00–13:00 succeeds. Maintenance blocks Room A from 13:00 to 15:00. Opening hours are 08:00–18:00. Room B's 11:00–12:00 interview permits an adjacent booking starting at 12:00.

Shifts: Tuesday requires two support employees from 09:00 to 17:00. Bruno covers all eight hours; Clara covers the first four; Ana has approved leave. Select **Inspect coverage** to see 2/2 from 09:00–13:00 and 1/2 from 13:00–17:00. Extend Clara to 17:00 and inspect again: one 09:00–17:00 interval is fully staffed. Ana's Tuesday template is rejected. Her Monday/Wednesday/Friday template creates three four-hour shifts.

Remote: reset, enable **Reject next save**, then select **Move workshop to 11:00**. It returns to 09:00. Reset again, enable **Commit next save, then lose its response**, and move it. The proposal remains pending with one unknown mutation. **Recover unknown save** loads the accepted receipt without resubmitting and confirms 11:00–13:00.

## Where behavior lives

`src/BookingCalendar.tsx` and `src/ShiftPlanner.tsx` mount the actual React grid wrapper. `src/scheduler-react.d.ts` reuses published Scheduler element types to extend the core wrapper's JSX properties.

`src/remote.ts` owns the HTTP adapter. Scheduler owns timeline rendering, interactive mutation validation, pending state, canonical receipt application and rollback. `server/store.ts` owns validated writes, per-booking revision checks, overlap checks and durable receipts under a SQLite write transaction. `server/http.ts` owns transport and the local failure-injection controls.

`shared/coverage.ts` splits demand at shift boundaries. Built-in coverage counts distinct resources overlapping each requirement; it does not infer a minimum concurrent count across an arbitrarily broad requirement. Splitting makes the active staffing set constant within each example interval. Breaks must be represented in effective working segments if they should reduce staffing.

## Integration limits

This is a single-tenant, localhost teaching service without login. Production services must authenticate the user, derive tenant/permission scope server-side, authorize the requested resources, and scope bookings and receipts accordingly. The endpoints accept single-event create/edit/move/resize only. They do not implement deletion, bulk scheduling or multi-resource transactions.

SQLite serializes writers in this sample. Choose equivalent database-level concurrency guarantees for your production storage. The booking and receipt must commit together, and every write path must use the same validation boundary. Do not copy just the preflight overlap query.

Unknown commands can be recovered while the current Scheduler is mounted. A durable browser command ledger is required for recovery after a reload or destroyed view. The example does not enable command retry even though the server deduplicates operation IDs.

Trial packages are evaluation builds; see <https://rv-grid.com/trial>. Switching to licensed packages uses the same imports with the appropriate licensed registry setup.

## Related articles

- [React resource booking](https://rv-grid.com/blog/react-resource-booking-calendar)
- [React employee shift planning](https://rv-grid.com/blog/react-employee-shift-planner)
- [Scheduler API loading and recovery](https://rv-grid.com/blog/javascript-scheduler-api-optimistic-updates)
