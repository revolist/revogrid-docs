<template>
  <section class="calculator" aria-labelledby="first-year-calculator-title">
    <h3 id="first-year-calculator-title">Estimate your first-year cost</h3>
    <p class="estimate-note">
      Worked example: 100 hours to build and maintain a grid in-house, or 32
      hours to integrate and maintain a library, at $100/hr. Replace the hours,
      rate, and plan with your own estimates. Prices are in USD.
    </p>

    <div class="rate-heading">
      <label for="first-year-rate">{{ rateLabel }}</label>
      <strong>{{ money.format(rate) }}/hr</strong>
    </div>
    <SingleValueSlider
      id="first-year-rate"
      v-model="rate"
      :aria-label="rateLabel"
      :aria-value-text="rateLabelValue"
      :min="25"
      :max="300"
      :step="5"
    />
    <div class="rate-scale" aria-hidden="true">
      <span>$25/hr</span>
      <span>$300/hr</span>
    </div>

    <div class="options">
      <div
        v-for="option in options"
        :key="option.id"
        class="option"
        role="group"
        :aria-labelledby="option.id"
      >
        <p :id="option.id" class="option-title">{{ option.label }}</p>
        <template v-for="field in option.fields" :key="field.key">
          <div class="estimate-field">
            <label :for="'first-year-' + field.key">{{ field.label }}</label>
            <div class="estimate-input">
              <input
                :id="'first-year-' + field.key"
                v-model.number="estimates[field.key]"
                :aria-describedby="
                  fieldErrors[field.key]
                    ? 'first-year-error-' + field.key
                    : 'first-year-unit-' + field.key
                "
                :aria-invalid="Boolean(fieldErrors[field.key])"
                type="number"
                min="0"
                step="any"
                inputmode="decimal"
                required
              />
              <span :id="'first-year-unit-' + field.key">{{ field.unit }}</span>
            </div>
          </div>
          <p
            v-if="fieldErrors[field.key]"
            :id="'first-year-error-' + field.key"
            class="field-error"
          >
            {{ fieldErrors[field.key] }}
          </p>
        </template>
        <template v-if="option.id === 'first-year-library-option'">
          <div class="estimate-field">
            <label for="first-year-plan">Library plan</label>
            <select id="first-year-plan" v-model="selectedPlan">
              <option v-for="plan in plans" :key="plan.id" :value="plan.id">
                {{ plan.name }} · {{ money.format(plan.annualPrice) }}/yr
              </option>
              <option value="custom">Other library or quote</option>
            </select>
          </div>
          <template v-if="selectedPlan === 'custom'">
            <div class="estimate-field">
              <label for="first-year-custom-license">First-year licenses</label>
              <div class="estimate-input">
                <input
                  id="first-year-custom-license"
                  v-model.number="customLicense"
                  :aria-describedby="
                    licenseError
                      ? 'first-year-license-error'
                      : 'first-year-custom-unit'
                  "
                  :aria-invalid="Boolean(licenseError)"
                  type="number"
                  min="0"
                  step="any"
                  inputmode="decimal"
                  required
                />
                <span id="first-year-custom-unit">USD</span>
              </div>
            </div>
            <p
              v-if="licenseError"
              id="first-year-license-error"
              class="field-error"
            >
              {{ licenseError }}
            </p>
          </template>
          <template v-else-if="selectedPlan !== 'open-source'">
            <div class="estimate-field">
              <label for="first-year-seats">Developer licenses</label>
              <div class="estimate-input">
                <input
                  id="first-year-seats"
                  v-model.number="seats"
                  :aria-describedby="
                    seatError ? 'first-year-seat-error' : undefined
                  "
                  :aria-invalid="Boolean(seatError)"
                  type="number"
                  min="1"
                  step="1"
                  inputmode="numeric"
                  required
                />
              </div>
            </div>
            <p v-if="seatError" id="first-year-seat-error" class="field-error">
              {{ seatError }}
            </p>
            <div v-else class="estimate-field">
              <span>First-year licenses</span>
              <output for="first-year-plan first-year-seats">
                {{ money.format(licenseTotal) }}
              </output>
            </div>
          </template>
        </template>
      </div>
    </div>

    <div v-if="validEstimates" class="results">
      <div v-for="result in results" :key="result.label" class="result">
        <span>{{ result.label }}</span>
        <strong>{{ money.format(result.total) }}</strong>
        <div class="cost-track" aria-hidden="true">
          <div
            class="cost-bar"
            :class="{ 'library-bar': result.label === 'Use a library' }"
            :style="{ width: result.width }"
          />
        </div>
      </div>
    </div>
    <p class="difference" role="status" aria-atomic="true">
      {{
        validEstimates
          ? differenceLabel
          : 'Enter valid amounts to compare costs.'
      }}
    </p>
    <p v-if="validEstimates" class="estimate-note">{{ breakEvenLabel }}</p>
  </section>
