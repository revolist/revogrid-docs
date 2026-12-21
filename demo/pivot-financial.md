---
title: Pivot Financial Analysis Demo
description: Explore a financial report in RevoGrid Pivot. Compare profit and contribution, track running totals and year-over-year change, and rank the results.
pageClass: demo-page-class no-x-padding no-top-padding no-bottom-padding
layout: doc
aside: false
footer: false
prev: false
next: false
editLink: false
---

<script setup>
import '@revolist/revogrid-pro/styles.css'
import '@revolist/pivot/styles.css'
import EmbeddedShowcaseShell from '../.vitepress/theme/EmbeddedShowcaseShell.vue'
import FinancialDemo from '@revogrid-demos/pro-advanced-pivot/src/financial-demo.vue'
</script>

<DemoPageLayout demo-id="pivot-financial" embedded-header v-slot="{ setHeaderSlots, title, description }">
  <EmbeddedShowcaseShell :title="title" :description="description" @header-slots-ready="setHeaderSlots"><FinancialDemo /></EmbeddedShowcaseShell>
</DemoPageLayout>

<style scoped>
.embedded-shell :deep(.financial-pivot-sidebar .pivot-member-filter-chips) {
  display: none;
}
.embedded-shell :deep(.financial-pivot-sidebar .pivot-member-filters) {
  display: contents;
}
</style>
