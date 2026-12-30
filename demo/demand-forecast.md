---
title: Demand Forecast | RevoGrid Demo
description: Explore category demand, forecasts, and inventory decisions.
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

const Forecast = defineAsyncComponent(() =>
  import('@revogrid-demos/pro-category-forecast/src/vue/Forecast.vue')
)
</script>

<DemoPageLayout demo-id="category-forecast" embedded-header v-slot="{ setHeaderSlots, title }">
  <div class="advanced-showcase">
    <Forecast header-slots :header-title="title" @header-slots-ready="setHeaderSlots" />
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
.advanced-showcase :deep(.forecast) { display: flex; flex-direction: column; height: 100%; min-height: 0; margin-top: 0; margin-bottom: 0; }
.advanced-showcase :deep(.forecast > .demo-shell__body) { display: flex; flex: 1 1 0; flex-direction: column; min-height: 0; }
.advanced-showcase :deep(.forecast-overview-bar) {
  display: flex;
  flex: 0 0 auto;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: var(--rv-ui-surface, #fff);
  border-bottom: 1px solid var(--rv-ui-border, #e4e4e4);
}
.advanced-showcase :deep(.forecast-overview-bar > .forecast-scenario) {
  flex: 1 1 380px;
  min-width: 0;
  padding: 0;
  border: 0;
}
.advanced-showcase :deep(.forecast-overview-bar > .forecast-toolbar) {
  flex: 0 1 auto;
  flex-wrap: wrap;
  gap: 8px;
  margin-inline-start: auto;
}
.advanced-showcase :deep(.forecast-summary) { border-radius: 0; }
.advanced-showcase :deep(.forecast-grid) { flex: 1 1 0; height: auto; min-height: 0; }
.advanced-showcase :deep(.forecast-grid .forecast-name--group) {
  width: auto;
}
</style>
