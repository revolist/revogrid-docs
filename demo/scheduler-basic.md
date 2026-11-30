---
title: Basic JavaScript Scheduler Demo
description: Create, move, resize, and delete events on a simple resource timeline with eight team members.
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
      content: basic scheduler demo, resource timeline, JavaScript scheduler, React scheduler, Vue scheduler, Angular scheduler
---

<script setup>
import EmbeddedShowcaseShell from '../.vitepress/theme/EmbeddedShowcaseShell.vue'
import 'virtual:uno.css'
import '@revolist/revogrid-pro/styles.css'
import '@revolist/scheduler/styles.css'
import { defineAsyncComponent } from 'vue'

const SchedulerBasic = defineAsyncComponent(() =>
  import('@revogrid-demos/pro-advanced-scheduler/src/examples/scheduler-basic/SchedulerBasic.vue')
)
</script>

<DemoPageLayout demo-id="scheduler-basic" embedded-header v-slot="{ setHeaderSlots, title, description }">
  <EmbeddedShowcaseShell :title="title" :description="description" @header-slots-ready="setHeaderSlots">
  <div class="demo-main-widget">
    <SchedulerBasic />
  </div>
  </EmbeddedShowcaseShell>
</DemoPageLayout>

<style scoped>
.demo-main-widget {
  min-height: 0;
  height: 100%;
  border-radius: 0;
}
:deep(.scheduler-basic) {
  height: 100%;
  min-height: 0;
}
.demo-main-widget :deep(.scheduler-basic revogr-header .header-rgRow) {
  box-shadow: inset 0 -1px 0 var(--rg-theme-header-border);
}
.demo-main-widget :deep(.scheduler-basic revogr-header .rgHeaderCell) {
  border-bottom: 0;
  box-shadow: inset -1px 0 0 var(--rg-theme-header-border);
}
</style>
