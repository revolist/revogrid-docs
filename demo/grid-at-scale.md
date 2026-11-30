---
title: HR and Workforce Data Grid Demo
description: Explore editable employee records, filtering, grouping, and virtual scrolling in the RevoGrid HR data grid for high-volume workforce operations.
pageClass: demo-page-class no-x-padding no-top-padding no-bottom-padding
layout: doc
aside: false
footer: false
prev: false
next: false
editLink: false
head:
  - - link
    - rel: canonical
      href: https://rv-grid.com/demo/grid-at-scale
  - - meta
    - name: keywords
      content: RevoGrid HR demo, large dataset grid, editable data grid, virtual scrolling, React data grid, Vue data grid, Angular data grid
---

<script setup>
import EmbeddedShowcaseShell from '../.vitepress/theme/EmbeddedShowcaseShell.vue'
import HRDemo from '@revogrid-demos/core-free/src/hr.vue'
</script>

<DemoPageLayout demo-id="grid-at-scale" embedded-header v-slot="{ setHeaderSlots, title, description }">
  <EmbeddedShowcaseShell :title="title" :description="description" @header-slots-ready="setHeaderSlots">
  <div class="demo-main-widget"><HRDemo /></div>
  </EmbeddedShowcaseShell>
</DemoPageLayout>

<style scoped>
.demo-main-widget{min-height:0;height:100%;padding-top:0;border-radius:0}:deep(.hr-toolbar){margin:0;padding:8px 16px;border-bottom:1px solid var(--vp-c-divider);font-size:12px}
:deep(.hr-performance){margin:0;border:0;border-top:1px solid var(--vp-c-divider);border-radius:0}
:deep(.hr-grid-wrapper:has(> .hr-scale-grid[theme='default'])) { border-radius: 0; }
:deep(.hr-grid-wrapper > .hr-scale-grid[theme='default']) { border: 0; }
:deep(.hr-demo .hr-performance) {
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  border-color: var(--vp-c-divider);
}
:deep(.hr-demo .hr-performance-metric) { border-color: var(--vp-c-divider); }
:deep(.hr-demo .hr-performance strong) { color: var(--vp-c-text-1); }
</style>
