---
title: "React Resource Booking Calendar That Prevents Double Booking"
description: 'Build a React resource booking calendar with RevoGrid Scheduler. Block overlaps and maintenance, then prevent concurrent bookings with a SQLite API.'
excerpt: 'Let people reserve rooms and equipment, catch conflicts as they edit, and handle two bookings for the same slot. Includes a React and SQLite example.'
cardTitle: 'React resource booking without double booking'
image: /blog/product-screenshots/react-resource-booking-calendar.jpg
imageAlt: "RevoGrid Scheduler showing Cedar Cabin and seven other properties with nightly reservations."
socialImage: /blog/product-screenshots/react-resource-booking-calendar.jpg
outline: deep
date: 2026-12-05
dateModified: 2026-12-08
publicationOrder: 2
author: RevoGrid Team
category: Scheduler
tags:
  - Scheduler
  - React
  - Resource Booking
  - Concurrency
head:
  - - link
    - rel: canonical
      href: https://rv-grid.com/blog/react-resource-booking-calendar
  - - meta
    - property: og:type
      content: article
  - - meta
    - property: og:description
      content: 'Room and equipment timelines, blocking rules and a transactional booking API with RevoGrid Scheduler.'
  - - meta
    - property: og:url
      content: https://rv-grid.com/blog/react-resource-booking-calendar
---

<script setup>
import BookingCalendarDemo from './react-resource-booking-calendar/BookingCalendarDemo.vue';
</script>

# Build a React resource booking calendar that prevents double booking

Two people can open the same room calendar, see a free slot, and try to book it at the same time. Preventing a double booking means checking availability and reserving the slot atomically, so only one request can succeed.

We'll build a React room and equipment calendar with [RevoGrid Scheduler](/jsscheduler), then connect it to a Node.js and SQLite API. The timeline catches overlaps, closed hours and maintenance as someone edits a booking. The database handles the race when two people reserve the same free slot.

![RevoGrid Scheduler showing Cedar Cabin and seven other properties with nightly reservations.](/blog/product-screenshots/react-resource-booking-calendar.jpg)

