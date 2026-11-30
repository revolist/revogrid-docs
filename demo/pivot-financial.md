---
title: Pivot Financial Analysis Demo
description: Compare profit, contribution, running totals, year-over-year change, and ranking.
pageClass: demo-page-class no-x-padding no-top-padding no-bottom-padding
layout: doc
aside: false
footer: false
prev: false
next: false
editLink: false
---

<script setup>
import 'virtual:uno.css'
import '@revolist/revogrid-pro/styles.css'
import '@revolist/pivot/styles.css'
import EmbeddedShowcaseShell from '../.vitepress/theme/EmbeddedShowcaseShell.vue'
import FinancialDemo from '@revogrid-demos/pro-advanced-pivot/src/financial-demo.vue'
</script>

<DemoPageLayout demo-id="pivot-financial" embedded-header v-slot="{ setHeaderSlots, title, description }">
  <EmbeddedShowcaseShell :title="title" :description="description" @header-slots-ready="setHeaderSlots"><FinancialDemo /></EmbeddedShowcaseShell>
</DemoPageLayout>
