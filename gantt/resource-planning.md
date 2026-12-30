---
title: Resource Gantt Chart for Workload and Capacity Planning
description: Try an interactive resource Gantt chart for workload and capacity planning. Compare assignments across projects, resolve overloads, and download runnable framework examples.
outline: deep
image: /img/gantt-use-cases/resource-planning.webp?v=pace-4133
imageAlt: Pace Capacity heatmap showing people and equipment from September 28 to October 11, with Test Lab A booked at 175% on working days
head:
  - - meta
    - name: keywords
      content: resource Gantt chart, resource planning Gantt, capacity planning Gantt, resource allocation chart, team workload scheduling, equipment scheduling Gantt
faq:
  items:
    - q: What resources can a Gantt plan?
      a: A resource can represent a person, team, crew, room, machine, vehicle, production line, or other constrained capacity.
    - q: What is the difference between resource planning and resource scheduling?
      a: Resource planning evaluates demand and capacity across work, while resource scheduling assigns specific work to time and resources under calendars and constraints.
---

<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import showcaseDataUrl from '../revogrid-demos/pro-advanced-gantt/src/use-cases/resource-planning/resource-planning.data.ts?url&no-inline'
import GanttClusterCta from './GanttClusterCta.vue'
import GanttUseCaseMedia from './GanttUseCaseMedia.vue'

const ResourcePlanner = defineAsyncComponent(() => import('./ResourcePlanner.vue'))
</script>

# Resource Gantt Chart

A resource Gantt chart shows who or what is assigned to work over time. Use it to compare demand with available capacity across projects, see which bookings overlap, and evaluate changes to dates or assignments.

## Interactive resource planner {#interactive-resource-planner}

Atlas reserves Lab A at 100% from September 28 through October 2, 2026. Northstar needs 75% of the same lab from September 29 through October 1. In **Resources**, look at those three overlapping days in **Daily** view. Lab A reaches 175% utilization. Julian Park reviews calibration for Atlas and Noor Hassan coordinates Northstar. Their assignments follow the tasks when you change dates. The workload report below tracks lab hours only.

<ClientOnly>
  <ResourcePlanner />
</ClientOnly>

## Resource planner source {#resource-planner-source}

Use the framework selector in the [interactive resource planner](#interactive-resource-planner) to try the JavaScript, React, Vue, or Angular implementation. Download the matching ZIP from the demo for the complete runnable example. Each version uses the same schedule and a native grid integration.

Unzip the project, keep the included `.npmrc` for the [public Gantt trial](/trial), and run these commands from the project directory with Node.js 22.22.3 or later.

```sh
pnpm install
pnpm dev
```

Open the local URL printed by Vite. Run `pnpm build` to type-check the project and create a production build. Edit `shared/model.ts` to change the booking dates or allocation units. The example uses eight-hour weekdays and no holidays.

:::: details How each framework mounts the chart

These adapters come from the documentation repository. The ZIP puts `shared/` inside the project and adjusts the relative imports.

::: code-group

<<< @/examples/resource-gantt/javascript/src/starter.ts [JavaScript with TypeScript]

<<< @/examples/resource-gantt/react/src/starter.tsx [React]

<<< @/examples/resource-gantt/vue/src/starter.ts [Vue]

<<< @/examples/resource-gantt/angular/src/starter.ts [Angular]

:::
::::

::: details Shared scheduling and utilization calculations

<<< @/examples/resource-gantt/shared/model.ts

:::

## Plan shared resources across projects {#plan-shared-resources-across-projects}

1. Open **Resources** and find Lab A. Look at September 29 through October 1 to see where Atlas and Northstar compete for the same lab.
2. Switch to **Tasks** to find Atlas calibration and Northstar validation. Both assignments refer to the same lab, so demand is counted together even though the work belongs to separate projects.
3. Return to **Resources** and choose **Move to Oct 5**. Northstar now occupies October 5–7 at the same 75% allocation. Atlas keeps its dates and the overlapping overload clears.
4. Use **Reset** to return to the original schedule. Follow the [what-if walkthrough](/gantt/resource-scheduling#compare-what-if-schedules-for-a-shared-lab) to compare other fixes or the [utilization walkthrough](/gantt/professional-services-gantt#read-workload-and-utilization-across-projects) to inspect the impact by period.

## Pace Capacity showcase

Pace Capacity is a separate, fuller portfolio dataset with shared people, facilities, dependencies, and milestones. Open it to see resource planning alongside release and handoff work.

<GanttUseCaseMedia
  slug="resource-planning"
  alt="Pace Capacity heatmap showing people and equipment from September 28 to October 11, with Test Lab A booked at 175% on working days"
  caption="Test Lab A is booked at 175% on every working day shown. Open Pace Capacity to inspect the assignments or try automatic leveling."
  live-href="https://gantt.rv-grid.com/?use-case=industry-resource-planning"
/>

### Pace Capacity source

:::: details Framework source for the resource planning showcase
::: code-group

<<< @/revogrid-demos/pro-advanced-gantt/src/use-cases/resource-planning/resource-planning.vue [Vue]

<<< @/revogrid-demos/pro-advanced-gantt/src/use-cases/resource-planning/resource-planning.react.tsx [React]

<<< @/revogrid-demos/pro-advanced-gantt/src/use-cases/resource-planning/resource-planning.angular.ts [Angular]

<<< @/revogrid-demos/pro-advanced-gantt/src/use-cases/resource-planning/resource-planning.ts [TypeScript]

:::
::::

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

The [JavaScript Gantt resource leveling tutorial](/blog/javascript-gantt-resource-leveling#Turn-on-automatic-leveling) shows how to enable automatic leveling and read the resulting task dates. Read [Gantt resource scheduling](/gantt/resource-scheduling) for configuration and edge cases. For calendar-first shifts, bookings, and appointments, see the [JavaScript Scheduler](/jsscheduler). For manufacturing-specific boundaries, see [manufacturing Gantt](/gantt/manufacturing-gantt).

## Evaluate with real allocation patterns

Synthetic “one person per task” data misses the difficult cases. Test shared resources, overlapping assignments, different calendars, part-time capacity, locked tasks, deadlines, and summary projects. Include the real exceptions people negotiate every week: leave, support rotations, maintenance windows, partial availability, and work that cannot move. Measure both scheduling calculations and whether someone can understand a conflict, see its effect, and discuss a responsible next step without reading every row.

The [main Gantt page](/gantt) links to the live resource-planning demo, current Pro Advanced pricing, and the publicly installable 30-day trial.

## Resource planning FAQ

### What resources can a Gantt plan?

Resources can represent people or non-human capacity such as crews, machines, rooms, vehicles, and production lines.

### Resource planning versus resource scheduling?

Planning compares demand with available capacity and helps people explore trade-offs; scheduling commits work to specific times and resources under calendars, dependencies, and constraints.
