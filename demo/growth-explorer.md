---
title: Growth Explorer | RevoGrid Demo
description: Explore company growth rankings and screen businesses by region.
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
import '../.vitepress/theme/embeddedShowcase.css'

const GrowthExplorer = defineAsyncComponent(() =>
  import('@revogrid-demos/pro-advanced-grids/src/examples/scale-ups/vue/GrowthExplorer.vue')
)
</script>

<DemoPageLayout demo-id="scale-up-index" embedded-header v-slot="{ setHeaderSlots, title }">
  <div class="embedded-showcase">
    <GrowthExplorer header-slots :header-title="title" @header-slots-ready="setHeaderSlots" />
  </div>
</DemoPageLayout>

<style scoped>
.embedded-showcase :deep(.workbench--scale-up-index .growth-header-controls) {
  gap: 8px;
}
</style>
