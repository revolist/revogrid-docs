<template>
  <section
    :id="sectionId"
    class="plan-comparison vp-raw"
    :aria-labelledby="headingId"
  >
    <div class="plan-comparison__inner">
      <div class="plan-comparison__intro">
        <span class="plan-comparison__label">{{ content.index }}</span>
        <h2 :id="headingId">{{ content.title }}</h2>
        <p>{{ content.description }}</p>
        <ul class="plan-comparison__benefits">
          <li v-for="benefit in comparisonBenefits" :key="benefit">
            <span aria-hidden="true">✓</span> {{ benefit }}
          </li>
        </ul>
        <div class="plan-comparison__actions">
          <ProDocButton :href="comparisonTrial.href">
            {{ comparisonTrial.label }}
          </ProDocButton>
          <a :href="content.secondary.href">{{ content.secondary.label }} →</a>
        </div>
      </div>
      <div
        class="plan-comparison__table-wrap"
        role="region"
        :aria-label="content.tableLabel"
        tabindex="0"
      >
        <table class="plan-comparison__table">
          <caption class="sr-only">
            {{
              content.tableLabel
            }}
          </caption>
          <colgroup>
            <col class="plan-comparison__feature-col" />
            <col v-for="plan in content.plans" :key="plan.name" />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">{{ content.groups[0].title }}</th>
              <th v-for="plan in content.plans" :key="plan.name" scope="col">
                {{ plan.name }}
                <small v-if="plan.detail">{{ plan.detail }}</small>
              </th>
            </tr>
          </thead>
          <tbody v-for="(group, index) in content.groups" :key="group.title">
            <tr v-if="index" class="plan-comparison__group">
              <th :colspan="content.plans.length" scope="rowgroup">
                {{ group.title }}
              </th>
              <td></td>
            </tr>
            <tr v-for="row in group.rows" :key="row.label">
              <th scope="row">{{ row.label }}</th>
              <td v-for="(plan, tier) in content.plans" :key="plan.name">
                <span
                  :class="row.included[tier] ? 'included' : 'unavailable'"
                  :aria-label="`${row.included[tier] ? 'Included' : 'Not included'} in ${plan.name}`"
                  role="img"
                  >{{ row.included[tier] ? '✓' : '–' }}</span
                >
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import ProDocButton from '../../../pro/ProDocButton.vue';
import {
  comparisonBenefits,
  comparisonTrial,
  type PlanComparisonContent,
} from './planComparison';

defineProps<{
  sectionId?: string;
  headingId: string;
  content: PlanComparisonContent;
}>();
</script>

