---
title: 'Resource Leveling in a JavaScript Gantt: Resolve Overallocated Tasks'
description: 'Resolve competing resource assignments with RevoGrid Gantt. Build a React example with capacity, priority, protected tasks, and delay-based leveling.'
excerpt: 'Two valid task dates can still produce an impossible resource plan. Make the conflict visible, calculate a proposed schedule, and inspect what moved.'
cardTitle: 'Resolve resource overallocation'
image: /blog/gantt-resource.png
imageAlt: 'RevoGrid Gantt resource planning view.'
socialImage: /blog/gantt-resource.png
outline: deep
date: 2026-12-06
publicationOrder: 5
dateModified: 2026-12-06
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

# Resource Leveling in a JavaScript Gantt: Resolve Overallocated Tasks

[RevoGrid Gantt](/gantt) can detect resource overallocation and delay eligible tasks until capacity becomes available. Its automatic leveling is deterministic: fixed tasks are considered first, followed by higher-priority tasks. This tutorial builds a small React plan where one engineer is assigned to two tasks at the same time, then shows exactly which dates change.

Leveling changes the proposed project schedule. Your application still decides who may accept that proposal and how to save it. The engine does not reserve a person in your company's other projects or coordinate concurrent writes to a database.

## Run the example

The [complete React example](https://github.com/revolist/revogrid-docs/tree/main/examples/gantt-workflows) pins RevoGrid core and its React wrapper to `4.32.5`, Gantt and Pro trial packages to `4.5.2`, and React to `19.2.7`.

```sh
git clone https://github.com/revolist/revogrid-docs.git
cd revogrid-docs/examples/gantt-workflows
npm ci
npm run dev
```

Open the address printed by Vite and choose **Resource leveling**. **Verify expected dates** executes the public scheduling engine against the fixture, including the protected-task case. The trial is an evaluation build; see [trial limitations](/trial) before using its bundle size or startup time as production measurements.

For a larger editable project, open the [resource planning demo](https://demo.rv-grid.com/gantt-resource-planning/react) and the [resource leveling documentation](https://pro.rv-grid.com/guides/gantt/scheduling/leveling/).

## Start with a conflict you can calculate

Sam has `allocationCapacity: 100`. Both assignments request `allocationUnits: 100`. Each task requires 16 hours, or two eight-hour working days, starting Monday, July 13, 2026. There are no dependencies and no holidays in this fixture.

| Task                 | Priority | Initial dates | Sam's allocation |
| -------------------- | -------: | ------------- | ---------------: |
| Commission machine   |      900 | July 13–14    |             100% |
| Write handover notes |      100 | July 13–14    |             100% |

The two assignments require 200% of Sam's 100% capacity on both dates. A dependency-valid project can therefore still be impossible to staff. Dependencies describe the order of work; resource capacity describes whether the people or equipment can perform it.

The fixture uses the public `ProjectSnapshot` shape. Its numeric task `duration` values are canonical **hours**. Use explicit units when accepting user input; avoid interpreting the same bare number as hours in one layer and days in another.

<<< @/examples/gantt-workflows/src/projects.ts#leveling-project

The helper functions and the standard Monday–Friday calendar are included in the companion's `projects.ts`. Assignments have their own stable IDs and reference task and resource IDs. A resource name is display data and should not be used as the relationship key.

## Report the conflict before changing dates

Start with warning mode:

```ts
const scheduling = {
  excludeHolidaysFromDuration: true,
  resourceLeveling: 'warn' as const,
};
```

Pass this object as `gantt.scheduling`. Warning mode leaves the authored dates in place and reports `resource-overallocation` conflicts. The example's table also calls `createSchedulerEngine().recalculate(project, scheduling)`, so the proposed dates and diagnostic codes are visible independently of the timeline.

Keep invalid-data `issues` separate from scheduling `conflicts`. A missing resource reference is a malformed plan. Two valid assignments exceeding capacity are a scheduling conflict. A `resource-leveling-adjustment` is an explanation of a change, rather than evidence that the final plan remains overallocated.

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

`createSchedulerEngine` is exported by `@revolist/gantt`. The same options work through the grid's `gantt.scheduling` configuration. For the fixture, enabling **Auto-level** produces:

| Task                 | Before     | After      | Why                                            |
| -------------------- | ---------- | ---------- | ---------------------------------------------- |
| Commission machine   | July 13–14 | July 13–14 | Priority 900 is considered before priority 100 |
| Write handover notes | July 13–14 | July 15–16 | It moves beyond the occupied interval          |

Sam now has one assignment per working day. The lower-priority task receives a `resource-leveling-adjustment` diagnostic and a two-calendar-day `levelingDelayDays` value. The duration of each task remains two working days.

This example deliberately allows the project finish to move. With `resourceLevelingWithinSlack: true`, the engine limits movement to the task's calculated slack before leveling. A conflict can remain when that slack is insufficient. Inspect the result instead of treating the option as a promise to solve every overload.

## Protect a task without raising its priority

Set `canLevel: false` when a task must stay fixed for resource leveling. In the example, select **Protect handover notes** while automatic leveling is enabled.

| Task                 | Result with notes protected |
| -------------------- | --------------------------- |
| Write handover notes | July 13–14                  |
| Commission machine   | July 15–16                  |

The fixed task is placed before the priority ordering. Raising Commission's priority does not override the protection. `canLevel: false` controls the leveling pass; it is different from `locked`, which controls packaged task editing.

Automatic leveling also excludes manual tasks, summary tasks, inactive tasks, tasks carrying actual start/finish dates, and tasks with `must-start-on` or `must-finish-on` constraints. These exclusions can leave an overload unresolved. The [leveling guide](https://pro.rv-grid.com/guides/gantt/scheduling/leveling/) lists the supported controls.

## Show capacity and explain the change

The **Show resource load** switch uses the Gantt resource-planning projection:

```ts
const resourcePlanning = {
  enabled: true,
  loadGranularity: 'day' as const,
  capacityDisplay: 'line' as const,
  overAllocationDisplay: 'highlight' as const,
};
```

The projection switches the grid to resource rows and displays allocation against capacity. It does not create assignments or change capacity. Keep the task view available so users can inspect which task caused a load segment.

For an approval workflow, keep the original snapshot, calculate the candidate, and show a table of changed task IDs, dates, and diagnostic messages. Persist the complete accepted change with a server revision check. If another planner changed the project, reload and recalculate before accepting it; otherwise a correct local calculation may overwrite a newer assignment.

The [React component](https://github.com/revolist/revogrid-docs/blob/main/examples/gantt-workflows/src/Leveling.tsx) keeps scenario inputs stable between renders and changes them only when the user chooses a policy. It uses ordinary React rendering and the RevoGrid React wrapper.

## Know when delay-based leveling is insufficient

The current engine delays tasks; it does not split a task automatically, add people, reduce assignment units, or optimize the whole portfolio for minimum finish date. Automatic shifts apply to forward scheduling from the project start. Project-finish scheduling remains warning-only for resource leveling.

Resource load and this leveling pass use date-level allocation. Do not use the example as a minute-by-minute room-reservation lock. For resource reservations, use a Scheduler workflow with authoritative overlap validation on the server.

After leveling, check remaining allocation warnings, dependencies, constraints, deadlines, and the project finish. A task may have several resources, and moving it can affect its successors. A successful calculation and a visually separated pair of bars are not sufficient acceptance criteria for a larger plan.

Use the [working-calendar tutorial](/blog/javascript-gantt-working-calendars) when staff availability differs by weekday or holiday. If the starting plan comes from Microsoft Project, review [import conversion limits](/blog/react-gantt-microsoft-project-import) before relying on imported resource data. The [Gantt scheduling overview](https://pro.rv-grid.com/guides/gantt/scheduling/overview/) connects these policies to the full scheduling model.
