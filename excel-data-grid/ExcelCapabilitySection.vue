<template>
  <section
    id="matrix"
    class="excel-plan-comparison"
    aria-labelledby="matrix-title"
  >
    <div class="excel-plan-comparison__inner">
      <div class="excel-plan-comparison__intro">
        <span class="excel-plan-comparison__label">{{ content.index }}</span>
        <h2 id="matrix-title">{{ content.title }}</h2>
        <p>{{ content.description }}</p>
        <ul class="excel-plan-comparison__benefits">
          <li>
            <span aria-hidden="true">✓</span> Full Pro trial for
            {{ trialDays }} days, no login or key
          </li>
          <li><span aria-hidden="true">✓</span> No per-deployment fee</li>
          <li>
            <span aria-hidden="true">✓</span> Pro Advanced adds original source
            access and Pivot, Kanban, Gantt and Scheduler
          </li>
        </ul>
        <div class="excel-plan-comparison__actions">
          <ProDocButton :href="trialUrl"
            >Start {{ trialDays }}-day Pro trial</ProDocButton
          >
          <a href="/pricing">See pricing →</a>
        </div>
      </div>
      <div
        class="excel-plan-comparison__table-wrap"
        role="region"
        aria-label="Core and Pro feature comparison"
        tabindex="0"
      >
        <table class="excel-plan-comparison__table">
          <caption class="sr-only">
            Core and Pro feature comparison
          </caption>
          <colgroup>
            <col />
            <col />
            <col />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">{{ content.groups[0].title }}</th>
              <th scope="col">Core <small>MIT · free</small></th>
              <th scope="col">
                Pro <small>{{ trialDays }}-day trial</small>
              </th>
            </tr>
          </thead>
          <tbody v-for="(group, index) in content.groups" :key="group.title">
            <tr v-if="index" class="excel-plan-comparison__group">
              <th colspan="2" scope="rowgroup">{{ group.title }}</th>
              <td></td>
            </tr>
            <tr v-for="row in group.rows" :key="row.label">
              <th scope="row">{{ row.label }}</th>
              <td>
                <span
                  :class="row.core ? 'included' : 'unavailable'"
                  :aria-label="
                    row.core ? 'Included in Core' : 'Not included in Core'
                  "
                  >{{ row.core ? '✓' : '–' }}</span
                >
              </td>
              <td>
                <span class="included" aria-label="Included in Pro">✓</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>
