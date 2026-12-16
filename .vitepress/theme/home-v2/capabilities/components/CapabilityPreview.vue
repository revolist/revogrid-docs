<template>
  <div
    :id="`rg-showcase-panel-${feature.id}`"
    class="rg-showcase-product"
    role="tabpanel"
    :aria-labelledby="`rg-showcase-tab-${feature.id}`"
  >
    <div
      v-if="example"
      class="rg-showcase-surface"
      :class="{
        'rg-showcase-surface-spreadsheet': example.surface === 'spreadsheet',
      }"
    >
      <ClientOnly>
        <VGrid
          ref="gridRef"
          :key="example.id"
          class="rg-showcase-grid"
          :theme="gridTheme"
          :source="example.source"
          :columns="example.columns"
          :column-types="example.columnTypes"
          :plugins="example.plugins"
          :event-manager.prop="example.eventManager"
          :filter="gridFilter"
          :readonly="example.readonly"
          :row-headers="example.rowHeaders"
          :can-move-columns="example.canMoveColumns"
          :tree.prop="example.tree"
          :data-grid-formatting.prop="example.formatting"
          :data-grid-formatting-panel.prop="false"
          :data-grid-context-menu.prop="example.contextMenu"
          :row-size="example.rowSize"
          :style="{
            height: `${example.height}px`,
            minHeight: `${example.height}px`,
          }"
          :stretch="true"
          range
          resize
          hide-attribution
        />
      </ClientOnly>
      <div v-if="example.id === 'framework-api'" class="rg-showcase-actions">
        <button type="button" @click="editFirstPrice">Edit first price</button>
      </div>
    </div>

    <div v-if="codeSample" class="rg-showcase-code-panel">
      <div
        class="rg-showcase-code"
        aria-label="RevoGrid configuration example"
        v-html="highlightedCode"
      ></div>
    </div>
    <div v-else class="rg-showcase-info">
      <p>{{ feature.description }}</p>
      <a :href="linkOf(feature.link)">Compare plans</a>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, nextTick, ref, watch } from 'vue';
import { useData } from 'vitepress';
import { codeToHtml } from 'shiki';
import VGrid from '@revolist/vue3-datagrid';
import '@revolist/revogrid-pro/styles.css';
import { useHomeV2Links } from '../../homeV2Utils';
import type {
  CapabilityExample,
  CapabilitySnippet,
  ShowcaseFeature,
} from '../types';

const props = defineProps<{
  feature: ShowcaseFeature;
  example?: CapabilityExample;
  snippet?: CapabilitySnippet;
}>();

const { isDark } = useData();
const { linkOf } = useHomeV2Links();
const gridRef = ref<{ $el?: HTMLRevoGridElement } | HTMLRevoGridElement | null>(
  null,
);
const gridTheme = computed(() => props.example?.theme(isDark.value));
const gridFilter = computed(() =>
  props.example?.syncFilterColumns ? false : props.example?.filter,
);
const codeSample = computed(() => {
  if (props.snippet) return props.snippet;
  if (props.example?.code) return { code: props.example.code, lang: 'tsx' };
});
const highlightedCode = ref('');

function getGrid() {
  const current = gridRef.value;
  if (current && '$el' in current) return current.$el;
  return current && 'scrollToRow' in current ? current : undefined;
}

async function editFirstPrice() {
  const grid = getGrid();
  await grid?.scrollToRow(0);
  await grid?.setCellEdit(0, 'price');
}

watch(
  () => props.example,
  async (example) => {
    if (!example?.syncFilterColumns) return;
    await nextTick();
    const grid = getGrid();
    await grid?.componentOnReady?.();
    if (!grid || props.example !== example) return;
    grid.filter = example.filter;
    grid.columns = example.columns;
  },
  { flush: 'post' },
);

watch(
  codeSample,
  async (sample, _, onCleanup) => {
    highlightedCode.value = '';
    if (!sample) return;

    let active = true;
    onCleanup(() => {
      active = false;
    });
    const code = sample.code
      .replaceAll('__LT__', '<')
      .replaceAll('__GT__', '>');
    const html = await codeToHtml(code, {
      lang: sample.lang,
      theme: 'github-dark-high-contrast',
    });
    if (active) highlightedCode.value = html;
  },
  { immediate: true },
);
</script>

<style lang="scss" scoped>
@use '../styles/preview';
</style>
