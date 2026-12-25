---
title: Financial Reporting Demo
description: Explore Meridian Group’s income statement, reconciled ledger, editable forecasts, financial pivot analysis, and Excel export.
pageClass: demo-page-class no-x-padding no-top-padding no-bottom-padding financial-reporting-page
layout: doc
aside: false
footer: false
prev: false
next: false
editLink: false
demoFeedbackButton: false
---

<script setup lang="ts">
import FinancialReportingShowcase from '../.vitepress/theme/components/financial-reporting/FinancialReportingShowcase.vue'
</script>

<DemoPageLayout demo-id="financial-reporting" embedded-header hide-primary-cta v-slot="{ setHeaderSlots, title, description }">
  <FinancialReportingShowcase :title="title" :description="description" @header-slots-ready="setHeaderSlots" />
</DemoPageLayout>
