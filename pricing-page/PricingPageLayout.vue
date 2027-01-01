<template>
  <div class="pricing-page">
    <div v-if="pricingPromo" class="pricing-promo-ribbon" role="note">
      <span class="pricing-promo-label">{{ pricingPromo.label }}</span>
      <span class="pricing-promo-copy">
        <strong>{{ pricingPromo.title }}</strong>
        <span v-if="pricingPromo.description">{{
          pricingPromo.description
        }}</span>
      </span>
    </div>

    <HomePricing
      :section="pricingSection"
      :at="pricingClock"
      @contact-sales="openContactForm('contact')"
      @team-quote="openContactForm('team-quote')"
    />
    <PricingBreakEven :at="pricingClock" />
    <nav class="pricing-container team-links" aria-label="Team purchasing">
      <a :href="linkOf('/guide/licensing')">Count developer seats</a>
      <a :href="linkOf('/enterprise')">Team quote checklist</a>
      <a :href="linkOf('/enterprise-deployment')">Review deployment</a>
    </nav>
    <PricingFeatureComparison :differences="pricingPage.keyDifferences" />
    <PricingEvaluation :evaluation="pricingPage.evaluation" />
    <PricingFaq :faq="faq" />
    <PricingCompareLinks :compare-links="pricingPage.compareLinks" />
    <ContactForm
      :is-visible="showContactForm"
      :intent="contactIntent"
      @close="showContactForm = false"
    />
  </div>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue';
import { usePricingLinks } from './home-design/pricingDesignUtils';
import { useData } from 'vitepress';
import {
  getPricingDifferenceRows,
  getPricingEvaluationFacts,
  resolveCommercialFaqs,
  type CommercialFaqKey,
} from '../commercial/productCatalog';
import ContactForm from '../pro/ContactForm.vue';
import PricingBreakEven from './PricingBreakEven.vue';
import PricingCompareLinks from './PricingCompareLinks.vue';
import PricingEvaluation from './PricingEvaluation.vue';
import PricingFaq from './PricingFaq.vue';
import PricingFeatureComparison from './PricingFeatureComparison.vue';
import HomePricing from './home-design/HomePricing.vue';
import { resolvePlanPrice } from './prices';
import { usePricingClock } from './usePricingClock';
import type {
  PricingFaqData,
  PricingPageData,
  PricingSectionData,
} from './types';

const { linkOf } = usePricingLinks();
const { frontmatter } = useData();
const pricingClock = usePricingClock();
const showContactForm = ref(false);
const contactIntent = ref<'contact' | 'team-quote'>('contact');

const openContactForm = (intent: 'contact' | 'team-quote') => {
  contactIntent.value = intent;
  showContactForm.value = true;
};

const pricingPage = computed(() => {
  const page = frontmatter.value.pricingPage as PricingPageData;
  const evaluationFacts = getPricingEvaluationFacts();
  return {
    ...page,
    keyDifferences: {
      ...page.keyDifferences,
      rows: getPricingDifferenceRows(),
    },
    evaluation: {
      ...page.evaluation,
      options: evaluationFacts.options,
    },
  };
});
const pricingSection = computed(
  () => frontmatter.value.pricing as PricingSectionData,
);
const faq = computed(() => {
  const page = frontmatter.value as {
    commercialFaqKeys?: CommercialFaqKey[];
    faq: PricingFaqData;
  };
  return { ...page.faq, items: resolveCommercialFaqs(page.commercialFaqKeys) };
});
const pricingPromo = computed(
  () => resolvePlanPrice('light', pricingClock.value).promotion,
);
</script>

<style lang="scss" scoped>
.pricing-page {
  --green: var(--vp-c-brand-3);
  --purple: oklch(0.65 0.22 290);
  --pricing-panel-fill: var(--rg-bg-2);
  --pricing-panel-border: var(--rg-border);
  --pricing-panel-radius: 12px;
  overflow-x: clip;
}

:global(.dark) .pricing-page {
  --green: var(--vp-c-brand-3);
}

.team-links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px 24px;
  padding-bottom: 32px;

  a {
    padding: 10px 0;
    color: var(--vp-c-brand-1);
    font-size: 14px;
    font-weight: 400;
    text-decoration: none;
  }
}

.pricing-promo-ribbon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px 14px;
  margin: 0;
  padding: 10px max(24px, calc((100vw - 1200px) / 2 + 24px));
  background: color-mix(in srgb, var(--rg-font-green) 8%, transparent);
  text-align: center;

  strong {
    color: var(--rg-text);
    font-size: 13px;
    font-weight: 700;
    line-height: 1.35;
  }
}

.pricing-promo-copy {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 4px 8px;
  color: var(--rg-text-2);
  font-size: 13px;
  line-height: 1.45;
}

.pricing-promo-label {
  flex: 0 0 auto;
  color: #fff;
  border: 1px solid var(--rg-font-green);
  border-radius: 999px;
  background: var(--rg-font-green);
  padding: 5px 10px;
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
  text-transform: uppercase;
}

:deep(.pricing-container) {
  width: min(1100px, calc(100% - 48px));
  margin: 0 auto;
}

:deep(.pricing-section-heading) {
  color: var(--rg-text);
  font-size: clamp(24px, 3vw, 32px);
  line-height: 1.2;
  letter-spacing: -0.02em;
  margin: 0 0 34px;
  text-align: center;
}

:global(body:has(.pricing-page) .VPFooter hr) {
  width: 100vw;
  max-width: 100vw;
  margin-right: calc((100% - 100vw) / 2);
  margin-left: calc((100% - 100vw) / 2);
  box-sizing: border-box;
}

@media (max-width: 520px) {
  .pricing-promo-ribbon {
    padding-right: 18px;
    padding-left: 18px;
  }

  :deep(.pricing-container) {
    width: min(100% - 32px, 1100px);
  }
}

@media (min-width: 768px) and (max-width: 800px) {
  :global(body:has(.pricing-page) .VPNavBar .content) {
    flex: 1 1 auto;
    width: auto;
    min-width: 0;
  }

  :global(body:has(.pricing-page) .VPNavBar .content-body) {
    min-width: 0;
  }

  :global(body:has(.pricing-page) .VPNavBarMenu),
  :global(body:has(.pricing-page) .VPNavBarExtra) {
    display: none;
  }

  :global(body:has(.pricing-page) .VPNavBarHamburger) {
    display: flex;
  }
}
</style>
