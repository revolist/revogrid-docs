---
title: "JavaScript Gantt Resource Leveling for Overallocated Tasks"
description: 'Resolve resource overallocation in a JavaScript Gantt chart with RevoGrid. Try resource planning, then build React controls for priorities and automatic leveling.'
excerpt: 'Two tasks need the same engineer on the same day. See the conflict, choose which work can move, and review the revised schedule in RevoGrid Gantt.'
cardTitle: 'Resolve Gantt resource overallocation'
image: /blog/product-screenshots/javascript-gantt-resource-leveling.jpg
imageAlt: 'RevoGrid Gantt resource load view highlighting Sam’s overallocation on Monday and Tuesday, July 13–14.'
socialImage: /blog/product-screenshots/javascript-gantt-resource-leveling.jpg
outline: deep
date: 2026-12-02
publicationOrder: 5
dateModified: 2026-12-08
author: RevoGrid Team
category: Gantt
tags:
  - Gantt
  - Resources
  - Scheduling
  - React
head:
  - - link
    - rel: canonical
      href: https://rv-grid.com/blog/javascript-gantt-resource-leveling
  - - meta
    - property: og:type
      content: article
  - - meta
    - property: og:url
      content: https://rv-grid.com/blog/javascript-gantt-resource-leveling
---

<script setup>
import ResourceLevelingDemo from './javascript-gantt-resource-leveling/ResourceLevelingDemo.vue';
</script>

# Resolve overallocated tasks with JavaScript Gantt resource leveling

Sam is scheduled to commission a machine and write handover notes on the same two days. Both tasks need all of Sam's time. Their dates look reasonable on separate rows, but together they require twice the capacity available.

::: info Note
Resource leveling resolves this kind of overallocation by moving work to a time when the resource is free. [RevoGrid Gantt](/gantt) can report the conflict or delay eligible tasks automatically, using task priority and protection rules to decide what moves. This React example shows both modes and the resulting dates.
:::

![RevoGrid Gantt resource load view highlighting Sam’s overallocation on Monday and Tuesday, July 13–14.](/blog/product-screenshots/javascript-gantt-resource-leveling.jpg)

*The resource load view highlights July 13–14, when Sam’s two assignments total 200% of available capacity.*

## Try resource leveling in this article

This example runs the same React component as the companion app, directly in the page. It starts with both tasks assigned to Sam on July 13–14:

1. Leave **Auto-level** off and check the allocation warnings beneath the grid.
2. Turn on **Auto-level**. The handover notes move to July 15–16; commissioning stays on July 13–14.
3. Select **Protect handover notes**. The notes keep their original dates, so commissioning moves instead.
4. Select **Resources** to compare Sam's assignments with capacity, or **Tasks** to return to the schedule.

<ResourceLevelingDemo />

The table beneath the timeline uses the same public scheduling engine to show calculated dates and leveling delays. These changes stay in this browser session; the example does not save a project.

