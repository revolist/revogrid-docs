<template>
  <div class="excel-workflow-carousel">
    <span
      v-for="feature in section.items"
      :id="feature.id"
      :key="feature.id"
      class="workflow-anchor"
      aria-hidden="true"
    ></span>
    <HomeCapabilitiesSection :section="section" sync-hash>
      <template #preview="{ feature }">
        <div
          :id="`rg-showcase-panel-${feature.id}`"
          class="workflow-preview"
          role="tabpanel"
          :aria-labelledby="`rg-showcase-tab-${feature.id}`"
        >
          <div class="workflow-preview__bar" aria-label="Example view">
            <SegmentedSwitch
              :value="codeFor === feature.id ? 'code' : 'preview'"
              :options="viewOptions"
              aria-label="Example view"
              role="group"
              :on-change="
                (value) => (codeFor = value === 'code' ? feature.id : '')
              "
            />
            <div
              v-if="feature.id === 'remote-data'"
              ref="remoteModeTarget"
              class="workflow-preview__mode-target"
            />
          </div>
          <ExcelHighlightedCode
            v-show="codeFor === feature.id"
            class="workflow-source"
            :code="sources[feature.id]"
            language="vue"
            :label="`${feature.title} example source`"
          />
          <component
            v-show="codeFor !== feature.id"
            :is="demos[feature.id].component"
            :key="feature.id"
            :content="demos[feature.id].content"
            v-bind="
              feature.id === 'remote-data'
                ? { modeTarget: remoteModeTarget }
                : {}
            "
            embedded
          />
        </div>
      </template>
    </HomeCapabilitiesSection>
  </div>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue';
