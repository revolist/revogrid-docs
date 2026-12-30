---
title: Excel Workbook Data Grid Demo
description: Edit Northstar’s operating budget across four linked worksheets and export it as an XLSX file with RevoGrid Pro.
pageClass: demo-page-class no-x-padding no-top-padding no-bottom-padding
layout: doc
aside: false
footer: false
prev: false
next: false
editLink: false
head:
  - - meta
    - name: keywords
      content: RevoGrid Excel Workbook demo, spreadsheet data grid, cross-sheet formulas, worksheet tabs, XLSX export
---

<script setup>
import EmbeddedShowcaseShell from '../.vitepress/theme/EmbeddedShowcaseShell.vue'
import ExcelWorkbookDemo from '../excel-data-grid/ExcelWorkbookDemo.vue'
</script>

<DemoPageLayout demo-id="excel-workbook" embedded-header v-slot="{ setHeaderSlots, title, description }">
  <EmbeddedShowcaseShell :title="title" :description="description" @header-slots-ready="setHeaderSlots">
    <ExcelWorkbookDemo />
  </EmbeddedShowcaseShell>
</DemoPageLayout>