</template>

<script lang="ts" setup>
import { SingleValueSlider } from '@revolist/ui/vue';
import '@revolist/ui/styles.css';
import { computed, reactive, ref } from 'vue';
import {
  getCalculatorPlans,
  type PurchasablePlanId,
} from '../commercial/productCatalog';
import { usePricingClock } from '../pricing-page/usePricingClock';

const rateLabel = 'Engineering cost per hour';
const rate = ref(100);
const rateLabelValue = computed(() => `$${rate.value} per hour`);
const pricingClock = usePricingClock();
const plans = computed(() => getCalculatorPlans(pricingClock.value));
const selectedPlan = ref<'open-source' | PurchasablePlanId | 'custom'>(
  'open-source',
);
const customLicense = ref<number | string>(0);
const seats = ref<number | string>(1);

const estimates = reactive<
  Record<
    'build' | 'buildMaintenance' | 'integration' | 'libraryMaintenance',
    number | string
  >
>({
  build: 80,
  buildMaintenance: 20,
  integration: 24,
  libraryMaintenance: 8,
});

const options = [
  {
    id: 'first-year-build-option',
    label: 'Build in-house',
    fields: [
      { key: 'build', label: 'Build and test', unit: 'hrs' },
      { key: 'buildMaintenance', label: 'First-year maintenance', unit: 'hrs' },
    ],
  },
  {
    id: 'first-year-library-option',
    label: 'Use a library',
    fields: [
      { key: 'integration', label: 'Evaluate and integrate', unit: 'hrs' },
      {
        key: 'libraryMaintenance',
        label: 'First-year maintenance',
        unit: 'hrs',
      },
    ],
  },
] as const;

const money = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});

function isNonNegative(value: number | string): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

const fieldErrors = computed(() =>
  Object.fromEntries(
    Object.entries(estimates).map(([field, value]) => [
      field,
      isNonNegative(value) ? '' : 'Enter zero or more hours.',
    ]),
  ),
);
const licenseError = computed(() =>
  selectedPlan.value === 'custom' && !isNonNegative(customLicense.value)
    ? 'Enter a license cost of zero or more.'
    : '',
);
const seatError = computed(() => {
  if (selectedPlan.value === 'custom' || selectedPlan.value === 'open-source') {
    return '';
  }
  return typeof seats.value === 'number' &&
    Number.isInteger(seats.value) &&
    seats.value >= 1
    ? ''
    : 'Enter a whole number of developer licenses (at least 1).';
});
const validEstimates = computed(
  () =>
    !Object.values(fieldErrors.value).some(Boolean) &&
    !licenseError.value &&
    !seatError.value,
);

const licenseTotal = computed(() => {
  if (selectedPlan.value === 'custom') return Number(customLicense.value);
  const plan = plans.value.find(
    (candidate) => candidate.id === selectedPlan.value,
  );
  return (plan?.annualPrice ?? 0) * Number(seats.value);
});

const buildTotal = computed(
  () =>
    (Number(estimates.build) + Number(estimates.buildMaintenance)) * rate.value,
);
const libraryLabor = computed(
  () =>
    (Number(estimates.integration) + Number(estimates.libraryMaintenance)) *
    rate.value,
);
const libraryTotal = computed(() => libraryLabor.value + licenseTotal.value);
const breakEvenLabel = computed(() => {
  const licenseBudget = buildTotal.value - libraryLabor.value;
  if (licenseBudget < 0)
    return 'Library labor already costs more than building in-house, even with no license fees.';
  return `Break-even license cost: ${money.format(licenseBudget)} total in year one.`;
});

