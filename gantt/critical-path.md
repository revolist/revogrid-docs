---
title: JavaScript Gantt Critical Path Analysis
description: Add critical path analysis to a JavaScript Gantt chart with dependency-aware scheduling, total float, visual highlighting, baselines, calendars, and production validation.
outline: deep
head:
  - - meta
    - name: keywords
      content: Gantt critical path JavaScript, critical path analysis component, CPM Gantt chart, Gantt total float, critical tasks visualization
faq:
  items:
    - q: What is the critical path in a Gantt chart?
      a: It is the chain of dependent tasks that currently controls the project finish date. Delaying a zero-float critical task can delay the project unless another scheduling condition changes.
    - q: Does RevoGrid Gantt show critical tasks?
      a: Yes. RevoGrid Gantt includes critical-path calculation and visual state so critical tasks and related scheduling context can be surfaced in the planning view.
---

<script setup lang="ts">
import GanttClusterCta from './GanttClusterCta.vue'
</script>

# Gantt Critical Path Analysis in JavaScript

Critical path analysis turns a Gantt from a visual timeline into a delivery-risk tool. It identifies the dependency chain that determines the current project finish date and shows where schedule movement has no remaining float.

<GanttClusterCta />

## What critical path calculation depends on

The result is only as trustworthy as the scheduling model. A component needs correct task durations, dependency types and lag, working calendars, constraints, milestones, and project boundaries. Changes to any of these can alter the critical path.

RevoGrid Gantt supports common dependency types, calendars, constraints, scheduling calculations, critical-path visual state, and task-table fields that can expose float or diagnostics beside the timeline.

See how to [model Gantt task dependencies, lead and lag](/blog/javascript-gantt-chart-dependencies) before checking which tasks have zero slack.

## Critical does not mean important

A strategically important task may have float and therefore not be schedule-critical. A small technical handoff can be critical if it sits on the controlling dependency chain. Product copy and colors should explain this difference so users do not treat the overlay as a priority score.

Useful critical-path UX includes:

- a clear toggle or view state;
- distinct but accessible task and dependency styling;
- total-float or diagnostic fields in the grid;
- recalculation after task, dependency, calendar, or constraint changes;
- baseline context to show whether the project has drifted;
- explanations when multiple critical or near-critical chains exist.

## Show which tasks have zero slack

In the [critical path demo](https://demo.rv-grid.com/gantt-critical-path-analysis/ts), inspect the slack column beside the highlighted bars. On a configured grid, enable the overlay and add the calculated field to the existing task columns.

```ts
import { createDefaultTaskTableColumn } from '@revolist/gantt'

if (grid.gantt) {
  grid.gantt = {
    ...grid.gantt,
    visuals: { ...grid.gantt.visuals, showCriticalPath: true },
  }
}
grid.columns = [...grid.columns, createDefaultTaskTableColumn('totalSlackDays')]
```

## Validate against scheduling edge cases

Test summary tasks, milestones, lead/lag, non-working time, manually constrained tasks, deadlines, disconnected networks, and resource-leveling changes. Compare the calculated finish and float against a trusted planning example before relying on it for production decisions.

Open the [live Gantt workspace](/demo/gantt) to toggle the critical-path overlay. Then review [Gantt baselines](/gantt/baselines), [resource scheduling](/gantt/resource-scheduling), and the [complete RevoGrid Gantt feature page](/gantt).

## Critical path FAQ

### What is the critical path?

It is the currently controlling chain of dependent tasks. A delay to a zero-float task on that chain can move the project finish.

### Does RevoGrid show critical tasks?

Yes. The Gantt module provides critical-path calculation and visual state, which can be combined with grid fields and custom product UI.

