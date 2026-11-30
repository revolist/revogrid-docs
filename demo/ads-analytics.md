---
title: Ads Analytics | RevoGrid Demo
description: Explore acquisition and paid media performance across campaigns.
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

<DemoPageLayout demo-id="campaign-performance" embedded-header v-slot="{ setHeaderSlots, title }">
  <div class="advanced-showcase">
    <AdvancedGridPreview
      example-id="campaign-performance"
      header-slots
      :header-title="title"
      @header-slots-ready="setHeaderSlots"
    />
  </div>
</DemoPageLayout>

<style scoped>
.advanced-showcase {
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
}
.advanced-showcase :deep(.workbench-host) {
  height: 100%;
}
.advanced-showcase :deep(.workbench--campaign-performance) {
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
.advanced-showcase :deep(.campaign-grid-shell) {
  flex: 1 1 0;
  min-height: 0;
}
.advanced-showcase :deep(.campaign-grid-shell > .workbench-grid) {
  height: 100%;
  min-height: 0;
}
</style>
