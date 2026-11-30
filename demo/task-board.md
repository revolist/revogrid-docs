---
title: Task Board | RevoGrid Demo
description: Edit projects, owners, priorities, statuses, and deadlines in a color-coded RevoGrid Pro project tracker with filtering and drag ordering.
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
      content: RevoGrid Project Tracker demo, project tracking grid, color-coded data grid, task management grid, editable project grid, priority tracking, status grid, JavaScript data grid demo, React data grid, Vue data grid, Angular data grid
---

<script setup>
import 'virtual:uno.css'
import '@revolist/revogrid-pro/styles.css'
import TaskBoardPreview from '../.vitepress/theme/TaskBoardPreview.vue'
</script>

<DemoPageLayout demo-id="project-tracker" embedded-header v-slot="{ setHeaderSlots, title }">
  <TaskBoardPreview :title="title" @header-slots-ready="setHeaderSlots" />
</DemoPageLayout>
