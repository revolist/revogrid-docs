---
title: JavaScript Scheduler and Shift Planning Demo
description: Schedule employee shifts and resources with RevoGrid Pro Advanced using calendar views, conflict detection, and drag-to-create, move, or resize.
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
      content: JavaScript Scheduler, JavaScript event scheduler demo, shift planner demo, employee scheduling demo, resource scheduler demo, weekly scheduler, booking scheduler, workforce scheduler, React event scheduler, Vue event scheduler, Angular event scheduler
---

<script setup>
import '@revolist/revogrid-pro/styles.css'
import '@revolist/scheduler/styles.css'
import { defineAsyncComponent } from 'vue'
import EmbeddedShowcaseShell from '../.vitepress/theme/EmbeddedShowcaseShell.vue'

const EventSchedulerShiftWeek = defineAsyncComponent(() =>
  import('@revogrid-demos/pro-advanced-scheduler/src/scheduler.vue')
)
</script>

<DemoPageLayout demo-id="event-scheduler" embedded-header v-slot="{ setHeaderSlots, title, description }">
  <EmbeddedShowcaseShell :title="title" :description="description" @header-slots-ready="setHeaderSlots">
  <template #header-controls><div id="scheduler-workspace-switch" /></template>
  <div class="demo-main-widget">
    <EventSchedulerShiftWeek workspace-target="#scheduler-workspace-switch" />
  </div>
  </EmbeddedShowcaseShell>
</DemoPageLayout>

<style scoped>
.demo-main-widget {
  min-height: 0;
  height: 100%;
  border-radius: 0;
}
.demo-main-widget :deep(.event-scheduler-shift-week-toolbar) { padding-inline: 16px; }
.demo-main-widget :deep(.event-scheduler-table-workspace .rv-grid-configurator) {
  height: 100% !important;
  margin-block: 0;
  border: 0;
  border-inline-end: 1px solid var(--rv-ui-border);
  border-radius: 0;
}
.demo-main-widget :deep(.event-scheduler-table-workspace .rv-grid-configurator > .rv-panel-resize-handle::after),
.demo-main-widget :deep(.event-scheduler-table-workspace .rv-grid-configurator > .rv-panel-resize-handle .rv-resize-handle::after) {
  content: none;
}
.demo-main-widget :deep(.event-scheduler-table-workspace .rv-grid-configurator:has(> .rv-panel-resize-handle .rv-resize-handle:is(:hover, :focus-visible))) {
  border-inline-end-color: var(--rv-ui-accent);
}
.demo-main-widget :deep(.event-scheduler-shift-week-grid revogr-header .rgHeaderCell:is(.event-scheduler-header-group, .event-scheduler-timeline-header)) {
  box-shadow: inset -1px 0 var(--event-scheduler-grid-line, var(--rv-ui-border));
}
.demo-main-widget :deep(.event-scheduler-shift-week-grid .rgCol revogr-header .actual-rgRow) {
  box-shadow: none;
}
@media (max-width: 700px) {
  :deep(.embedded-shell .workbench-heading:has(.workbench-header-host-actions) > .embedded-shell__title) {
    flex: 1 0 100%;
  }
}
</style>
