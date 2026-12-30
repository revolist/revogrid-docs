---
title: Gantt Resource Scheduling in JavaScript
description: Build JavaScript Gantt resource scheduling with resources, assignments, calendars, workload, conflicts, capacity warnings, leveling, dependencies, and critical path.
outline: deep
head:
  - - meta
    - name: keywords
      content: Gantt resource scheduling JavaScript, resource leveling Gantt, resource assignment component, workload scheduling, capacity conflict Gantt
faq:
  items:
    - q: What is resource leveling in a Gantt chart?
      a: Resource leveling changes task timing or assignment choices to resolve over-allocation while respecting dependencies, calendars, constraints, and leveling rules.
    - q: Should resource leveling always run automatically?
      a: No. Many products should begin with warnings or suggestions because automatic leveling can move delivery dates and change the critical path.
---

<script setup lang="ts">
import GanttClusterCta from './GanttClusterCta.vue'
</script>

# Gantt Resource Scheduling in JavaScript

Resource scheduling connects project logic to capacity. It answers not only when a task could happen from its dependencies, but whether the assigned people, crews, rooms, machines, or equipment are available to do it.

This page focuses on resource-aware tasks inside a dependency-driven Gantt. If users mainly place shifts, bookings, appointments, or reservations into calendar slots, evaluate the [JavaScript Scheduler](/jsscheduler) alongside it.

<GanttClusterCta />

## Model resources separately from assignments

A resource entity describes capacity and calendar. An assignment links a resource to a task and can carry units, role, effort, cost, or other allocation data. Keeping these concepts separate supports many-to-many planning without duplicating resource details across tasks.

RevoGrid Gantt supports resources, assignments, calendars, workload diagnostics, and resource-leveling modes alongside dependency-aware scheduling.

## Warn, suggest, or level automatically

There are three common product behaviors:

1. **Warn:** show over-allocation but leave the plan unchanged.
2. **Suggest:** calculate possible moves and let a planner approve them.
3. **Auto-level:** move eligible tasks according to configured priorities and constraints.

Warning-first behavior is often safest because automatic leveling can extend the project, move milestones, or change the critical path. If you offer automatic changes, provide diagnostics, a preview, and a reliable way to undo or reject the result.

## Compare two assignments against one engineer’s capacity

The [resource leveling example](/blog/javascript-gantt-resource-leveling) assigns commissioning and documentation to Sam on the same dates. With automatic leveling, commissioning keeps its slot and the lower-priority documentation task moves. Toggle protection in the example to see how the result changes.

<<< @/examples/gantt-workflows/src/projects.ts#leveling-project

## Compare what-if schedules for a shared lab {#compare-what-if-schedules-for-a-shared-lab}

Start with the [interactive resource planner](/gantt/resource-planning#interactive-resource-planner). Lab A is at 175% from September 29 through October 1, 2026, because Atlas uses 100% and Northstar uses 75%. Compare each option from the same starting point.

1. Choose **Move to Oct 5** to keep both projects on Lab A. In **Tasks**, check that Northstar now runs October 5–7. The move frees 75% of Lab A on the original dates.
2. Choose **Reset**, then **Reassign to Lab B**. Return to **Resources** to check that Lab A carries Atlas at 100% while Lab B carries Northstar at 75% over the original overlap.
3. Choose **Reset**, then turn on **Auto-level**. Check the effective dates in **Tasks** and the resulting load in **Resources**. The scheduling engine delays eligible work to resolve the conflict using the working calendar. Compare the resulting dates with any delivery commitments before accepting a move.

Use [JavaScript, React, Vue, or Angular and download its runnable ZIP](/gantt/resource-planning#resource-planner-source) to reproduce the same decisions in your integration.

## Resource scheduling edge cases

Test part-time calendars, multiple assignments, units below or above 100%, locked dates, deadlines, task priorities, split work, shared resources across projects, and capacity changes during execution. Decide whether a resource is allowed to be overbooked and whether different resource types use different units.

For production architecture, keep the backend authoritative when assignments affect payroll, inventory, machine availability, or customer commitments. The Gantt can provide fast planning interaction while your service validates domain-specific constraints.

Related pages cover the [resource Gantt chart and multi-project walkthrough](/gantt/resource-planning#plan-shared-resources-across-projects), the calendar-first [JavaScript Scheduler](/jsscheduler), [manufacturing Gantt](/gantt/manufacturing-gantt), [critical path](/gantt/critical-path), and [large datasets](/gantt/javascript-gantt-large-datasets).

## Resource scheduling FAQ

### What is resource leveling?

It resolves over-allocation by adjusting eligible task timing or assignments under scheduling rules.

### Should leveling always be automatic?

No. Start with transparent warnings or suggestions when moving work could change important dates or commitments.
