---
title: Gantt Chart for Resource Planning and Capacity
description: Plan people, crews, rooms, machines, and equipment with a Gantt chart that connects tasks, assignments, calendars, workload, dependencies, and capacity context.
outline: deep
image: /img/gantt-use-cases/resource-planning.webp?v=20260808-polished
imageAlt: Real RevoGrid Gantt resource-planning view with assigned people, shared facilities, allocation percentages, dependencies, milestones, and visible overloads
head:
  - - meta
    - name: keywords
      content: resource planning Gantt, capacity planning Gantt, resource allocation chart, team workload scheduling, equipment scheduling Gantt
faq:
  items:
    - q: What resources can a Gantt plan?
      a: A resource can represent a person, team, crew, room, machine, vehicle, production line, or other constrained capacity.
    - q: What is the difference between resource planning and resource scheduling?
      a: Resource planning evaluates demand and capacity across work, while resource scheduling assigns specific work to time and resources under calendars and constraints.
---

<script setup lang="ts">
import showcaseDataUrl from '../revogrid-demos/pro-advanced-gantt/src/use-cases/resource-planning/resource-planning.data.ts?url&no-inline'
import GanttClusterCta from './GanttClusterCta.vue'
import GanttUseCaseMedia from './GanttUseCaseMedia.vue'
</script>

# Gantt Chart for Resource Planning

Resource planning starts with a human question: can the people, rooms, machines, crews, or equipment behind the dates realistically support the plan? The goal is to make pressure visible early enough for a useful conversation—not to turn a capacity warning into a judgment about someone's performance.

<GanttUseCaseMedia
  slug="resource-planning"
  alt="Real RevoGrid Gantt resource-planning view with assigned people, shared facilities, allocation percentages, dependencies, milestones, and visible overloads"
  caption="Captured from the production-shaped Pace Capacity example: work, assignments, and timing expose a 150% architect allocation and 175% shared-lab load early enough for a human planning conversation."
  live-href="https://gantt.rv-grid.com/?use-case=industry-resource-planning"
/>

## Find two reservations for the same test lab

Product validation and client validation reserve the same facility. Keep one resource ID for the lab so the planner can see competing reservations when the dates overlap.

On a grid configured with the [Gantt plugin](/demo/gantt), the relevant bindings are shown below.

```ts
grid.ganttAssignments = [
  { id: 'resource-a-product-lab', taskId: 'product-lab-validation',
    resourceId: 'test-lab-a', allocationUnits: 1,
    responsibility: 'Reserved validation facility' },
  { id: 'resource-a-client-lab', taskId: 'client-lab-validation',
    resourceId: 'test-lab-a', allocationUnits: 0.75,
    responsibility: 'Reserved validation facility' },
]
```

::: details Framework source for the resource planning showcase
::: code-group

<<< @/revogrid-demos/pro-advanced-gantt/src/use-cases/resource-planning/resource-planning.vue [Vue]

<<< @/revogrid-demos/pro-advanced-gantt/src/use-cases/resource-planning/resource-planning.react.tsx [React]

<<< @/revogrid-demos/pro-advanced-gantt/src/use-cases/resource-planning/resource-planning.angular.ts [Angular]

<<< @/revogrid-demos/pro-advanced-gantt/src/use-cases/resource-planning/resource-planning.ts [TypeScript]

:::
:::

<a :href="showcaseDataUrl" download="resource-planning.data.ts">Download the task data and column definitions</a> used by all four frameworks.

<GanttClusterCta />

## Connect tasks, assignments, and capacity

A useful model separates the task from the resource and the assignment between them. That lets one task have multiple assignees, one resource contribute across tasks, and the application attach units, cost, role, or allocation metadata to the relationship. It also keeps the conversation specific: the plan can show that an assignment overlaps another commitment without labeling the person as the problem.

RevoGrid Gantt supports resources and assignments alongside tasks, calendars, dependencies, resource-planning views, capacity display, and over-allocation diagnostics. Product teams can place assignment fields and workload context in the same editable grid used for the schedule, while the host application keeps ownership of approval, staffing, and communication workflows.

