---
title: JavaScript Kanban Board Demo | RevoGrid Kanban
description: Try RevoGrid Kanban with configurable workflow columns, swimlanes, drag-and-drop ordering, WIP limits, rules, and inline editing.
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
      content: RevoGrid Kanban demo, RevoGrid Kanban JS, JavaScript Kanban board, JavaScript Kanban component, workflow board, swimlanes, WIP limits, drag and drop cards, React Kanban, Vue Kanban, Angular Kanban
---

<script setup>
import EmbeddedShowcaseShell from '../.vitepress/theme/EmbeddedShowcaseShell.vue'
import 'virtual:uno.css'
import '@revolist/revogrid-pro/styles.css'
import '@revolist/kanban/styles.css'
import { defineAsyncComponent } from 'vue'

const KanbanShowcase = defineAsyncComponent(() =>
  import('@revogrid-demos/pro-advanced-kanban/src/examples/showcase/kanban.vue')
)
</script>

<DemoPageLayout demo-id="kanban" embedded-header v-slot="{ setHeaderSlots, title, description }">
  <EmbeddedShowcaseShell :title="title" :description="description" @header-slots-ready="setHeaderSlots">
  <div class="demo-main-widget">
    <KanbanShowcase />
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
