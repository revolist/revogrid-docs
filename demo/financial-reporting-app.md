---
title: Meridian Group Financial Reporting Demo
description: Explore a live income statement, reconciled ledger, forecast workspace, financial pivot analysis, and Excel export.
pageClass: financial-reporting-page
layout: page
sidebar: false
demoNavigation: false
head:
  - - link
    - rel: canonical
      href: https://rv-grid.com/demo/financial-reporting
  - - meta
    - name: robots
      content: noindex,follow
aside: false
footer: false
prev: false
next: false
editLink: false
---

<script setup>
import { defineAsyncComponent } from 'vue'

// Keep client-only static markup out of the page's lean SSR hydration chunk.
const FinancialReporting = defineAsyncComponent(() =>
  import('../.vitepress/theme/components/financial-reporting/FinancialReporting.vue'),
)
</script>

<ClientOnly>
  <FinancialReporting />
  <template #fallback>
    <main class="financial-app-fallback">
      <h1>Financial Reporting</h1>
      <p>Loading Meridian Group’s reports…</p>
      <a href="/demo/financial-reporting">Read the implementation guide</a>
    </main>
  </template>
</ClientOnly>
