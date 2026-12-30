<template>
  <section class="pricing-container" aria-labelledby="pricing-break-even-title">
    <h2 id="pricing-break-even-title" class="break-even-title">
      When does <span class="title-brand">RevoGrid</span> pay for itself?
    </h2>
    <div class="break-even-layout">
      <div class="rate-control">
        <div class="hourly-cost">
          <label for="pricing-hourly-cost">{{ hourlyCostLabel }}</label>
          <strong>${{ hourlyCost }}/h</strong>
        </div>
        <SingleValueSlider
          id="pricing-hourly-cost"
          v-model="hourlyCost"
          v-bind="sliderAccessibility"
          :min="25"
          :max="150"
          :step="5"
        />
        <div class="rate-markers" aria-hidden="true">
          <span>$25</span>
          <span>$75</span>
          <span>$150</span>
        </div>
      </div>

      <div class="break-even-outcome">
        <dl class="break-even-results" aria-live="polite">
          <div v-for="plan in plans" :key="plan.name">
            <dt>
              <VueBadge
                class="plan-badge"
                shape="rounded"
                :variant="plan.badgeVariant"
              >
                {{ plan.name }}
              </VueBadge>
              <span class="annual-price">${{ plan.annualPrice }}/year</span>
            </dt>
            <dd>{{ plan.hours }} <span>hours/year</span></dd>
          </div>
        </dl>
        <p>Per developer license. Excludes integration costs.</p>
      </div>
    </div>
  </section>
</template>

<script lang="ts" setup>
import { SingleValueSlider } from '@revolist/ui/vue';
import { VueBadge } from '@revolist/ui/vue-badge';
import '@revolist/ui/styles.css';
import { computed, ref } from 'vue';
import {
  getCalculatorPlans,
  type PriceTimestamp,
} from '../commercial/productCatalog';

const props = defineProps<{ at: PriceTimestamp }>();
const hourlyCostLabel = 'Developer hourly cost';
const hourlyCost = ref(25);
const sliderAccessibility = computed(() => ({
  ariaLabel: hourlyCostLabel,
  ariaValueText: `$${hourlyCost.value} per hour`,
}));
const formatHours = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 1,
});
const plans = computed(() =>
  getCalculatorPlans(props.at)
    .filter((plan) => plan.id !== 'open-source')
    .map((plan) => ({
      ...plan,
      badgeVariant:
        plan.id === 'pro-advanced' ? ('accent' as const) : ('neutral' as const),
      hours: formatHours.format(plan.annualPrice / hourlyCost.value),
    })),
);
</script>

<style lang="scss" scoped>
.break-even-title {
  margin: 0 0 32px;
  color: var(--rg-text);
  font-size: 24px;
  font-weight: 400;
  line-height: 1.25;
  text-align: center;
}

.title-brand {
  color: var(--rg-font-green);
}

.break-even-layout {
  --break-even-padding: clamp(18px, 3vw, 32px);
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin-bottom: 10px;
  overflow: clip;
  color: var(--rg-text);
  border: 1px solid var(--pricing-panel-border);
  border-radius: var(--pricing-panel-radius);
}

.rate-control {
  padding: var(--break-even-padding);
  background: var(--pricing-panel-fill);
  font-size: 14px;

  :deep(.rv-single-slider) {
    --slider-thumb-size: 24px;
    --slider-track-height: 8px;
    --slider-color: var(--rg-border-hover);
    --slider-thumb-bg: var(--rg-bg);
    --range-color: var(--rg-font-green);
    display: block;
    height: 44px;
  }
}

.hourly-cost,
.rate-markers {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  color: var(--rg-text-2);
}

.hourly-cost strong {
  color: var(--rg-text);
  font-size: 22px;
  white-space: nowrap;
}

.rate-markers {
  position: relative;
  font-size: 13px;
  line-height: 1.25;

  span:nth-child(2) {
    position: absolute;
    left: 40%;
    transform: translateX(-50%);
  }
}

.break-even-results {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin: 0;

  dt {
    --rv-ui-text-muted: var(--rg-text);
    --rv-ui-selected-bg: var(--vp-c-brand-soft);
    --rv-ui-selected-accent-fg: var(--rg-font-green);
  }

  :deep(.plan-badge.rv-badge) {
    min-height: 0;
    padding: 3px 8px;
    border: 1px solid var(--rg-border-hover);
    border-radius: 6px;
    font-size: 12px;
    font-weight: 500;
    line-height: 1.25;
  }

  :deep(.plan-badge.rv-badge--neutral) {
    background: var(--rg-bg);
  }

  :deep(.plan-badge.rv-badge--accent) {
    border-color: color-mix(
      in srgb,
      var(--rg-font-green) 28%,
      var(--rg-border)
    );
  }

  .annual-price {
    display: block;
    margin-top: 6px;
    color: var(--rg-text-2);
    font-size: 13px;
    line-height: 1.4;
  }

  dd {
    display: flex;
    align-items: baseline;
    gap: 5px;
    margin: 6px 0 0;
    color: var(--rg-font-green);
    font-size: 34px;
    font-variant-numeric: tabular-nums;
    font-weight: 650;
    line-height: 1.15;
    white-space: nowrap;

    span {
      font-size: 13px;
      font-weight: 400;
    }
  }
}

.break-even-outcome {
  padding: var(--break-even-padding);

  p {
    margin: 12px 0 0;
    color: var(--rg-text-2);
    font-size: 13px;
    line-height: 1.5;
  }
}

@media (max-width: 760px) {
  .break-even-title {
    font-size: 21px;
    text-align: start;
  }

  .break-even-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .break-even-results {
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;

    > div {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    dd {
      margin: 0;
      font-size: 28px;
    }
  }
}
</style>
