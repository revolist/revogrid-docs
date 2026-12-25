<script setup lang="ts">
import { useData } from 'vitepress';
import FinancialReportLoader from './FinancialReportLoader.vue';
import { computed, ref } from 'vue';
import { useElementSize } from '@vueuse/core';
import RevoGrid from '@revolist/vue3-datagrid';
import type { ColumnRegular } from '@revolist/revogrid';
import './financial-reporting.css';

const props = defineProps<{
  label: string;
  source: Record<string, unknown>[];
  columns: ColumnRegular[];
  height: number;
  fit?: boolean;
}>();

const { isDark } = useData();
const sheet = ref<HTMLElement>();
const { width } = useElementSize(sheet);
const columns = computed(() => {
  if (!props.fit || !width.value || width.value >= 460) return props.columns;
  const available = Math.max(264, width.value - 2);
  const numberWidth = Math.floor(available / 5);
  return props.columns.map((column, index) => ({
    ...column,
    name: column.name?.replace(' 2026', ''),
    size: index === 0 ? available - numberWidth * 3 : numberWidth,
  }));
});
</script>

<template>
  <div
    ref="sheet"
    class="fr-landing-sheet vp-raw"
    :data-rv-color-scheme="isDark ? 'dark' : 'light'"
    :style="{ height: `${height}px` }"
  >
    <ClientOnly>
      <RevoGrid
        :aria-label="label"
        :theme="isDark ? 'darkCompact' : 'compact'"
        :columns="columns"
        :source="source"
        :row-size="28"
        readonly
        hide-attribution
      />
      <template #fallback>
        <FinancialReportLoader :label="`Loading ${label.toLowerCase()}…`" />
      </template>
    </ClientOnly>
  </div>
</template>

<style>
.fr-landing-sheet {
  min-width: 0;
  overflow: hidden;
  --revo-grid-header-height: 28px;
  --revo-grid-cell-padding: 0 7px;
  --revo-grid-header-padding: 0 7px;
}
.fr-landing-sheet revo-grid {
  display: block;
  width: 100%;
  height: 100%;
  font-family: var(--revo-grid-font-family);
  font-size: 13px;
}
.fr-landing-sheet .rgHeaderCell {
  font-weight: 500;
}
.fr-landing-sheet revogr-header::after {
  position: absolute;
  inset: auto 0 0;
  z-index: 2;
  border-bottom: 1px solid var(--fr-grid-header-divider);
  pointer-events: none;
  content: '';
}
.fr-landing-sheet .fr-landing-money {
  text-align: right;
}
</style>