const results = computed(() => {
  const maxCost = Math.max(buildTotal.value, libraryTotal.value, 1);
  return [
    { label: 'Build in-house', total: buildTotal.value },
    { label: 'Use a library', total: libraryTotal.value },
  ].map((result) => ({
    ...result,
    width: `${(result.total / maxCost) * 100}%`,
  }));
});

const differenceLabel = computed(() => {
  const difference = buildTotal.value - libraryTotal.value;
  if (Math.abs(difference) < 0.005) return 'Both options cost about the same.';
  const cheaperOption =
    difference > 0 ? 'Using a library' : 'Building in-house';
  return `${cheaperOption} costs ${money.format(Math.abs(difference))} less in year one.`;
});
</script>

<style scoped>
.calculator {
  margin: 1.5rem 0;
  padding: clamp(1rem, 3vw, 1.5rem);
  border-radius: 16px;
  background: var(--vp-c-bg-soft);
}

.calculator h3 {
  margin: 0;
}

.calculator h3 + .estimate-note {
  margin-bottom: 1rem;
}

.rate-heading,
.rate-scale {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 0.75rem;
}

.rate-heading {
  font-size: 0.875rem;
  font-weight: 500;
}

.rate-heading strong {
  font-weight: 500;
  white-space: nowrap;
}

.rate-scale,
.estimate-note {
  color: var(--vp-c-text-2);
  font-size: 0.75rem;
}

.rate-scale {
  margin-top: -0.5rem;
}

.calculator :deep(.rv-single-slider) {
  --slider-thumb-size: 24px;
  --slider-track-height: 7px;
  --slider-color: var(--vp-c-divider);
  --slider-thumb-bg: var(--vp-c-bg);
  --range-color: var(--vp-c-brand-1);
  height: 44px;
}

.options,
.results {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
  gap: 0.75rem 1rem;
  margin-top: 1rem;
}

.results {
  margin-top: 1.75rem;
}

.option {
  min-width: 0;
  margin: 0;
  padding: 0.75rem;
  border-radius: 12px;
  background: var(--vp-c-bg);
}

.option .option-title {
  margin: 0 0 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
}

.estimate-field {
  display: flex;
  min-height: 44px;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.375rem;
  color: var(--vp-c-text-2);
  font-size: 0.8rem;
  line-height: 1.35;
}

.estimate-field:last-child {
  margin-bottom: 0;
}

.option .field-error {
  margin: 0 0 0.5rem;
  color: var(--vp-c-danger-1);
  font-size: 0.8rem;
  line-height: 1.4;
}

.estimate-input {
  display: grid;
  grid-template-columns: minmax(0, 4.5rem) 2rem;
  align-items: center;
  gap: 0.375rem;
  flex: none;
}

.estimate-input input,
.estimate-field select {
  width: 100%;
  padding: 0.375rem 0.5rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 0.875rem;
  font-variant-numeric: tabular-nums;
}

.estimate-field select {
  appearance: auto;
  width: auto;
  min-width: 0;
  max-width: 75%;
}

.options :is(input, select):focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}

.result {
  display: grid;
  gap: 0.25rem;
  color: var(--vp-c-text-2);
  font-size: 0.8rem;
}

.result strong {
  color: var(--vp-c-text-1);
  font-size: 1.5rem;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

.cost-track {
  height: 6px;
  overflow: hidden;
  border-radius: 6px;
  background: var(--vp-c-divider);
}

.cost-bar {
  height: 100%;
  border-radius: inherit;
  background: var(--vp-c-text-2);
}

.library-bar {
  background: var(--vp-c-brand-1);
}

.calculator .difference {
  margin: 0.75rem 0 0;
  font-size: 0.875rem;
  font-weight: 500;
}

.calculator .estimate-note {
  margin: 0.5rem 0 0;
}
</style>
