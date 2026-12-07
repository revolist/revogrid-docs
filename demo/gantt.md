---
title: JavaScript Gantt Chart Demo – RevoGrid Gantt
description: Try RevoGrid Gantt with editable tasks, dependencies, milestones, drag-and-resize scheduling, resources, calendars, and critical path.
pageClass: gantt-demo-page demo-page-class no-x-padding no-top-padding no-bottom-padding
layout: doc
aside: false
footer: false
prev: false
next: false
editLink: false
head:
  - - meta
    - name: keywords
      content: RevoGrid Gantt demo, RevoGrid Gantt JavaScript Gantt chart, JavaScript Gantt chart demo, Gantt chart JS, project planning grid, task timeline, scheduling grid, dependencies, milestones, resource planning, React Gantt grid, Vue Gantt grid, Angular Gantt grid
---

<script setup>
import EmbeddedShowcaseShell from '../.vitepress/theme/EmbeddedShowcaseShell.vue'
import '@revolist/revogrid-pro/styles.css'
import '@revolist/gantt/styles.css'
import { defineAsyncComponent } from 'vue'

const GanttShowcase = defineAsyncComponent(() =>
  import('@revogrid-demos/pro-advanced-gantt/src/examples/showcase/gantt.vue')
)
</script>

<DemoPageLayout demo-id="gantt" embedded-header v-slot="{ setHeaderSlots, title, description }">
  <EmbeddedShowcaseShell :title="title" :description="description" @header-slots-ready="setHeaderSlots">
  <div class="demo-main-widget">
    <GanttShowcase />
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
.demo-main-widget :deep(.gantt-showcase-controls) { padding: 8px 16px; }
</style>

<style lang="scss">
// The popup is portaled to the body. Pass its viewport height down to the shared options scroller.
body:has(.gantt-demo-page) .gantt-toolbar-view-popup {
  .gantt-toolbar__view-content:has(.gantt-toolbar__columns[open]),
  .gantt-toolbar__columns[open],
  .gantt-toolbar__column-options {
    min-height: 0;
  }

  .gantt-toolbar__columns[open],
  .gantt-toolbar__column-options {
    display: flex;
    flex-direction: column;
  }

  .gantt-toolbar__columns[open]::details-content {
    display: contents;
  }

  .gantt-toolbar__columns .gantt-toolbar__column-options {
    max-height: none;
    overflow: visible;
  }
}
</style>
