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
import '@revolist/revogrid-pro/styles.css'
import { defineAsyncComponent } from 'vue'

const ExcelWorkbook = defineAsyncComponent(() =>
  import('@revogrid-demos/pro-excel-workbook/src/workbook.vue')
)
</script>

<DemoPageLayout demo-id="excel-workbook" embedded-header v-slot="{ setHeaderSlots, title, description }">
  <EmbeddedShowcaseShell :title="title" :description="description" @header-slots-ready="setHeaderSlots">
    <div class="excel-workbook-demo">
      <ClientOnly>
        <ExcelWorkbook />
      </ClientOnly>
    </div>
  </EmbeddedShowcaseShell>
</DemoPageLayout>

<style scoped>
@font-face {
  font-family: Geist;
  src: url('/fonts/geist-latin-wght-normal.woff2') format('woff2');
  font-weight: 100 900;
  font-display: swap;
}

.excel-workbook-demo {
  --workbook-font: Geist, system-ui, sans-serif;
  --northstar-filter-top: calc(var(--vp-nav-height, 64px) + 8px);
  height: 100%;
  min-height: 0;
  font-family: var(--workbook-font);
}

.excel-workbook-demo :deep(.northstar) {
  --revo-grid-font-family: var(--workbook-font);
  height: 100%;
  min-height: 0;
  padding: 0;
  font-family: inherit;
}

@media (max-width: 959px) {
  .excel-workbook-demo {
    --northstar-filter-top: calc(
      var(--vp-nav-height, 64px) + var(--vp-local-nav-height, 48px) + 8px
    );
  }
}

.excel-workbook-demo :deep(.northstar-heading) {
  display: none;
}

.excel-workbook-demo :deep(.northstar-workbook) {
  border: 0;
  border-radius: 0;
}

.excel-workbook-demo :deep(.northstar-grid .rgHeaderCell) {
  border-bottom-color: var(--revo-grid-header-border);
}

.excel-workbook-demo :deep(.filter-excel-actions .rv-btn-primary) {
  background-color: var(--rv-ui-accent);
  color: var(--rv-ui-accent-fg);
}

.excel-workbook-demo :deep(.filter-excel-actions .rv-btn-primary:is(:hover, :active)) {
  background-color: var(--rv-ui-accent-hover);
}

/* Use same-origin SVG masks so the icons retain currentColor in either theme. */
.excel-workbook-demo :deep(.northstar button[data-icon]::before),
.excel-workbook-demo :deep(.northstar .rv-history-controls button::before) {
  width: 14px;
  height: 14px;
  margin-inline-end: 0;
  mask: var(--ns-icon) center / contain no-repeat;
}

.excel-workbook-demo :deep(.northstar [data-icon='find']) {
  --ns-icon: url('@fortawesome/fontawesome-free/svgs/solid/magnifying-glass.svg?no-inline');
}

.excel-workbook-demo :deep(.northstar [data-icon='notes']) {
  --ns-icon: url('@fortawesome/fontawesome-free/svgs/regular/note-sticky.svg?no-inline');
}

.excel-workbook-demo :deep(.northstar [data-icon='export']) {
  --ns-icon: url('@fortawesome/fontawesome-free/svgs/solid/arrow-up-from-bracket.svg?no-inline');
}

.excel-workbook-demo :deep(.northstar [data-icon='linked']) {
  --ns-icon: url('@fortawesome/fontawesome-free/svgs/solid/arrow-up.svg?no-inline');
}

.excel-workbook-demo :deep(.northstar [data-icon='filter']) {
  --ns-icon: url('@fortawesome/fontawesome-free/svgs/solid/chevron-down.svg?no-inline');
}

.excel-workbook-demo :deep(.northstar .rv-history-controls button[aria-label^='Undo']) {
  --ns-icon: url('@fortawesome/fontawesome-free/svgs/solid/rotate-left.svg?no-inline');
}

.excel-workbook-demo :deep(.northstar .rv-history-controls button[aria-label^='Redo']) {
  --ns-icon: url('@fortawesome/fontawesome-free/svgs/solid/rotate-right.svg?no-inline');
}

.excel-workbook-demo :deep(.northstar button[data-icon]),
.excel-workbook-demo :deep(.northstar .rv-history-controls button) {
  min-height: 0;
}

.excel-workbook-demo :deep(.northstar button.northstar-link-pill) {
  line-height: 1;
}

.excel-workbook-demo :deep(.northstar button.northstar-link-pill[data-icon]::before) {
  width: 9px;
  height: 9px;
  transform: rotate(45deg);
}

.excel-workbook-demo :deep(.northstar button.northstar-filter[data-icon]::before) {
  width: 10px;
  height: 10px;
}
</style>
