---
title: "React Employee Shift Planner with Live Staffing Coverage"
description: 'Build a React employee shift planner with RevoGrid Scheduler. Try the live roster, find understaffed hours, block time off, and create recurring shifts.'
excerpt: 'Two people work Tuesday, but only one stays past lunch. Change a shift in the live React planner and see which hours still need cover.'
cardTitle: 'React employee shifts and coverage gaps'
image: /blog/tutorial-covers/react-employee-shift-planner.webp
imageAlt: "Tuesday support roster showing Bruno on duty until 17:00, Clara finishing at 13:00, and one person missing in the afternoon."
socialImage: /blog/tutorial-covers/react-employee-shift-planner.webp
outline: deep
date: 2026-11-30
dateModified: 2026-12-09
publicationOrder: 7
author: RevoGrid Team
category: Scheduler
tags:
  - Scheduler
  - React
  - Shift Planning
  - Resource Planning
head:
  - - link
    - rel: canonical
      href: https://rv-grid.com/blog/react-employee-shift-planner
  - - meta
    - property: og:type
      content: article
  - - meta
    - property: og:description
      content: 'Change a shift in a live React roster to find a staffing gap. See how to model time off, count confirmed employees, and schedule weekly shifts.'
  - - meta
    - property: og:url
      content: https://rv-grid.com/blog/react-employee-shift-planner
---

<script setup>
import ShiftPlannerDemo from './react-employee-shift-planner/ShiftPlannerDemo.vue'
</script>

# Build a React employee shift planner that finds coverage gaps

The support desk needs two people on Tuesday from 09:00 to 17:00. Bruno works all day, Clara finishes at 13:00, and Ana has the day off. There are two names on the roster. Who covers the phones after lunch?

## Try the Tuesday shift planner

Change Clara’s finish time to **15:00**. The late shift is now short for two hours. Choose **17:00** to cover the full day, or **12:30** to see how a half-hour change shows up in the count. The planner uses [RevoGrid Scheduler](/jsscheduler) and keeps your changes in this tab.

<ClientOnly>
  <ShiftPlannerDemo />
</ClientOnly>

With Clara’s original 13:00 finish, the team has eight hours of demand for two people, or 16 person-hours. Bruno supplies eight and Clara supplies four. Those four missing person-hours all fall in the afternoon. Adding another person to the morning shift would leave the desk just as short after lunch.

## Model employees, shifts and demand independently

Give each employee a stable resource ID. Store the role and capacity on the resource, the hours on the shift, and the staffing target in its own record. That way, extending Clara’s shift changes the assignment while the desk still needs two people.

```ts
const employees = [
  { id: 'ana', name: 'Ana', role: 'support', group: 'Service', capacity: 1 },
  {
    id: 'bruno',
    name: 'Bruno',
    role: 'support',
    group: 'Service',
    capacity: 1,
  },
  {
    id: 'clara',
    name: 'Clara',
    role: 'support',
    group: 'Service',
    capacity: 1,
  },
];

const staffingDemand = [
  {
    id: 'tuesday-support',
    label: 'Tuesday support',
    role: 'support',
    required: 2,
    startDateTime: '2026-06-09T09:00:00.000Z',
    endDateTime: '2026-06-09T17:00:00.000Z',
  },
];
```

The `source` array contains shifts. A shift links to an employee through `resourceId`, has explicit start/end instants, and can carry `type: 'shift'` and `status: 'confirmed'`. An open shift can appear on the roster while a manager looks for someone to take it. Count it toward coverage once a qualified employee accepts it.

