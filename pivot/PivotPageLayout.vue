<template>
  <div class="pivot-page" :style="pageStyle">
    <PivotHeroSection :hero="page.hero" :resolve-link="resolvePivotLink" />

    <PivotDemo v-if="page.preview.enabled" :resolve-link="resolvePivotLink" />

    <PivotFeaturesSection :features="page.features" />

    <GanttIntegrations
      v-if="page.integrations.items.length"
      :integrations="page.integrations"
      :resolve-link="resolvePivotLink"
    />

    <PivotUseCases v-if="page.useCases.enabled" />

    <ProAdvancedCallout
      v-if="page.advancedCallout"
      :title="page.advancedCallout.title"
      :section-id="page.advancedCallout.sectionId"
      :product-id="page.catalogProductId"
    />

    <RevoUiSection product="pivot" />
    <div class="container pivot-page-faq">
      <CommercialFaq id="pivot-product-faq" />
    </div>

    <ProCtaBanner
      v-if="page.cta"
      :title="page.cta.title"
      :description="page.cta.description"
      :primary-href="resolvePivotLink(page.cta.primaryHref)"
      :primary-label="page.cta.primaryLabel"
      :primary-target="page.cta.primaryTarget"
      :primary-rel="page.cta.primaryRel"
      :secondary-href="resolvePivotLink(page.cta.secondaryHref)"
      :secondary-label="page.cta.secondaryLabel"
      :secondary-target="page.cta.secondaryTarget"
      :secondary-rel="page.cta.secondaryRel"
    />
  </div>
</template>

<script lang="ts" setup>
import RevoUiSection from '../.vitepress/theme/components/revo-ui/RevoUiSection.vue';
import PivotDemo from '../pro/PivotDemo.vue';
import ProAdvancedCallout from '../pro/ProAdvancedCallout.vue';
import ProCtaBanner from '../pro/ProCtaBanner.vue';
import CommercialFaq from '../pro/CommercialFaq.vue';
import PivotUseCases from '../pro/PivotUseCases.vue';
import GanttIntegrations from '../gantt/GanttIntegrations.vue';
import PivotFeaturesSection from './page-layout/PivotFeaturesSection.vue';
import PivotHeroSection from './page-layout/PivotHeroSection.vue';
import { usePivotPage } from './page-layout/usePivotPage';

const { page, pageStyle, resolvePivotLink } = usePivotPage();
</script>

<style lang="scss" src="./page-layout/pivot-page-layout.scss"></style>
