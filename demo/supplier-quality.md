---
title: Supplier Quality | RevoGrid Demo
description: Review supplier quality, lots, and performance over time.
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

const AdvancedGridPreview = defineAsyncComponent(() =>
  import('@revogrid-demos/pro-advanced-grids/src/demo-preview.vue')
)
</script>

<DemoPageLayout demo-id="supplier-quality" embedded-header v-slot="{ setHeaderSlots, title }">
  <div class="embedded-showcase">
    <AdvancedGridPreview example-id="supplier-quality" header-slots :header-title="title" @header-slots-ready="setHeaderSlots" />
  </div>
</DemoPageLayout>