Typical applications include:

- professional-services staffing and utilization;
- construction crews and subcontractors;
- rooms, labs, or equipment booking;
- machine and production-line allocation;
- field-service teams and vehicles;
- portfolio capacity across product or engineering teams.

Use Gantt when task hierarchy, duration, dependencies, and delivery impact lead the workflow. When the primary interaction is assigning people, rooms, equipment, or crews into calendar time slots, compare the [JavaScript Scheduler and resource timeline](/jsscheduler) instead.

## Worked example: find and resolve a capacity conflict

In the Pace Capacity demo, the solution architect and Test Lab A each have 100% capacity. For each period when assignments overlap, add their allocation units and divide by the resource’s capacity. The excess is the amount the planner needs to reassign, reschedule, or cover with additional capacity.

| Resource | Overlapping work | Load against capacity | One way to resolve it |
| --- | --- | --- | --- |
| Solution architect | Atlas blueprint at 100% and Northstar solution design at 50%, August 24–September 4 | `(100% + 50%) ÷ 100% = 150%`, or 50 percentage points over capacity | Delegate the Northstar design work that can be handled by another qualified architect. |
| Test Lab A | Atlas release validation at 100% and Northstar integration validation at 75%, September 28–October 2 | `(100% + 75%) ÷ 100% = 175%`, or 75 percentage points over capacity | Keep the Atlas window and move the Northstar booking to a free window or another suitable lab. |

Open the [live Pace Capacity plan](https://gantt.rv-grid.com/?use-case=industry-resource-planning) and find the highlighted load in each resource row. Before saving a change, check the resource calendar, task dependencies, release readiness, and the customer handoff date.

## Capacity is more than a colored warning

Define the unit of capacity, working calendar, part-time availability, assignment demand, and what an overload means before showing a percentage. A 100% label might mean a full working calendar, the share available to project work, a crew's shift, or a machine's usable time. Without that shared definition, a precise-looking warning can create blame instead of clarity.

Keep the product boundary explicit:

- **Warn:** show the conflicting dates, assignments, and capacity assumption without changing the plan.
- **Suggest:** offer understandable options—move work, change allocation, add capacity, or accept the risk—while leaving the decision with an authorized person.
- **Auto-level:** move eligible work according to configured rules. RevoGrid Gantt supports off, warning, and automatic resource-leveling modes, but automatic leveling can change task dates, downstream dependencies, and the critical path. Treat it as an opt-in scheduling policy with a reviewable result and a clear recovery or approval path in the surrounding product.

The best default depends on the work. A planning team may welcome a suggested move; a construction crew, regulated lab, or customer commitment may require an explicit approval before any date changes.

For an implementation-focused explanation, read [Gantt resource scheduling](/gantt/resource-scheduling). For calendar-first shifts, bookings, and appointments, see the [JavaScript Scheduler](/jsscheduler). For manufacturing-specific boundaries, see [manufacturing Gantt](/gantt/manufacturing-gantt).

## Evaluate with real allocation patterns

Synthetic “one person per task” data misses the difficult cases. Test shared resources, overlapping assignments, different calendars, part-time capacity, locked tasks, deadlines, and summary projects. Include the real exceptions people negotiate every week: leave, support rotations, maintenance windows, partial availability, and work that cannot move. Measure both scheduling calculations and whether someone can understand a conflict, see its effect, and discuss a responsible next step without reading every row.

The [main Gantt page](/gantt) links to the live resource-planning demo, current Pro Advanced pricing, and the publicly installable 30-day trial.

## Resource planning FAQ

### What resources can a Gantt plan?

Resources can represent people or non-human capacity such as crews, machines, rooms, vehicles, and production lines.

### Resource planning versus resource scheduling?

Planning compares demand with available capacity and helps people explore trade-offs; scheduling commits work to specific times and resources under calendars, dependencies, and constraints.
