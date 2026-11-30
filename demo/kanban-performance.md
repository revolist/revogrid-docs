---
title: 50K-Task JavaScript Kanban Demo | RevoGrid Kanban
description: Explore 50,000 virtualized tasks in RevoGrid Kanban across ten workflow columns and two team swimlanes.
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
      content: RevoGrid Kanban performance demo, RevoGrid Kanban JS, 50000 task Kanban, virtualized JavaScript Kanban board, large workflow board, JavaScript Kanban benchmark
---

<script setup>
import EmbeddedShowcaseShell from '../.vitepress/theme/EmbeddedShowcaseShell.vue'
import 'virtual:uno.css'
import '@revolist/revogrid-pro/styles.css'
import '@revolist/kanban/styles.css'
import { defineAsyncComponent } from 'vue'

const KanbanPerformance = defineAsyncComponent(() =>
  import('@revogrid-demos/pro-advanced-kanban/src/examples/performance/kanban-board.vue')
)
</script>

<DemoPageLayout demo-id="kanban-performance" embedded-header v-slot="{ setHeaderSlots, title, description }">
  <EmbeddedShowcaseShell :title="title" :description="description" @header-slots-ready="setHeaderSlots">
  <div class="demo-main-widget">
    <KanbanPerformance />
  </div>
  </EmbeddedShowcaseShell>
</DemoPageLayout>

<style scoped>
.demo-main-widget {
  min-height: 0;
  height: 100%;
  border-radius: 0;
}
</style>
