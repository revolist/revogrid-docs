<template>
  <section
    id="pricing"
    class="rg-section pricing-plans-section"
    aria-labelledby="pricing-page-title"
  >
    <div class="rg-container">
      <PricingSectionHeader
        :section="section"
        heading-level="h1"
        heading-id="pricing-page-title"
      />
      <div class="rg-pricing-grid">
        <HomePricingCard
          v-for="card in pricingCards"
          :key="card.id"
          :card="card"
          @contact-sales="$emit('contact-sales')"
        />
      </div>
      <p v-if="section?.note" class="rg-pricing-note">
        <svg
          class="rg-pricing-note-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path
            d="M12 2.75 5.2 5.7a2 2 0 0 0-1.2 1.84v.96c0 6 3.1 10.15 8 12.75 4.9-2.6 8-6.75 8-12.75v-.96a2 2 0 0 0-1.2-1.84L12 2.75Z"
          />
        </svg>
        <span>{{ section.note }}</span>
      </p>
      <PricingTeamQuote @request-quote="$emit('team-quote')" />
    </div>
  </section>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import { getPlan } from '../../commercial/productCatalog';
import { resolvePlanPrice, type PriceTimestamp } from '../prices';
import type {
  PricingCardData,
  PricingSectionData,
  ResolvedPricingCardData,
} from '../types';
import HomePricingCard from './HomePricingCard.vue';
import PricingTeamQuote from '../PricingTeamQuote.vue';
import PricingSectionHeader from './PricingSectionHeader.vue';

const props = defineProps<{
  section?: PricingSectionData;
  at?: PriceTimestamp;
}>();

defineEmits<{
  (event: 'contact-sales'): void;
  (event: 'team-quote'): void;
}>();

const resolveCard = (card: PricingCardData): ResolvedPricingCardData => {
  if (card.id === 'light') {
    const plan = getPlan('pro-lite');
    const price = resolvePlanPrice('light', props.at);
    return {
      ...card,
      name: plan.name,
      action: plan.actionLabel,
      features: [...plan.pricingHighlights],
      price: `$${price.year}`,
      compareAtPrice: price.compareAtYear
        ? `$${price.compareAtYear}`
        : undefined,
      discountLabel: price.promotion?.discountLabel,
      period: '/ year',
      sub: '',
      billingNote: plan.billingSummary,
      link: price.link,
    };
  }

  if (card.id === 'advanced') {
    const plan = getPlan('pro-advanced');
    const price = resolvePlanPrice('advanced', props.at);
    return {
      ...card,
      name: plan.name,
      action: plan.actionLabel,
      features: [...plan.pricingHighlights],
      price: `$${price.year}`,
      compareAtPrice: price.compareAtYear
        ? `$${price.compareAtYear}`
        : undefined,
      discountLabel: price.promotion?.discountLabel,
      period: '/ year',
      sub: '',
      billingNote: plan.billingSummary,
      link: price.link,
    };
  }

  const plan = getPlan('enterprise');
  return {
    ...card,
    name: plan.name,
    action: plan.actionLabel,
    features: [...plan.pricingHighlights],
    price: 'Custom',
    billingNote: plan.billingSummary,
    link: '#contact-sales',
  };
};

const pricingCards = computed<ResolvedPricingCardData[]>(() =>
  (props.section?.cards ?? []).map(resolveCard),
);
</script>

<style lang="scss" scoped>
.pricing-plans-section {
  padding-top: 64px;
}

:deep(.rg-section-title) {
  max-width: 780px;
  margin-right: auto;
  margin-left: auto;
}

.rg-pricing-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  align-items: stretch;
}

.rg-pricing-note {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: var(--rg-text-2);
  font-size: 14px;
  line-height: 1.5;
  margin: 24px auto 0;
}

.rg-pricing-note-icon {
  flex: 0 0 19.2px;
  width: 19.2px;
  height: 22.4px;
  color: var(--rg-font-green);
}

@media (max-width: 1023px) {
  .rg-pricing-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 720px) and (max-width: 1023px) {
  .rg-pricing-grid > :nth-child(3) {
    grid-column: 1 / -1;
  }
}

@media (max-width: 719px) {
  .pricing-plans-section {
    padding-top: 52px;
  }

  .rg-pricing-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
  }

  .rg-pricing-note {
    align-items: flex-start;
    text-align: left;
  }
}
</style>
