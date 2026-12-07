---
title: Studio Launch Planner Scheduler Demo
description: Plan a studio launch on a team resource timeline with day, week, and month views.
pageClass: demo-page-class no-x-padding no-top-padding no-bottom-padding
layout: doc
aside: false
footer: false
prev: false
next: false
editLink: false
---

<script setup>
import '@revolist/revogrid-pro/styles.css'
import '@revolist/scheduler/styles.css'
import { defineAsyncComponent } from 'vue'
import EmbeddedShowcaseShell from '../.vitepress/theme/EmbeddedShowcaseShell.vue'

const ProjectTimeline = defineAsyncComponent(() =>
  import('@revogrid-demos/pro-advanced-scheduler/src/examples/studio-launch-planner/ProjectTimeline.vue')
)
</script>

<DemoPageLayout demo-id="studio-launch-planner" embedded-header v-slot="{ setHeaderSlots, title, description }">
  <EmbeddedShowcaseShell :title="title" :description="description" @header-slots-ready="setHeaderSlots">
    <div class="demo-main-widget"><ProjectTimeline /></div>
  </EmbeddedShowcaseShell>
</DemoPageLayout>

<style scoped>
.demo-main-widget { min-height: 0; height: 100%; }
.demo-main-widget :deep(.project-timeline) { height: 100%; display: flex; flex-direction: column; }
.demo-main-widget :deep(.project-timeline__schedule) { min-height: 0; flex: 1 1 0; }
.demo-main-widget :deep(revo-grid.project-timeline__grid) { height: 100%; }
</style>