<script setup lang="ts">
import { getPlan } from '../commercial/productCatalog';
import ProDocButton from '../pro/ProDocButton.vue';
import type { ExcelLandingContent } from './excelLandingContent';
defineProps<{ content: ExcelLandingContent['capability'] }>();
const trial = getPlan('pro-lite').trial;
const trialDays = trial.durationDays;
const trialUrl = trial.requestUrl ?? '/trial';
</script>
<style scoped>
.excel-plan-comparison {
  padding: 104px 0;
  border-top: 1px solid var(--xl-line);
  background: var(--xl-bg);
  color: var(--xl-text);
}
:global(html:not(.dark) .excel-plan-comparison) {
  background: #fff;
}
.excel-plan-comparison__inner {
  width: min(calc(100% - 64px), 1220px);
  margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
  gap: 48px;
  align-items: start;
}
.excel-plan-comparison__label {
  color: var(--xl-accent);
  font: 13px var(--xl-mono);
}
.excel-plan-comparison h2 {
  margin: 10px 0 16px;
  font-size: 36px;
  line-height: 1.2;
  letter-spacing: -0.7px;
  font-weight: 500;
}
.excel-plan-comparison__intro > p {
  margin: 0;
  color: var(--xl-muted);
  font-size: 16px;
  line-height: 26px;
}
.excel-plan-comparison__benefits {
  list-style: none;
  margin: 28px 0 24px;
  padding: 18px 20px;
  border-radius: 12px;
  background: var(--xl-surface-2);
}
.excel-plan-comparison__benefits li {
  display: flex;
  gap: 10px;
  color: var(--xl-text);
  font-size: 14px;
  line-height: 22px;
}
.excel-plan-comparison__benefits li + li {
  margin-top: 12px;
}
.excel-plan-comparison__benefits li span {
  color: var(--xl-accent);
}
.excel-plan-comparison__actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}
.excel-plan-comparison__actions > a:last-child {
  color: var(--xl-accent);
  font-size: 14px;
  font-weight: 500;
}
.excel-plan-comparison__table-wrap {
  min-width: 0;
  border: 1px solid var(--xl-line);
  border-radius: 14px;
  overflow-x: auto;
  background: var(--xl-surface);
}
.excel-landing .excel-plan-comparison__table {
  display: table;
  margin: 0;
  width: 100%;
  min-width: 460px;
  border-collapse: separate;
  border-spacing: 0;
  table-layout: fixed;
  font-size: 14px;
  line-height: 20px;
}
.excel-plan-comparison__table col:first-child {
  width: 56%;
}
.excel-plan-comparison__table col:nth-child(2),
.excel-plan-comparison__table col:nth-child(3) {
  width: 22%;
}
.excel-plan-comparison__table tr {
  background: transparent;
  border: 0;
}
.excel-plan-comparison__table th,
.excel-plan-comparison__table td {
  padding: 12px 20px;
  border: 0;
  border-bottom: 1px solid var(--xl-line-soft);
  text-align: left;
  vertical-align: middle;
}
.excel-plan-comparison__table thead th {
  background: var(--xl-soft);
  font-weight: 600;
}
.excel-plan-comparison__table thead th:not(:first-child),
.excel-plan-comparison__table td {
  text-align: center;
}
.excel-plan-comparison__table thead th:last-child,
.excel-plan-comparison__group td {
  background: var(--xl-accent-soft);
}
.excel-plan-comparison__table thead small {
  display: block;
  color: var(--xl-muted);
  font-size: 12px;
  font-weight: 400;
}
.excel-landing
  .excel-plan-comparison__table
  tbody
  tr:not(.excel-plan-comparison__group)
  th,
.excel-landing
  .excel-plan-comparison__table
  tbody
  tr:not(.excel-plan-comparison__group)
  td {
  background: var(--xl-surface);
  color: var(--xl-text);
}
.excel-landing
  .excel-plan-comparison__table
  tbody
  tr:not(.excel-plan-comparison__group)
  td:last-child {
  background: color-mix(in srgb, var(--xl-accent) 4%, var(--xl-surface));
}
.excel-landing .excel-plan-comparison__table thead th,
.excel-landing .excel-plan-comparison__table .excel-plan-comparison__group th {
  color: var(--xl-text);
}
.excel-plan-comparison__table tbody th {
  font-weight: 400;
}
.excel-plan-comparison__table
  tbody
  tr:not(.excel-plan-comparison__group)
  td:last-child {
  background: color-mix(in srgb, var(--xl-accent) 4%, var(--xl-surface));
}
.excel-plan-comparison__table .excel-plan-comparison__group th {
  background: var(--xl-soft);
  font-weight: 600;
}
.excel-plan-comparison__table tbody:last-child tr:last-child > * {
  border-bottom: 0;
}
.included {
  color: var(--xl-accent);
  font-weight: 600;
}
.unavailable {
  color: var(--xl-muted);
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
  .excel-plan-comparison__inner {
    grid-template-columns: minmax(0, 1fr);
    gap: 36px;
  }
  .excel-plan-comparison__intro {
    max-width: 620px;
  }
}
@media (max-width: 600px) {
  .excel-plan-comparison {
    padding: 64px 0;
  }
  .excel-plan-comparison__inner {
    width: min(calc(100% - 32px), 1220px);
  }
  .excel-plan-comparison h2 {
    font-size: 30px;
  }
  .excel-plan-comparison__table th,
  .excel-plan-comparison__table td {
    padding: 10px 12px;
  }
}
</style>
