---
title: "Gantt Chart Keyboard Shortcuts for Moving and Resizing Tasks"
description: "Try keyboard task editing in a React Gantt chart. Move a task, resize either end, and undo a change that pushes its successor past a weekend."
excerpt: "Design slips by one day. Build slips by three. Make the edit in a live Gantt chart and see how a dependency carries the change across a weekend."
cardTitle: "Edit Gantt tasks with the keyboard"
image: /blog/gantt-keyboard-task-editing.webp
imageAlt: "July release schedule before and after a keyboard edit. Design moves from Tuesday to Wednesday and Build moves from Friday to Monday."
socialImage: /blog/gantt-keyboard-task-editing.webp
outline: deep
date: 2026-12-02
dateModified: 2026-12-09
author: RevoGrid Team
category: Gantt
tags:
  - Gantt
  - Accessibility
  - Keyboard
  - React
  - Scheduling
head:
  - - link
    - rel: canonical
      href: https://rv-grid.com/blog/gantt-keyboard-task-editing
  - - meta
    - property: og:type
      content: article
  - - meta
    - property: og:url
      content: https://rv-grid.com/blog/gantt-keyboard-task-editing
---

<script setup>
import KeyboardGanttDemo from './gantt-keyboard-task-editing/KeyboardGanttDemo.vue';
</script>

# Move and resize Gantt tasks with keyboard shortcuts

Design needs three working days. It starts on Tuesday, July 14, and Build can begin on Friday. Move Design one day to the right and its finish lands on Friday. With the weekend closed, Build now has to wait until Monday.

::: info Note
You can make that change with a single arrow key in [RevoGrid Gantt](/gantt). The task table, bars and dependency all reflect the new dates. Undo restores both tasks together.
:::

## Try moving a task across a weekend

1. Tab to the **Design** bar in the timeline. Its focus outline tells you which task will receive the command.
2. Press **Right** once. Design now starts Wednesday, July 15. Build starts Monday, July 20. Both keep their original durations.
3. Choose **Undo** above the chart to return Design to July 14 and Build to July 17. **Redo** reapplies the move.

<KeyboardGanttDemo />

![July release schedule before and after a keyboard edit. Design moves from Tuesday to Wednesday and Build moves from Friday to Monday.](/blog/gantt-keyboard-task-editing.webp)

The gap between Friday and Monday comes from two settings. The finish-to-start dependency has zero lag, so Build can begin as soon as Design finishes. The project calendar makes Saturday and Sunday nonworking days. Change either setting and the same keypress can produce a different handoff. [How Gantt dependencies work](/blog/javascript-gantt-chart-dependencies) · [Configure working calendars](/blog/javascript-gantt-working-calendars)

## Keyboard shortcuts for task bars

These commands apply while an editable bar has focus. In a date field or another control, the keys belong to that control.

| Keys | Action |
| --- | --- |
| Up / Down | Focus the previous or next available task bar in row order. |
| Left / Right | Move the task earlier or later and preserve its duration. |
| Shift + Left / Right | Resize the task at its finish. |
| Alt + Shift + Left / Right | Resize the task at its start. On macOS, use Option for Alt. |
| Enter / Space | Open the task editor when enabled. |

To see the difference between moving and resizing, restore the original dates and focus Design again. Press **Shift + Right**. This time its start stays on Tuesday. Extending the finish adds work to Design and can still delay Build. Use the start-edge shortcut when the finish is the boundary you want to keep. Summary tasks and milestones have no independently resizable ends. A locked task or read-only project prevents schedule edits.

Press and release the arrow for each step. The example uses a day-scale timeline and snaps to working time. With minute or hour snapping, the arrow proposes one minute or one hour. When day snapping is active on a week, month, quarter or year scale, the proposed step is seven calendar days. The task's calendar and constraints still govern which dates the scheduler accepts.

## Wire up the React Gantt chart

Install the [React grid wrapper](/guide/react/), RevoGrid Pro and the [Gantt package](https://pro.rv-grid.com/guides/gantt/introduction/installation/). The component below is the one running in this article. Its two task rows refer to the same calendar. A separate dependency connects their IDs, so renaming a task leaves the link intact.

<<< @/blog/gantt-keyboard-task-editing/KeyboardGantt.tsx

`GanttPlugin` installs the history support used by `HistoryControls`. Let the plugin handle the arrow key. An extra React handler that updates only the focused row can leave Build on Friday after its predecessor has moved. The memoized project and collections also keep an unrelated React render from replacing the chart's inputs during an edit.

If your server owns the plan, saving an edit is a separate step. Send the proposed change through your application's command handler and apply the schedule the server accepts, including any affected successors. Give a failed save its own status message so someone using the keyboard knows whether the edit persisted. [Server-owned project state](https://pro.rv-grid.com/guides/gantt/server-side/application-state/) · [Queries and commands](https://pro.rv-grid.com/guides/gantt/server-side/queries-and-commands/)

## Check focus, history and announcements

Start with the two dates in the diagram. After the move, read the dates in the task table, then undo and redo. Check the duration of both tasks each time. This catches a partial undo that restores Design but leaves Build starting on Monday.

Next, press **Down** from Design to reach Build, open its editor and close it. Check where focus returns before pressing the next key. On a longer plan, repeat with a task near the edge of the viewport, then with a collapsed group. A virtualized timeline recycles elements as rows scroll, so follow the task name as well as the visible focus ring.

With a screen reader, the bar's accessible description gives dates, duration and keyboard help. Listen for the updated schedule after moving the bar and for the history announcement after undo. To translate those messages, set the project's `labels.interaction` entries, including `keyboardTaskHelp`, `keyboardTaskChanged`, `historyUndo` and `historyRedo`. [Gantt accessibility guide and live example](https://pro.rv-grid.com/guides/gantt/production/accessibility/)
