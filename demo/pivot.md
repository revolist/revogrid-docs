---
title: JavaScript Pivot Table Component Demo
description: Try the RevoGrid JavaScript pivot table component with drag-and-drop fields, aggregation, filtering, drill-down, grouped axes, totals, and export.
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
      content: JavaScript pivot table component demo, RevoGrid Pivot demo, JavaScript pivot grid, pivot table data grid, analytics workspace, React pivot table, Vue pivot table, Angular pivot table, enterprise data grid
---

<script setup>
import EmbeddedShowcaseShell from '../.vitepress/theme/EmbeddedShowcaseShell.vue'
import 'virtual:uno.css'
import '@revolist/revogrid-pro/styles.css'
import '@revolist/pivot/styles.css'

import PivotShowcase from '@revogrid-demos/pro-advanced-pivot/src/pivot.vue'
</script>

<DemoPageLayout demo-id="pivot" embedded-header v-slot="{ setHeaderSlots, title, description }">
  <EmbeddedShowcaseShell :title="title" :description="description" @header-slots-ready="setHeaderSlots">
  <div class="demo-main-widget">
    <PivotShowcase />
  </div>
  </EmbeddedShowcaseShell>
</DemoPageLayout>

<style scoped>
.demo-main-widget {
  min-height: 0;
  height: 100%;
  border-radius: 0;
}

.demo-main-widget :deep(.financial-pivot-showcase) {
  height: 100%;
  padding-top: 0;
}

.demo-main-widget :deep(.financial-pivot-showcase > .overflow-auto) {
  overflow: hidden;
}

.demo-main-widget :deep(financial-pivot-guidance) {
  display: none !important;
}
:global(.demo-page-layout[data-demo-id='pivot'] .demo-page-header) { min-height: 74px; padding: 9px 0 8px; }
:global(.demo-page-layout[data-demo-id='pivot'] .demo-page-heading p) { margin-top: 3px; }
</style>

<style>
.demo-page-layout[data-demo-id='pivot'] .demo-page-workspace:has(.financial-pivot-showcase[data-expanded='true']) {
  isolation: auto;
}
</style>
