---
title: Service Health | RevoGrid Demo
description: Track service objectives, reliability, and incidents.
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

<DemoPageLayout demo-id="reliability-index" embedded-header v-slot="{ setHeaderSlots, title }">
  <div class="embedded-showcase">
    <AdvancedGridPreview example-id="reliability-index" header-slots :header-title="title" @header-slots-ready="setHeaderSlots" />
  </div>
</DemoPageLayout>
