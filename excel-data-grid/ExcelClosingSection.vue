<template>
  <RevoUiSection product="excel" class="excel-ui-section" />
  <HomeFaq
    id="excel-data-grid-faq"
    class="excel-faq-section rg-faq-section--band"
    :section="faqSection"
    answers-are-html
  />
  <section class="excel-final-cta" aria-labelledby="excel-final-title">
    <div class="excel-grid-pattern" aria-hidden="true"></div>
    <div class="excel-container">
      <span>{{ content.eyebrow }}</span>
      <h2 id="excel-final-title">{{ content.title }}</h2>
      <p>{{ content.description }}</p>
      <div class="excel-actions excel-actions--center">
        <ProDocButton
          :href="content.primary.href"
          data-excel-cta="excel_footer_workbook"
          arrow
          >{{ content.primary.label }}</ProDocButton
        >
        <a
          class="excel-text-link"
          :href="content.secondary.href"
          data-excel-cta="excel_footer_documentation"
          >{{ content.secondary.label }}</a
        >
      </div>
      <small>{{ content.footnote }}</small>
    </div>
  </section>
</template>

<script setup lang="ts">
import RevoUiSection from '../.vitepress/theme/components/revo-ui/RevoUiSection.vue';
import { computed } from 'vue';
import { useData } from 'vitepress';
import HomeFaq from '../.vitepress/theme/home-v2/HomeFaq.vue';
import ProDocButton from '../pro/ProDocButton.vue';
import type { ExcelLandingContent } from './excelLandingContent';

defineProps<{ content: ExcelLandingContent['closing'] }>();
const { frontmatter } = useData();
const faqSection = computed(() => ({
  label: 'FAQ',
  title: 'Common questions',
  items: frontmatter.value.faq?.items ?? [],
}));
</script>

<style scoped>
.excel-faq-section {
  --rg-faq-band-bg: var(--xl-bg);
  --rg-faq-band-border: var(--xl-line-soft);
  --rg-font-green: var(--xl-accent);
  --rg-text: var(--xl-text);
  --rg-text-2: var(--xl-muted);
  --rg-text-3: var(--xl-dim);
  --rg-border: var(--xl-line);
}
/* Excel FAQ already provides the full-width section divider. */
.excel-ui-section.revo-ui-section {
  position: relative;
  border-bottom: 0;
  width: min(calc(100% - 64px), 1220px);
  max-width: none;
  padding-inline: 0;
}
.excel-ui-section.revo-ui-section::before {
  position: absolute;
  top: 0;
  left: 50%;
  width: 100vw;
  border-top: 1px solid var(--xl-line);
  content: '';
  transform: translateX(-50%);
}
.excel-ui-section :deep(.revo-ui-eyebrow) {
  color: var(--xl-accent);
  font: 13px var(--vp-font-family-mono);
  letter-spacing: normal;
  text-transform: none;
}
@media (max-width: 600px) {
  .excel-ui-section.revo-ui-section {
    width: calc(100% - 32px);
  }
}
</style>
