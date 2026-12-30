<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import {
  defineWorksheetTabs,
  type WorksheetTabsHandle,
  type WorksheetTabsOptions,
} from '@revolist/revogrid-pro/worksheet-tabs';
import { REPORTS, type ReportId } from './report-state';

const props = defineProps<{ report: ReportId }>();
const emit = defineEmits<{ select: [report: ReportId] }>();
const host = ref<HTMLElement>();
let tabs: WorksheetTabsHandle | undefined;
const reportColors: Record<ReportId, string> = {
  'profit-loss': '#2563eb',
  'balance-sheet': '#6366f1',
  'cash-flow': '#00897b',
  'budget-forecast': '#1a7f52',
  'pivot-analysis': '#7c3aed',
  'general-ledger': '#64748b',
  'period-close': '#c2410c',
};
const sheets = REPORTS.map(([id, name]) => ({
  id,
  name,
  color: reportColors[id],
}));
const localeText = {
  worksheets: 'Financial reports',
  allWorksheets: 'All financial reports',
  noWorksheets: 'No reports',
};

function options(): WorksheetTabsOptions {
  return {
    sheets,
    localeText,
    activeId: props.report,
    onSelect(id) {
      const report = sheets.find((sheet) => sheet.id === id);
      if (report) emit('select', report.id);
    },
  };
}

onMounted(() => {
  if (host.value) tabs = defineWorksheetTabs(host.value, options());
});
watch(
  () => props.report,
  () => tabs?.update(options()),
);
onBeforeUnmount(() => tabs?.destroy());
</script>

<template>
  <div ref="host" class="fr-workspace-tabs vp-raw" />
</template>

<style scoped>
.fr-workspace-tabs {
  flex: none;
  min-width: 0;
  --rv-worksheet-bar: var(--fr-sheetbar);
  --rv-worksheet-panel: var(--fr-surface);
  --rv-worksheet-border: var(--fr-line);
  --rv-worksheet-text: var(--fr-text);
  --rv-worksheet-muted: var(--fr-muted);
  --rv-worksheet-hover: var(--fr-accent-soft);
  --rv-worksheet-radius: 16px;
}
</style>
