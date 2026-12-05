---
title: Project Workspace Planning Demo
description: Edit one shared task model across synchronized Data Grid, Kanban, Gantt, Scheduler, and Calendar views in RevoGrid Pro Advanced.
pageClass: demo-page-class no-x-padding no-top-padding no-bottom-padding
layout: doc
aside: false
footer: false
prev: false
next: false
editLink: false
head:
  - - meta
    - name: keywords
      content: RevoGrid planning demo, project workspace, synchronized data grid, Kanban board, Gantt chart, scheduler, calendar, Vue data grid
---

<script setup>
import EmbeddedShowcaseShell from '../.vitepress/theme/EmbeddedShowcaseShell.vue'
import '@revolist/revogrid-pro/styles.css'
import '@revolist/gantt/styles.css'
import '@revolist/kanban/styles.css'
import '@revolist/scheduler/styles.css'
import { defineAsyncComponent } from 'vue'
const PlanningViews = defineAsyncComponent(() => import('@revogrid-demos/pro-advanced-planning/src/planning.vue'))
</script>

<DemoPageLayout demo-id="planning" embedded-header v-slot="{ setHeaderSlots, title, description }">
  <EmbeddedShowcaseShell :title="title" :description="description" @header-slots-ready="setHeaderSlots">
  <div class="demo-main-widget">
    <PlanningViews />
  </div>
  </EmbeddedShowcaseShell>
</DemoPageLayout>

<style scoped>
.demo-main-widget {
  min-height: 0;
  height: 100%;
  padding-top: 0;
  border-radius: 0;
}
.demo-main-widget :deep(.planning-demo:not(:fullscreen)) {
  padding: 0;
  gap: 0;
}
.demo-main-widget :deep(.planning-demo:not(:fullscreen) .planning-demo__topbar) {
  padding: 8px 56px 8px 16px;
}
.demo-main-widget :deep(.planning-demo:not(:fullscreen) .planning-demo__fullscreen) {
  inset-block-start: 8px;
  inset-inline-end: 16px;
}
.demo-main-widget :deep(.planning-demo:not(:fullscreen) .planning-demo__grid--timeline.gantt-plugin) {
  margin-block-start: 0;
}
.demo-main-widget :deep(.planning-demo .gantt-plugin .gantt-header-cell--leaf) {
  border-block-end: 0;
}
.demo-main-widget :deep(.planning-demo .gantt-plugin revogr-header .actual-rgRow) {
  box-shadow: none;
}
.demo-main-widget :deep(.event-scheduler-plugin revogr-header .rgHeaderCell:is(.event-scheduler-header-group, .event-scheduler-timeline-header)) {
  box-shadow: inset -1px 0 var(--event-scheduler-grid-line, var(--rv-ui-border));
}
.demo-main-widget :deep(.event-scheduler-calendar-day__number),
.demo-main-widget :deep(.event-scheduler-calendar-day__more) {
  min-height: 0;
  border: 0;
  box-shadow: none;
  background: transparent;
}
.demo-main-widget :deep(.event-scheduler-calendar-day__number) { height: 20px; padding: 0 6px; }
.demo-main-widget :deep(.event-scheduler-calendar-day__more) { height: 18px; padding: 0; transform: translateY(-3px); }
.demo-main-widget :deep(.event-scheduler-event--calendar .event-scheduler-event__button) {
  min-height: 0;
  height: 100%;
  line-height: normal;
}
.demo-main-widget :deep(.event-scheduler-event--calendar .event-scheduler-event__content) {
  padding-block: 0 !important;
}
.demo-main-widget :deep(:is(.event-scheduler-calendar-day--today, .event-scheduler-calendar-day--selected) .event-scheduler-calendar-day__number) {
  height: 24px;
  padding: 0;
  background: var(--event-scheduler-selected-date-bg, color-mix(in srgb, var(--rv-ui-text-muted) 20%, var(--rv-ui-surface)));
}
</style>
