<template>
  <main class="excel-landing">
    <ExcelHeroSection :content="content.hero" />
    <ExcelFeaturesSection />
    <ExcelDeveloperSection :content="content.developer" />
    <ExcelWorkflowCarousel :content="content" />
    <ExcelScaleSection :content="content.scale" />
    <div class="excel-story-body">
      <ExcelPositioningSection :content="content.positioning" />
      <ExcelUseCasesSection :content="content.useCases" />
      <ExcelCapabilitySection :content="content.capability" />
      <ExcelClosingSection :content="content.closing" />
    </div>
  </main>
</template>

<script setup lang="ts">
import '@revolist/revogrid-pro/styles.css';
import ExcelCapabilitySection from './ExcelCapabilitySection.vue';
import ExcelClosingSection from './ExcelClosingSection.vue';
import ExcelDeveloperSection from './ExcelDeveloperSection.vue';
import ExcelHeroSection from './ExcelHeroSection.vue';
import ExcelPositioningSection from './ExcelPositioningSection.vue';
import ExcelScaleSection from './ExcelScaleSection.vue';
import ExcelUseCasesSection from './ExcelUseCasesSection.vue';
import ExcelFeaturesSection from './ExcelFeaturesSection.vue';
import ExcelWorkflowCarousel from './ExcelWorkflowCarousel.vue';
import type { ExcelLandingContent } from './excelLandingContent';

defineProps<{ content: ExcelLandingContent }>();
</script>

<style lang="scss">
@use './excelLanding';
</style>
