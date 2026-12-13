---
title: "JavaScript Gantt Working Calendars: Split Shifts and Holidays"
description: 'Try a JavaScript Gantt working calendar. Split Monday around lunch, close Tuesday for a holiday, and see how a seven-hour task moves to Wednesday.'
excerpt: 'A seven-hour task can cross lunch, a short Monday, and a holiday. Model working time explicitly and verify the resulting finish.'
cardTitle: 'Schedule around working calendars'
image: /blog/tutorial-covers/javascript-gantt-working-calendars.webp
imageAlt: "The working calendar editor shows the Support team’s hours and inherited July schedule."
socialImage: /blog/tutorial-covers/javascript-gantt-working-calendars.webp
outline: deep
date: 2026-11-28
publicationOrder: 9
dateModified: 2026-12-09
author: RevoGrid Team
category: Gantt
tags:
  - Gantt
  - Calendars
  - React
  - Scheduling
head:
  - - link
    - rel: canonical
      href: https://rv-grid.com/blog/javascript-gantt-working-calendars
  - - meta
    - property: og:type
      content: article
  - - meta
    - property: og:url
      content: https://rv-grid.com/blog/javascript-gantt-working-calendars
---

<script setup>
import WorkingCalendarDemo from './javascript-gantt-working-calendars/WorkingCalendarDemo.vue'
</script>

# Schedule split shifts and holidays with JavaScript Gantt working calendars

The support team needs seven hours to review a release. They start at 10:00 on Monday, take an hour for lunch, and leave at 16:00. That leaves two hours for Tuesday morning. Then the office announces a Tuesday closure. What finish time should the project manager give the release team?

In [RevoGrid Gantt](/gantt), the review keeps its seven-hour estimate. A working calendar determines which hours count toward it. The team’s short Monday and the office holiday belong to different calendars, so both rules can apply to the same task.

![The working calendar editor shows the Support team’s hours and inherited July schedule.](/blog/tutorial-covers/javascript-gantt-working-calendars.webp)

## Try the Tuesday closure

The **Support review** row starts on July 13 and finishes on July 14 at 11:00 UTC. Select **Close Tuesday July 14** and read the scheduled finish above the timeline. The last two hours move to Wednesday. Select **Edit working calendars** to inspect the Support team’s Monday hours and the July calendar, or **Restore original calendar** to repeat the change.

<WorkingCalendarDemo />

## Define a base week and a team override

The standard week runs Monday–Friday, with two working intervals: 09:00–12:00 and 13:00–18:00. That is eight working hours, with lunch excluded. The support team inherits this week but works shorter Mondays: 10:00–12:00 and 13:00–16:00.

| Calendar rule              | Standard week            | Support team             |
| -------------------------- | ------------------------ | ------------------------ |
| Tuesday–Friday             | 09:00–12:00, 13:00–18:00 | Inherited                |
| Monday                     | 09:00–12:00, 13:00–18:00 | 10:00–12:00, 13:00–16:00 |
| Saturday–Sunday            | Closed                   | Inherited                |
| Annual December 25 closure | Recurring exception      | Inherited                |

<<< @/examples/gantt-workflows/src/projects.ts#calendar-project

`baseCalendarId` establishes inheritance. A child uses its base working week unless `inheritWorkingWeek: false` requests a local week. `weekdayWorkingHours` changes individual ISO weekdays: Monday is `1`, Sunday is `7`, and an empty interval list closes that weekday.

The Support calendar leaves `workingDays` empty because the base already defines the workweek. Only its Monday hours need an override. Give an independent calendar its own working days before removing its base.

## Schedule a seven-hour task across working intervals

::: info Note
The task has `duration: 7` and `durationUnit: 'hour'`. Numeric durations in a `ProjectSnapshot` are stored in hours. With `hoursPerDay: 8`, eight working hours convert to one day for display. Monday still contributes only the hours the team actually works.
:::

Enable working-time exclusion in the Gantt configuration:

```ts
const gantt = {
  // Keep the project's required id, name, calendar and metadata fields.
  ...project,
  scheduling: { excludeHolidaysFromDuration: true },
};
```

The task starts Monday, July 13, 2026, at 10:00 UTC and uses `calendarId: 'support'`. Its finish is calculated as follows:

| Working interval    | Hours consumed | Hours remaining |
| ------------------- | -------------: | --------------: |
| Monday 10:00–12:00  |              2 |               5 |
| Monday 13:00–16:00  |              3 |               2 |
| Tuesday 09:00–11:00 |              2 |               0 |

The expected finish is **Tuesday, July 14, at 11:00 UTC**. Lunch and the closed interval after Monday 16:00 contribute no working time.

