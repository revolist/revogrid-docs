<template>
  <div class="excel-landing excel-landing--workbook">
    <div class="xl-page-nav">
      <nav class="xl-shell" aria-label="On this page">
        <a
          v-for="section in sections"
          :key="section.id"
          :href="'#' + section.id"
          :aria-current="activeSection === section.id ? 'location' : undefined"
          >{{ section.label }}</a
        >
      </nav>
    </div>
    <ExcelHeroSection :content="content.hero" />
    <ExcelProductSections :content="content" />
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import '@revolist/revogrid-pro/styles.css';
import '@revolist/ui/styles/base.css';
import ExcelHeroSection from './ExcelHeroSection.vue';
import ExcelProductSections from './ExcelProductSections.vue';
import type { ExcelLandingContent } from './excelLandingContent';

defineProps<{ content: ExcelLandingContent }>();
const sections = [
  { id: 'workbook', label: 'Workbook' },
  { id: 'features', label: 'Features' },
  { id: 'integration', label: 'Integration' },
  { id: 'data-grid', label: 'Data grid' },
  { id: 'performance', label: 'Performance' },
  { id: 'core-vs-pro', label: 'Core vs Pro' },
  { id: 'faq', label: 'FAQ' },
];
const activeSection = ref('workbook');
function updateSection() {
  const target = document.getElementById(location.hash.slice(1));
  activeSection.value =
    sections.find(
      (item) => target && document.getElementById(item.id)?.contains(target),
    )?.id ?? 'workbook';
}
onMounted(() => {
  updateSection();
  window.addEventListener('hashchange', updateSection);
});
onUnmounted(() => window.removeEventListener('hashchange', updateSection));
</script>

<style lang="scss">
@use './excelLanding';
</style>
