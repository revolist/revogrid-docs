---
title: Crew Timesheets | RevoGrid Demo
description: Track crew assignments and hours across venue jobs.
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

const AdvancedGridPreview = defineAsyncComponent(() =>
  import('@revogrid-demos/pro-advanced-grids/src/demo-preview.vue')
)
</script>

<DemoPageLayout demo-id="job-schedule" embedded-header v-slot="{ setHeaderSlots, title }">
  <div class="advanced-showcase">
    <AdvancedGridPreview example-id="job-schedule" header-slots :header-title="title" @header-slots-ready="setHeaderSlots" />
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
.advanced-showcase :deep(.workbench--job-schedule) {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  margin-top: 0;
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
</style>