The [duration guide](https://pro.rv-grid.com/guides/gantt/scheduling/durations/) explains storage and display conversions. Changing a day-length conversion is separate from changing `workingHours`; make both changes explicitly when both are intended.

## Add a holiday and inspect the new finish

Click **Close Tuesday July 14**. The button adds that date to the standard calendar's `holidays` and calls the public Gantt method:

```ts
const accepted = ganttPlugin.setCalendars(nextCalendars);

if (!accepted) {
  showMessage('The calendar change was rejected.');
}
```

Here `ganttPlugin` is the installed `GanttPlugin` instance obtained from `grid.getPlugins()`. The complete [React component](https://github.com/revolist/revogrid-docs/blob/main/examples/gantt-workflows/src/Calendars.tsx) includes instance lookup, errors, and the button handlers.

The support calendar inherits the closure. Monday still contributes five hours, Tuesday contributes none, and Wednesday supplies the final two. The task now finishes **Wednesday, July 15, at 11:00 UTC**. No task duration or assignment changed.

`setCalendars` validates the complete calendar collection and referenced calendar IDs. It returns `false` for an invalid change, a read-only project, a broken task/resource reference, or a canceled `gantt-before-calendar-change` event. Accepted changes participate in the Gantt edit/history system; persistence is a separate application concern.

## Use exceptions for replacement hours and recurrence

A `holidays` entry closes a date. An exception can instead replace its working intervals, name the reason, span a range, or recur. The annual closure in the fixture uses:

```ts
{
  id: 'annual-closure',
  name: 'Annual closure',
  startDate: '2026-12-25',
  workingHours: [],
  recurrence: { frequency: 'yearly' },
}
```

For a shortened day, provide the replacement intervals. Recurrence supports daily, weekly, monthly, and yearly frequencies, with an optional positive `interval` and an inclusive `until` date. A matching child exception takes precedence over an inherited exception, so a team can reopen a date that its base calendar closes.

Keep the precedence visible to users. If a holiday appears ineffective, inspect the task's assigned calendar and its matching child exceptions before changing the task duration. Calendar dates are civil `YYYY-MM-DD` dates; interval values belong to that calendar date.

## Open the built-in calendar editor

Register `GanttCalendarEditorPlugin` beside `GanttPlugin`:

```ts
const plugins = [GanttPlugin, GanttCalendarEditorPlugin];

const editor = (await grid.getPlugins()).find(
  (plugin) => plugin instanceof GanttCalendarEditorPlugin,
);

editor?.open({
  selectedCalendarId: 'support',
  referenceDate: '2026-07-13',
});
```

The editor holds a draft. Users can change inheritance, edit weekday intervals, add exceptions, and inspect effective hours in the month preview. **Save changes** validates and applies the collection; **Cancel** or Escape discards the draft.

If the application uses the packaged Gantt toolbar, enable `controls.calendars: true` in `defineGanttToolbar(...)` to expose **View → Working calendars**. The editor plugin must still be registered. Creating a calendar does not automatically assign it to existing tasks or resources: update their `calendarId` deliberately.

Use the cancelable `gantt-before-calendar-change` event for a local permission or review gate. On the backend, validate authorization and the project revision again before persisting a calendar replacement. A client-side canceled event is a UI policy, not a server authorization check.

## Time zones and scheduling boundaries

This fixture uses UTC so that its expected times are unambiguous. For real teams, set the effective calendar's IANA `timeZone` and test dates around daylight-saving transitions. Working intervals are evaluated in that calendar's zone; changing display formatting does not change the scheduling zone or migrate stored task timestamps.

Do not treat date-only tasks and datetime tasks as interchangeable. Date-only values retain civil-date semantics. Intraday scheduling consumes the available working intervals. An elapsed-duration task is another deliberate choice: it ignores working calendars for its continuous duration.

Resource calendars participate in resource-capacity checks, while task calendars govern their scheduling. Do not assume every combination behaves identically to Microsoft Project. The [compatibility guide](https://pro.rv-grid.com/guides/gantt/scheduling/compatibility/) describes the current scope.

If a finish looks wrong, start with the task’s `calendarId`, follow its base calendar, and inspect the effective hours on the dates the task crosses. In this example, a Tuesday finish after the office closure is a reason to check whether the closure reached the Support calendar. A Monday finish points to a different question: did the calculation exclude lunch and the hours after 16:00?

## Run the React example locally

Clone the [companion project](https://github.com/revolist/revogrid-docs/tree/main/examples/gantt-workflows) and start Vite:

```sh
git clone https://github.com/revolist/revogrid-docs.git
cd revogrid-docs/examples/gantt-workflows
npm ci
npm run dev
```

Choose **Working calendars**. **Verify expected dates** checks the two finishes against the scheduling engine. The example uses the pinned trial packages and keeps edits in the browser.

For two tasks that need the same person, [Gantt resource leveling](/blog/javascript-gantt-resource-leveling) explains which assignment can move. When the source is an imported plan, check the [Microsoft Project calendar mapping](/blog/react-gantt-microsoft-project-import) before relying on its finish dates.
