---
title: 100K JavaScript Kanban Demo | RevoGrid Kanban
description: Page through 100,000 remote cards in RevoGrid Kanban with virtualized loading, accurate totals, and request status.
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
      content: RevoGrid Kanban server loading demo, RevoGrid Kanban JS, remote Kanban data, 100000 card Kanban, virtualized JavaScript Kanban board, offset pagination
---

<script setup>
import EmbeddedShowcaseShell from '../.vitepress/theme/EmbeddedShowcaseShell.vue'
import 'virtual:uno.css'
import '@revolist/revogrid-pro/styles.css'
import '@revolist/kanban/styles.css'
import { defineAsyncComponent } from 'vue'

const KanbanServerLoading = defineAsyncComponent(() =>
  import('@revogrid-demos/pro-advanced-kanban/src/examples/server-loading/kanban-server-loading.vue')
)
</script>

<DemoPageLayout demo-id="kanban-server-loading" embedded-header v-slot="{ setHeaderSlots, title, description }">
  <EmbeddedShowcaseShell :title="title" :description="description" @header-slots-ready="setHeaderSlots">
  <div class="demo-main-widget">
    <KanbanServerLoading />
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