The [Scheduler API](https://pro.rv-grid.com/api/event-scheduler/) also supports assignment sidecars when your backend stores event-to-resource links separately. This tutorial uses direct `resourceId` fields to keep one-person shift ownership visible.

## Block assignments during time off

The team normally works 09:00–17:00 on weekdays. Ana's leave is a resource-specific unavailable interval:

```ts
const timeOff = {
  id: 'ana-time-off',
  resourceId: 'ana',
  kind: 'holiday',
  title: 'Ana: approved time off',
  startDateTime: '2026-06-09T00:00:00.000Z',
  endDateTime: '2026-06-10T00:00:00.000Z',
};
```

Pass the working and leave records through `eventSchedulerAvailability`, then make `overlap`, `outside-availability` and `blocked-time` error rules. Creating or moving a shift into Ana's leave fails before the event is accepted.

For ongoing schedules, use a recurring [working calendar](https://pro.rv-grid.com/guides/event-scheduler/scheduling-rules/calendars/) as the baseline and dated [availability exceptions](https://pro.rv-grid.com/guides/event-scheduler/scheduling-rules/availability/) for leave, training and temporary hours. When a resource has dated working availability, Scheduler uses those hours before falling back to the calendar. The conflict rules enforce the hours even if someone creates the shift from a template.

## Calculate coverage at the boundaries where staffing changes

Scheduler counts each matching resource once if one of its event segments overlaps the requirement. Ask about the entire day in one interval and both Bruno and Clara qualify. Ask about 13:00–17:00 on its own and only Bruno qualifies.

The example's application helper `splitDemand` splits the demand at every shift start and end. Inside each resulting interval the active set of employees is constant. The input demand remains 09:00–17:00; the derived requirements become 09:00–13:00 and 13:00–17:00.

```ts
const requirements = useMemo(
  () => splitDemand(staffingDemand, events),
  [events],
);
```

The [interval helper](https://github.com/revolist/revogrid-docs/blob/main/examples/scheduler-workflows/shared/coverage.ts) sorts the boundaries and pairs each one with the next. Treat each interval as open at its end. At 13:00 Clara’s morning shift ends and a colleague could take over without either overlap or a gap. Recompute the boundaries after every accepted change. For an unpaid lunch, pass two working segments, one before lunch and one after. A break drawn over a continuous shift would still leave the employee in the count.

Configure the built-in coverage calculation to count confirmed shifts only:

```ts
import type { EventSchedulerConfig } from '@revolist/scheduler';

const coverage: EventSchedulerConfig['coverage'] = {
  enabled: true,
  countEvent: ({ event }) =>
    event.type === 'shift' && event.status === 'confirmed',
};
```

`false` excludes an event. Returning `true` uses the matched resource's capacity; all three people have capacity one. Requirement `role` and `group` fields select matching resources, and `resourceMatchesRequirement` can add your application's qualification checks.

A cancelled support shift still has a role and a time range. Filtering by status keeps it out of the count. Use the same unit on both sides of the comparison. Here each employee contributes one person and the desk requires two.

## Bind the React planner and keep accepted changes

The full weekly planner mounts Scheduler once with `const plugins = [EventSchedulerPlugin]`. React owns the shift list and passes the derived requirements to the grid.

```tsx
<RevoGrid
  ref={grid}
  plugins={plugins}
  columns={columns}
  source={events}
  eventScheduler={config}
  eventSchedulerResources={employees}
  eventSchedulerAvailability={shiftAvailability}
  eventSchedulerTemplates={templates}
  eventSchedulerCoverageRequirements={requirements}
  onAftergridinit={() => void connect()}
/>
```

It listens for accepted `event-scheduler-event-created`, `event-scheduler-event-changed` and `event-scheduler-event-deleted` events, then replaces React state with a copy of `event.detail.events`. The new array triggers the render that recalculates the intervals. If Scheduler rejects an edit, keep the previous shift list.

The **Inspect coverage** control reads `scheduler.getProjection()?.coverageResults`. Each row supplies `required`, `assigned`, `missing`, `surplus`, resource IDs and event IDs. Use those results for a review panel or export through the documented [coverage export](https://pro.rv-grid.com/guides/event-scheduler/export/).

For a daily shortage report, multiply each interval’s missing count by its duration in hours, then sum the products. This gives the same answer whether the afternoon appears as one four-hour interval or eight half-hour intervals.

## Create repeated shifts from a template

Ana usually covers the opening shift on Monday, Wednesday and Friday. Define a template named `morning` with a duration of 240 minutes, type `shift` and status `confirmed`. Apply it to her resource for three occurrences.

```ts
scheduler.createRecurringEvents({
  templateId: 'morning',
  resourceId: 'ana',
  startDateTime: '2026-06-08T09:00:00.000Z',
  recurrence: {
    frequency: 'weekly',
    weekdays: [1, 3, 5],
    count: 3,
  },
  seriesId: 'ana-mornings',
});
```

The result is three 09:00–13:00 shifts on Monday, Wednesday and Friday. Tuesday is deliberately excluded. The [template and recurrence helpers](https://pro.rv-grid.com/guides/event-scheduler/templates-recurrence/) use the same permission and validation flow as interactive editing. They create events with recurrence metadata; the application still decides how to present series edits, exceptions and durable storage. The documented recurrence rule supports daily and weekly patterns, not an unrestricted calendar recurrence language.

## Run the full React example

The [React planner source](https://github.com/revolist/revogrid-docs/tree/main/examples/scheduler-workflows) includes the weekly timeline, recurring shifts and leave validation. Run it with Node 24.13 or later.

```sh
git clone https://github.com/revolist/revogrid-docs.git
cd revogrid-docs/examples/scheduler-workflows
pnpm install --ignore-scripts
pnpm dev
```

Open `http://127.0.0.1:49313/?example=shifts`. Select **Try Ana during time off** to see leave validation reject a shift. **Add Ana’s Mon/Wed/Fri template** creates her three mornings. **Inspect coverage** still shows Tuesday’s afternoon gap because none of those new shifts overlaps it.

## Share a roster between managers

::: info Note
The example keeps shifts in React memory. For a shared roster, save accepted changes to your scheduling service and check leave, qualifications and overlaps again before committing. A second manager may have assigned the same employee since the first manager opened the planner. The [Scheduler API guide](/blog/javascript-scheduler-api-optimistic-updates) walks through saving an edit, handling a rejection and recovering a lost response.
:::

The examples use UTC throughout. For a desk that promises coverage from 09:00 *local time* every Tuesday, keep the desk’s time zone with the recurring rule. Resolve each occurrence in that zone before comparing shifts and demand. Test a week on either side of a daylight-saving change so the opening shift still starts at 09:00 for the team.
