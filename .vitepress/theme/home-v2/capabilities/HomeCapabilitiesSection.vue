<template>
  <section
    id="capabilities"
    class="rg-section rg-section-soft rg-showcase-section"
  >
    <div class="rg-container rg-showcase-layout">
      <div class="rg-showcase-copy">
        <div class="rg-showcase-heading">
          <div v-if="section?.label" class="rg-section-label rg-left">
            {{ section.label }}
          </div>
          <h2 class="rg-showcase-title" v-html="sectionTitle"></h2>
          <p class="rg-showcase-description">{{ section?.description }}</p>
        </div>

        <CapabilityFeatureList
          :features="features"
          :active-id="activeFeature.id"
          @select="selectedId = $event"
        />
      </div>

      <slot name="preview" :feature="activeFeature">
        <CapabilityPreview
          :feature="activeFeature"
          :example="activeExample"
          :snippet="activeSnippet"
        />
      </slot>
    </div>
  </section>
</template>

<script lang="ts" setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { emphasizeText, type HomeV2Record } from '../homeV2Utils';
import CapabilityFeatureList from './components/CapabilityFeatureList.vue';
import CapabilityPreview from './components/CapabilityPreview.vue';
import { getCapabilityExample } from './examples';
import type { CapabilitySnippet, ShowcaseFeature } from './types';

const props = defineProps<{
  section?: HomeV2Record;
  snippets?: CapabilitySnippet[];
  syncHash?: boolean;
}>();

const sectionTitle = computed(() =>
  emphasizeText(props.section?.title ?? '', props.section?.emphasis),
);
const selectedId = ref<string>();
function syncSelectionFromHash() {
  const id = decodeURIComponent(window.location.hash.slice(1));
  if (features.value.some((feature) => feature.id === id))
    selectedId.value = id;
}
onMounted(() => {
  if (props.syncHash) {
    syncSelectionFromHash();
    window.addEventListener('hashchange', syncSelectionFromHash);
  }
});
onUnmounted(() => {
  if (props.syncHash)
    window.removeEventListener('hashchange', syncSelectionFromHash);
});

const fallbackFeature: ShowcaseFeature = {
  id: 'editing',
  icon: 'edit',
  title: 'Spreadsheet editing',
  description:
    'Pick cell references in formulas, undo changes, format cells, and work across multiple ranges.',
  link: '/guide/editing',
};

const features = computed<ShowcaseFeature[]>(() =>
  Array.isArray(props.section?.items)
    ? (props.section.items as ShowcaseFeature[])
    : [fallbackFeature],
);

const activeFeature = computed<ShowcaseFeature>(
  () =>
    features.value.find((feature) => feature.id === selectedId.value) ??
    features.value.find((feature) => feature.id === 'formatting') ??
    features.value.find((feature) => feature.id === 'editing') ??
    features.value[0] ??
    fallbackFeature,
);

const activeSnippet = computed(() =>
  props.snippets?.find(
    ({ framework }) => framework === activeFeature.value.snippet,
  ),
);

const activeExample = computed(() =>
  getCapabilityExample(activeFeature.value.id),
);
</script>

<style lang="scss" scoped>
@use './styles/section';
</style>