import { VueSegmentedSwitch as SegmentedSwitch } from '@revolist/ui/vue-segmented-switch';
import '@revolist/ui/styles.css';
import ExcelHighlightedCode from './ExcelHighlightedCode.vue';
import clipboardSource from './workflow-examples/ClipboardExample.vue?raw';
import editingSource from './workflow-examples/EditingExample.vue?raw';
import filteringSource from './workflow-examples/FilteringExample.vue?raw';
import structureSource from './workflow-examples/StructureExample.vue?raw';
import groupingSource from './workflow-examples/GroupingExample.vue?raw';
import treeSource from './workflow-examples/TreeExample.vue?raw';
import remoteSource from './workflow-examples/RemoteExample.vue?raw';
import HomeCapabilitiesSection from '../.vitepress/theme/home-v2/capabilities/HomeCapabilitiesSection.vue';
import ExcelClipboardSection from './ExcelClipboardSection.vue';
import ExcelEditingSection from './ExcelEditingSection.vue';
import ExcelFilteringSection from './ExcelFilteringSection.vue';
import ExcelStructureSection from './ExcelStructureSection.vue';
import ExcelGroupingSection from './ExcelGroupingSection.vue';
import ExcelTreeSection from './ExcelTreeSection.vue';
import ExcelRemoteSection from './ExcelRemoteSection.vue';
import type { ExcelLandingContent } from './excelLandingContent';
const codeFor = ref('');
const remoteModeTarget = ref<HTMLElement | null>(null);
const viewOptions = [
  { value: 'preview', label: 'Preview' },
  { value: 'code', label: 'Code' },
];
const sources: Record<string, string> = {
  'copy-paste': clipboardSource,
  editing: editingSource,
  filtering: filteringSource,
  structure: structureSource,
  grouping: groupingSource,
  tree: treeSource,
  'remote-data': remoteSource,
};
const props = defineProps<{ content: ExcelLandingContent }>();
const section = {
  label: 'Beyond the spreadsheet',
  title: 'A full JavaScript data grid underneath',
  description: 'Explore the workflows and try each one in the live grid.',
  items: [
    {
      id: 'copy-paste',
      icon: 'copy',
      title: 'Copy and paste from Excel',
      description: 'Multi-cell ranges, both directions',
      link: '/guide/clipboard',
    },
    {
      id: 'editing',
      icon: 'edit',
      title: 'Spreadsheet editing',
      description: 'Edit cells with keyboard and mouse',
      link: '/guide/editing',
    },
    {
      id: 'filtering',
      icon: 'filter',
      title: 'Filtering and sorting',
      description: 'Column filters and sorting',
      link: '/guide/filters',
    },
    {
      id: 'structure',
      icon: 'columns',
      title: 'Rows and columns',
      description: 'Resize, reorder and pin',
      link: '/guide/column/',
    },
    {
      id: 'grouping',
      icon: 'listCheck',
      title: 'Grouping',
      description: 'Collapsible groups',
      link: '/guide/row/grouping',
    },
    {
      id: 'tree',
      icon: 'tree',
      title: 'Tree data',
      description: 'Parent references from your model',
      link: '/guide/tree-data',
    },
    {
      id: 'remote-data',
      icon: 'server',
      title: 'Remote data',
      description: 'Filter, sort and paging',
      link: '/demo/infinity-scroll',
    },
  ],
};
const demos = computed<Record<string, { component: any; content: any }>>(
  () => ({
    'copy-paste': {
      component: ExcelClipboardSection,
      content: props.content.clipboard,
    },
    editing: { component: ExcelEditingSection, content: props.content.editing },
    filtering: {
      component: ExcelFilteringSection,
      content: props.content.filtering,
    },
    structure: {
      component: ExcelStructureSection,
      content: props.content.structure,
    },
    grouping: {
      component: ExcelGroupingSection,
      content: props.content.grouping,
    },
    tree: { component: ExcelTreeSection, content: props.content.tree },
    'remote-data': {
      component: ExcelRemoteSection,
      content: props.content.remote,
    },
  }),
);
</script>
<style scoped>
.excel-workflow-carousel {
  --rg-text: var(--xl-text);
  --rg-text-2: var(--xl-muted);
  --rg-green: var(--xl-accent);
  --rg-font-green: var(--xl-accent);
  --workflow-bg: var(--xl-bg);
  --rg-bg: var(--workflow-bg);
  --rg-bg-2: var(--xl-soft);
  --rg-border: var(--xl-line);
  background: var(--workflow-bg);
}
:global(html:not(.dark) .excel-workflow-carousel) {
  --workflow-bg: #fff;
}
.excel-workflow-carousel :deep(.rg-showcase-section) {
  background: var(--workflow-bg);
}
.workflow-anchor {
  display: block;
  position: relative;
  top: -80px;
}
.excel-workflow-carousel :deep(.rg-container) {
  width: min(calc(100% - 64px), 1220px);
  margin: 0 auto;
  padding: 0;
}
.excel-workflow-carousel :deep(.rg-section-label) {
  color: var(--xl-accent);
  font: 13px var(--vp-font-family-mono);
  letter-spacing: normal;
  text-transform: none;
  margin-bottom: 12px;
}
.workflow-preview {
  min-width: 0;
  border: 1px solid var(--xl-line);
  border-radius: 16px;
  background: var(--xl-surface);
  overflow: hidden;
}
.workflow-preview__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  padding: 8px 12px;
  border-bottom: 1px solid var(--xl-line);
  --rv-segmented-item-color: var(--xl-muted);
  --rv-segmented-active-color: var(--xl-text);
}
.workflow-preview__mode-target {
  margin-left: auto;
}
.workflow-preview__bar :deep(.rv-segmented-switch-item),
.workflow-preview__bar :deep(.rv-segmented-switch-item.on) {
  font-size: 13px;
  font-weight: 400;
}
.workflow-source {
  max-height: 480px;
  overflow: auto;
  padding: 18px;
}
.workflow-source :deep(pre) {
  margin: 0;
  font: 12px/1.6 var(--xl-mono);
}
.workflow-preview :deep(.excel-story-section) {
  padding: 0;
  border: 0;
}
.workflow-preview :deep(.excel-container) {
  width: 100%;
}
.workflow-preview :deep(.excel-story-heading),
.workflow-preview :deep(.excel-feature-notes),
.workflow-preview :deep(.excel-demo-caption),
.workflow-preview :deep(.excel-editing-aside),
.workflow-preview :deep(.excel-code-note) {
  display: none;
}
.workflow-preview :deep(.excel-transfer-demo),
.workflow-preview :deep(.excel-editing-layout),
.workflow-preview :deep(.excel-tree-layout) {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
}
.workflow-preview :deep(.excel-transfer-demo) {
  margin-top: 0;
  padding: 12px;
}
.workflow-preview :deep(.excel-copy-actions--between) {
  justify-self: center;
  width: auto;
}
.workflow-preview :deep(.excel-transfer-arrow) {
  display: none;
}
.workflow-preview :deep(.excel-grid-card),
.workflow-preview :deep(.excel-filter-demo),
.workflow-preview :deep(.excel-remote-demo) {
  border: 0;
  border-radius: 0;
}
.workflow-preview :deep(.excel-live-grid) {
  --revo-grid-header-font-weight: 500;
}
.workflow-preview :deep(.excel-live-grid .rgCell[data-rgcol='0']),
.workflow-preview :deep(.excel-live-grid--tree .rgCell) {
  font-weight: 500;
}
.workflow-preview :deep(.excel-live-grid--remote .rgCell[data-rgcol='0']) {
  font-weight: 400;
}
.workflow-preview :deep(.excel-remote-demo--embedded .excel-remote-toolbar) {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
}
.workflow-preview
  :deep(.excel-remote-demo--embedded .excel-remote-toolbar label) {
  flex: 1 1 180px;
  min-width: 0;
}
.workflow-preview :deep(.excel-remote-demo--embedded .excel-remote-footer) {
  padding-top: 24px;
  padding-bottom: 12px;
}
.workflow-preview :deep(.excel-remote-demo--embedded .excel-remote-modes) {
  flex: 0 0 auto;
}
.workflow-preview :deep(.excel-remote-demo--embedded .excel-remote-request) {
  grid-template-columns: minmax(0, 1fr) auto;
}
.workflow-preview
  :deep(.excel-remote-demo--embedded .excel-remote-request__url) {
  grid-column: auto;
  grid-row: auto;
}
.workflow-preview
  :deep(.excel-remote-demo--embedded .excel-remote-progress small) {
  top: auto;
  right: auto;
  bottom: 9px;
  left: 0;
}
@media (min-width: 1081px) {
  .excel-workflow-carousel :deep(.rg-showcase-layout) {
    row-gap: 0;
  }
  .excel-workflow-carousel :deep(.rg-showcase-copy) {
    display: contents;
  }
  .excel-workflow-carousel :deep(.rg-showcase-heading) {
    grid-column: 1;
    grid-row: 1;
    max-width: 500px;
  }
  .excel-workflow-carousel :deep(.rg-showcase-features) {
    grid-column: 1;
    grid-row: 2;
  }
  .workflow-preview {
    grid-column: 2;
    grid-row: 2;
    margin-top: 12px;
  }
}
@media (max-width: 640px) {
  .excel-workflow-carousel :deep(.rg-container) {
    width: min(calc(100% - 32px), 1220px);
  }
}
</style>