<style scoped>
.plan-comparison {
  --comparison-bg: #0a0c0b;
  --comparison-surface: #0f1211;
  --comparison-benefits: #151918;
  --comparison-header: #111514;
  --comparison-border: #272c2a;
  --comparison-divider: #1e2221;
  --comparison-text: #edefee;
  --comparison-muted: #9aa3a0;
  --comparison-accent: #3ed18c;
  --comparison-accent-soft: rgba(18, 183, 106, 0.14);
  padding: 104px 0;
  border-top: 1px solid var(--comparison-border);
  background: var(--comparison-bg);
  color: var(--comparison-text);
  font-family: var(--vp-font-family-base);
  line-height: 1.55;
}
:global(html:not(.dark) .plan-comparison) {
  --comparison-bg: #fff;
  --comparison-surface: #fff;
  --comparison-benefits: #f7f8f8;
  --comparison-header: #f4f5f5;
  --comparison-border: #dee1e0;
  --comparison-divider: #edeeed;
  --comparison-text: #101312;
  --comparison-muted: #5f6764;
  --comparison-accent: #0b8a4f;
  --comparison-accent-soft: #e7f7ef;
}
.plan-comparison__inner {
  width: min(calc(100% - 64px), 1220px);
  margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
  gap: 48px;
  align-items: start;
}
.plan-comparison__label {
  color: var(--comparison-accent);
  font:
    13px 'JetBrains Mono',
    var(--vp-font-family-mono);
}
.plan-comparison h2 {
  margin: 10px 0 16px;
  padding: 0;
  border: 0;
  font-size: 36px;
  line-height: 1.2;
  letter-spacing: -0.7px;
  font-weight: 500;
}
.plan-comparison__intro > p {
  margin: 0;
  color: var(--comparison-muted);
  font-size: 16px;
  line-height: 26px;
}
.plan-comparison .plan-comparison__benefits {
  list-style: none;
  margin: 28px 0 24px;
  padding: 18px 20px;
  border-radius: 12px;
  background: var(--comparison-benefits);
}
.plan-comparison__benefits li {
  display: flex;
  gap: 10px;
  color: var(--comparison-text);
  font-size: 14px;
  line-height: 22px;
}
.plan-comparison__benefits li + li {
  margin-top: 12px;
}
.plan-comparison__benefits li span {
  color: var(--comparison-accent);
}
.plan-comparison__actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}
.plan-comparison .plan-comparison__actions > .rg-btn {
  color: #000;
  text-decoration: none;
}
.plan-comparison .plan-comparison__actions > a:last-child {
  text-decoration: none;
  color: var(--comparison-accent);
  font-size: 14px;
  font-weight: 500;
}
.plan-comparison__table-wrap {
  min-width: 0;
  border: 1px solid var(--comparison-border);
  border-radius: 14px;
  overflow-x: auto;
  background: var(--comparison-surface);
}
.plan-comparison .plan-comparison__table {
  display: table;
  overflow: visible;
  margin: 0;
  width: 100%;
  min-width: 460px;
  border-collapse: separate;
  border-spacing: 0;
  table-layout: fixed;
  font-size: 14px;
  line-height: 20px;
}
.plan-comparison__feature-col {
  width: 56%;
}
.plan-comparison .plan-comparison__table:has(col:nth-child(4)) {
  min-width: 620px;
}
.plan-comparison__table:has(col:nth-child(4)) .plan-comparison__feature-col {
  width: 46%;
}
.plan-comparison .plan-comparison__table tr {
  background: transparent;
  border: 0;
}
.plan-comparison__table th,
.plan-comparison__table td {
  padding: 12px 20px;
  border: 0;
  border-bottom: 1px solid var(--comparison-divider);
  text-align: left;
  vertical-align: middle;
  color: var(--comparison-text);
}
.plan-comparison__table thead th {
  background: var(--comparison-header);
  font-weight: 600;
}
.plan-comparison__table thead th:not(:first-child),
.plan-comparison__table td {
  text-align: center;
}
.plan-comparison__table thead th:last-child {
  background: var(--comparison-accent-soft);
}
.plan-comparison__table thead small {
  display: block;
  color: var(--comparison-muted);
  font-size: 12px;
  font-weight: 400;
}
.plan-comparison .plan-comparison__table tbody :is(th, td) {
  background: var(--comparison-surface);
}
.plan-comparison .plan-comparison__table tbody th {
  font-weight: 400;
}
.plan-comparison .plan-comparison__table tbody td:last-child {
  background: color-mix(
    in srgb,
    var(--comparison-accent) 4%,
    var(--comparison-surface)
  );
}
.plan-comparison .plan-comparison__table .plan-comparison__group th {
  background: var(--comparison-header);
  font-weight: 600;
}
.plan-comparison .plan-comparison__table .plan-comparison__group td {
  background: var(--comparison-accent-soft);
}
.plan-comparison__table tbody:last-child tr:last-child > * {
  border-bottom: 0;
}
.included {
  color: var(--comparison-accent);
  font-weight: 600;
}
.unavailable {
  color: var(--comparison-muted);
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
@media (max-width: 900px) {
  .plan-comparison__inner {
    grid-template-columns: minmax(0, 1fr);
    gap: 36px;
  }
  .plan-comparison__intro {
    max-width: 620px;
  }
}
@media (max-width: 600px) {
  .plan-comparison {
    padding: 64px 0;
  }
  .plan-comparison__inner {
    width: min(calc(100% - 32px), 1220px);
  }
  .plan-comparison h2 {
    font-size: 30px;
  }
  .plan-comparison__table th,
  .plan-comparison__table td {
    padding: 10px 12px;
  }
}
</style>
