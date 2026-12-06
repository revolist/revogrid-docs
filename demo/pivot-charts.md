---
title: Pivot Charts Dashboard Demo
description: Explore a RevoGrid Pivot report with charts linked to synthetic USD sales data. Change the analysis in the dashboard and see how the linked views respond.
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
import ChartsDashboard from '@revogrid-demos/pro-advanced-pivot/src/charts-dashboard.vue'
</script>

<DemoPageLayout demo-id="pivot-charts">
  <div class="demo-main-widget"><ChartsDashboard /></div>
</DemoPageLayout>

<style scoped>
.demo-main-widget { min-height: 0; height: 100%; }
.demo-main-widget :deep(.dashboard-controls),
.demo-main-widget :deep(.dashboard-layout) {
  box-sizing: border-box;
  width: 100%;
  max-width: none;
}
</style>