[Explore the larger resource planning demo](https://demo.rv-grid.com/gantt-resource-planning/react) · [Resource leveling API guide](https://pro.rv-grid.com/guides/gantt/scheduling/leveling/)

Try the [interactive Resource Gantt Chart](/gantt/resource-planning#interactive-resource-planner) to compare automatic leveling with moving a booking or reassigning it to a second lab.

## Run the two-task React example

The [companion app](https://github.com/revolist/revogrid-docs/tree/main/examples/gantt-workflows) contains this same component and fixture, plus a working-calendar example. It uses pinned Gantt and Pro trial packages:

```sh
git clone https://github.com/revolist/revogrid-docs.git
cd revogrid-docs/examples/gantt-workflows
npm ci
npm run dev
```

Open the address printed by Vite and choose **Resource leveling**. The **Verify expected dates** button checks the documented scheduling results. The trial is intended for evaluation; see [trial limitations](/trial) when assessing its bundle size or startup time.

## Set up two tasks that need the same engineer

Sam has `allocationCapacity: 100`. Both assignments request `allocationUnits: 100`. Each task requires 16 hours, or two eight-hour working days, starting Monday, July 13, 2026. There are no dependencies and no holidays in this sample.

| Task                 | Priority | Initial dates | Sam's allocation |
| -------------------- | -------: | ------------- | ---------------: |
| Commission machine   |      900 | July 13–14    |             100% |
| Write handover notes |      100 | July 13–14    |             100% |

The two assignments require 200% of Sam's 100% capacity on both dates. Dependencies describe the order of work. Capacity adds a different question: can the assigned person or machine do that work at the proposed time?

The sample uses `ProjectSnapshot`, whose numeric task `duration` values are in **hours**. Each task has a duration of 16, which the standard calendar turns into two working days.

<<< @/examples/gantt-workflows/src/projects.ts#leveling-project

The helper functions and Monday–Friday calendar are in the companion's `projects.ts`. Each assignment has its own ID and points to a task ID and resource ID. Keeping these relationships separate from display names lets you rename Sam without losing the assignments.

## Report the conflict before changing dates

Start with warning mode:

```ts
const scheduling = {
  excludeHolidaysFromDuration: true,
  resourceLeveling: 'warn' as const,
};
```

Pass this object as `gantt.scheduling`. Warning mode reports `resource-overallocation` without moving tasks to resolve it. The example's table calls `createSchedulerEngine().recalculate(project, scheduling)` to show the calculated dates and conflict counts beneath the timeline.

Handle `issues` and `conflicts` separately in your interface. An issue such as a missing resource reference needs a data correction. An overallocation conflict needs a scheduling decision. Later, `resource-leveling-adjustment` will explain a task move; it does not mean that task is still overallocated.

See the exact data contracts in [resources and assignments](https://pro.rv-grid.com/guides/gantt/resources/resources-and-assignments/).

## Turn on automatic leveling

```ts
import { createSchedulerEngine } from '@revolist/gantt';

const result = createSchedulerEngine().recalculate(project, {
  excludeHolidaysFromDuration: true,
  resourceLeveling: 'auto',
  resourceLevelingWithinSlack: false,
});

const unresolved = result.conflicts.filter(
  (conflict) => conflict.code === 'resource-overallocation',
);
```

The same options work through the grid's `gantt.scheduling` configuration. In this example, **Auto-level** produces:

| Task                 | Before     | After      | Why                                            |
| -------------------- | ---------- | ---------- | ---------------------------------------------- |
| Commission machine   | July 13–14 | July 13–14 | Priority 900 is considered before priority 100 |
| Write handover notes | July 13–14 | July 15–16 | It moves beyond the occupied interval          |

Sam now has one assignment per working day. The lower-priority task receives a `resource-leveling-adjustment` diagnostic and a two-calendar-day `levelingDelayDays` value. The duration of each task remains two working days.

This setting allows the project finish to move. If the finish date has to stay fixed, try `resourceLevelingWithinSlack: true`: movement is limited to the task's calculated slack before leveling. An overload remains when there is too little slack to make room, so check the returned conflicts in either mode.

## Protect a task without raising its priority

Set `canLevel: false` when a task must stay fixed for resource leveling. In the example, select **Protect handover notes** while automatic leveling is enabled.

| Task                 | Result with notes protected |
| -------------------- | --------------------------- |
| Write handover notes | July 13–14                  |
| Commission machine   | July 15–16                  |

Protected tasks reserve their dates before the engine applies priority ordering. Raising Commission's priority therefore won't move the protected notes task. Use `canLevel` for this scheduling policy and `locked` for control over task editing.

Automatic leveling also excludes manual tasks, summary tasks, inactive tasks, tasks carrying actual start/finish dates, and tasks with `must-start-on` or `must-finish-on` constraints. These exclusions can leave an overload unresolved. The [leveling guide](https://pro.rv-grid.com/guides/gantt/scheduling/leveling/) lists the supported controls.

## Show capacity and explain the change

Selecting **Resources** in the companion configures the resource view:

```ts
const resourcePlanning = {
  enabled: true,
  loadGranularity: 'day' as const,
  capacityDisplay: 'line' as const,
  overAllocationDisplay: 'highlight' as const,
};
```

The grid then shows resource rows with allocation against capacity. The underlying assignments stay the same. Keep a way back to the task view so a planner can identify the work behind each occupied period.

If a planner needs to approve date changes, retain the original snapshot and compare it with the calculated result. Show which tasks moved, their previous and proposed dates, and the reason for each move. Save the accepted result with a project revision check; if another planner has changed the assignments, reload and recalculate first.

The complete [Leveling.tsx component](https://github.com/revolist/revogrid-docs/blob/main/examples/gantt-workflows/src/Leveling.tsx) shows how the controls, calculated results, and RevoGrid React wrapper fit together. Its changes stay in memory, leaving the save workflow to your app.

## When automatic leveling cannot resolve an overload

The current engine resolves conflicts by delaying eligible tasks. It does not split tasks automatically, add people, reduce assignment units, or search for the shortest possible portfolio schedule. Automatic shifts apply when scheduling forward from the project start; project-finish scheduling reports resource warnings only.

This leveling pass uses allocation by date. For bookings with precise start and end times, use a [Scheduler resource-booking workflow](/blog/react-resource-booking-calendar) and validate overlaps on the server.

After leveling, review remaining allocation warnings and the effect on dependencies, deadlines, and the project finish. Moving a task that uses several resources can solve one person's overload while changing the dates of work elsewhere in the plan.

For availability that varies by weekday or holiday, continue with the [working-calendar tutorial](/blog/javascript-gantt-working-calendars). If your plan starts in Microsoft Project, check the [import mapping](/blog/react-gantt-microsoft-project-import) and supply the resource assignments separately before leveling.