*RevoGrid Scheduler in the [property-booking example](https://demo.rv-grid.com/property-booking/react), which uses nightly stays. The interactive room calendar below uses hourly reservations.*

## Try the React booking calendar

The calendar below uses the same rooms, bookings and maintenance window as the SQLite example. Start with **Reset example**, then try these changes:

1. Choose **Move workshop to 11:00**. Room A's workshop moves to 11:00–13:00.
2. Choose **Try maintenance at 13:00**. The move is rejected, and the workshop stays at 11:00–13:00.
3. Choose **Try an overlap in Room B**. Moving the workshop to 11:30 would overlap the interview, so it is rejected.
4. Choose **Book Room B at 12:00**. The new meeting is accepted because the interview ends at 12:00.

<BookingCalendarDemo />

You can also drag, resize or double-click a booking. The table beneath the timeline shows the accepted records, so you can check that a rejected edit left the schedule unchanged. On a narrow screen, scroll the timeline horizontally to reach later times.

[Read the inline React example](https://github.com/revolist/revogrid-docs/tree/main/blog/react-resource-booking-calendar).

This example checks conflicts against the records loaded in your browser and keeps changes in memory. To prevent two different users from reserving the same slot, run the SQLite companion below: its API makes the final booking decision in a database transaction.

## Run the booking example

The [complete example](https://github.com/revolist/revogrid-docs/tree/main/examples/scheduler-workflows) includes the React app, API and concurrency tests. Use Node 24.13 or later for its built-in SQLite module:

```sh
git clone https://github.com/revolist/revogrid-docs.git
cd revogrid-docs/examples/scheduler-workflows
pnpm install --ignore-scripts
pnpm dev
```

Open `http://127.0.0.1:49313/?example=booking`. The package's `.npmrc` selects the public trial registry; no npm token is needed. The trial is an evaluation build. See [trial installation and limitations](/trial) before choosing packages for production.

The app starts the API, creates `.data/bookings.sqlite`, and adds this sample schedule:

| Resource           | Booking or exception     | Monday 8 June 2026, UTC |
| ------------------ | ------------------------ | ----------------------- |
| Room A             | Customer workshop        | 09:00–11:00             |
| Room A             | Maintenance, unavailable | 13:00–15:00             |
| Room B             | Interview                | 11:00–12:00             |
| Portable projector | Available                | 08:00–18:00             |

Drag the workshop to 11:00–13:00: it should save. Drag it into maintenance: it should be rejected locally. A new Room B booking starting at 12:00 is valid because the interview ends at 12:00. Select **Reset demo** to restore the starting schedule.

## Keep resources and bookings separate

Resources are the rooms and equipment people can reserve. Bookings are separate records with a resource ID, a start time and an end time. RevoGrid's `source` holds these event records; in the remote example, loaders fetch them from the API.

```ts
const resources = [
  { id: 'room-a', name: 'Room A', capacity: 1 },
  { id: 'room-b', name: 'Room B', capacity: 1 },
  { id: 'projector', name: 'Portable projector', capacity: 1 },
];

const booking = {
  id: 'workshop',
  resourceId: 'room-a',
  title: 'Customer workshop',
  startDateTime: '2026-06-08T09:00:00.000Z',
  endDateTime: '2026-06-08T11:00:00.000Z',
};
```

Each reservation in this example uses one resource, so the UI sets `allowMultiResourceAssignment: false`. To reserve a room and projector together, extend the server transaction to check and reserve both before committing either.

## Block overlaps, closed hours and maintenance

Use `working` availability entries for opening hours and a `blocked` interval for maintenance. The sample creates an opening interval for each day; Monday looks like this:

```ts
const availability = [
  {
    id: 'monday-hours',
    kind: 'working',
    startDateTime: '2026-06-08T08:00:00.000Z',
    endDateTime: '2026-06-08T18:00:00.000Z',
  },
  {
    id: 'maintenance',
    resourceId: 'room-a',
    kind: 'blocked',
    title: 'Projector maintenance',
    startDateTime: '2026-06-08T13:00:00.000Z',
    endDateTime: '2026-06-08T15:00:00.000Z',
  },
];
```

Configure blocking rules in `eventScheduler.conflicts`:

```ts
const conflicts = {
  enabled: true,
  scope: 'same-resource',
  policy: 'mark',
  rules: {
    overlap: 'error',
    'outside-availability': 'error',
    'blocked-time': 'error',
    'invalid-duration': 'error',
  },
} as const;
```

An `error` rule rejects the edit before it changes `source`. Configure hours through [availability](https://pro.rv-grid.com/guides/event-scheduler/scheduling-rules/availability/) or named [calendars](https://pro.rv-grid.com/guides/event-scheduler/scheduling-rules/calendars/), then use [conflict rules](https://pro.rv-grid.com/guides/event-scheduler/scheduling-rules/conflicts/) to block invalid bookings. `nonWorkingTime` only shades closed hours; shading alone does not stop someone booking them.

Mount the Scheduler through the React grid wrapper:

```tsx
<RevoGrid
  ref={grid}
  plugins={plugins}
  columns={emptyColumns}
  eventScheduler={config}
  onAftergridinit={() => void connect()}
/>
```

Keep `plugins`, `emptyColumns` and `config` stable between React renders. `config.remote` loads the events, resources and availability, so this component leaves out the `source` prop. Passing an empty `source` on a later render could replace the bookings that the remote loader just fetched.

## Save the booking and check availability in one transaction

Checking availability and saving in separate requests leaves a gap: another user can book the room after your check. In `server/store.ts`, the example starts a SQLite write transaction **before** checking overlaps. It saves the booking and a receipt for the operation in the same transaction.

Treat bookings as half-open intervals: `[start, end)`. A booking ending at 12:00 then leaves the room free for one starting at 12:00. Bind the room ID, booking ID, proposed end time and proposed start time to this query:

```sql
SELECT id
FROM bookings
WHERE resource_id = ? AND id <> ?
  AND start_ms < ? AND end_ms > ?
LIMIT 1;
```

The strict comparisons allow adjacent bookings. They also catch a reservation that completely contains the proposed interval.

The complete transaction performs these steps:

1. Start a write transaction with `BEGIN IMMEDIATE`.
2. Look up the operation ID. If this is an identical retry, return its saved receipt. Reject the ID if it was already used for a different request.
3. Check the resource, interval, opening hours and maintenance window.
4. For an edit, compare the submitted revision with the stored revision.
5. Check for overlaps against all stored bookings for that resource, including bookings the browser has not loaded.
6. Save the booking and its receipt, then commit.

[SQLite allows one write transaction at a time](https://www.sqlite.org/lang_transaction.html). Starting it before the check prevents two writers from both approving the same interval. If you use another database, choose the constraint, locking or transaction isolation that provides the same guarantee.

The sample endpoint supports creating, editing, moving and resizing one booking at a time. It rejects bulk requests and unknown resources, and assigns the next revision itself.

## Connect acceptance and rejection to the timeline

The app sends saves through `remote.commands`. The endpoint returns the operation ID, result, new revision and saved booking:

```ts
// Example accepted response from this application's endpoint.
{
  operationId: 'the-submitted-operation-id',
  status: 'accepted',
  revision: '2',
  changes: {
    event: {
      id: 'workshop', resourceId: 'room-a', title: 'Customer workshop',
      startDateTime: '2026-06-08T11:00:00.000Z',
      endDateTime: '2026-06-08T13:00:00.000Z',
      metadata: { revision: '2' },
    },
  },
}
```

Scheduler shows pending changes and rolls back a rejected edit. The application supplies the HTTP calls and retrieves receipts. If a response is lost, the server may already have saved the booking: look up the receipt before treating that slot as available again. The [scheduler API and recovery tutorial](/blog/javascript-scheduler-api-optimistic-updates) walks through that client flow.

## Test two bookings for the same room

Run `pnpm test` to submit overlapping reservations through two HTTP clients at the same time. The expected result is **one accepted receipt, one rejected receipt and one stored reservation**. The tests also cover adjacent bookings, maintenance, closed hours, stale revisions, saved receipts and a response lost after the booking was committed.

For a manual check, open two tabs, create different bookings for the same free Room B interval, and reload both. Only the server-accepted reservation should remain. A browser's overlap rules only know the records it has loaded.

The local app uses one company's data and has no login. Before deployment, add authentication and check which resources each user may book. Keep bookings and receipts scoped to that company. The example uses UTC; for a real office calendar, choose its named time zone and define what happens when daylight-saving changes shorten or extend a day.

For more booking views, explore the [RevoGrid Scheduler demos](/demo/event-scheduler) and [remote saving documentation](https://pro.rv-grid.com/guides/event-scheduler/server-side/mutations/). If you are scheduling people rather than reserving rooms, the [React employee shift planner](/blog/react-employee-shift-planner) adds staffing coverage and time-off checks.
