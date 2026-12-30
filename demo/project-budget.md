---
title: Project Budget Tracker | RevoGrid Demo
description: Track project budgets, actuals, forecasts, and remaining work.
pageClass: demo-page-class no-x-padding no-top-padding no-bottom-padding
layout: doc
aside: false
footer: false
prev: false
next: false
editLink: false
---

<script setup>
import { defineAsyncComponent } from 'vue'

const ProjectBudget = defineAsyncComponent(() =>
  import('@revogrid-demos/pro-advanced-grids/src/examples/budget/vue/ProjectBudget.vue')
)
</script>

<DemoPageLayout demo-id="project-budget" embedded-header v-slot="{ setHeaderSlots, title }">
  <div class="advanced-showcase">
    <ProjectBudget header-slots :header-title="title" :show-summary="false" @header-slots-ready="setHeaderSlots" />
  </div>
</DemoPageLayout>

<style scoped>
.advanced-showcase {
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
}
.advanced-showcase :deep(.workbench-host) { height: 100%; }
.advanced-showcase :deep(.workbench--project-budget) {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  margin-top: 0;
}
.advanced-showcase :deep(.workbench--project-budget .workbench-heading:has(.workbench-header-host-actions)) {
  display: flex;
  flex-wrap: wrap;
}
.advanced-showcase :deep(.workbench--project-budget .workbench-heading > .demo-shell__add) {
  justify-self: auto;
}
.advanced-showcase :deep(.demo-shell__body) {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  min-height: 0;
}
.advanced-showcase :deep(.workbench-grid) {
  flex: 1 1 0;
  height: auto;
  min-height: 0;
}
@media (min-width: 701px) {
  .advanced-showcase :deep(.workbench--project-budget > .demo-shell__body) {
    overflow: clip;
  }
  .advanced-showcase :deep(.workbench--project-budget.demo-shell .demo-shell__body > :is(.workbench-toolbar, .workbench-grid)) {
    border: 0;
    border-radius: 0;
  }
  .advanced-showcase :deep(.workbench--project-budget.demo-shell .demo-shell__body > .workbench-toolbar) {
    border-bottom: 1px solid var(--vp-c-divider);
  }
}
</style>
