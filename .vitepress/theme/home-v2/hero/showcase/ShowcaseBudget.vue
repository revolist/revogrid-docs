<template>
  <figure class="showcase-panel chart">
    <figcaption class="chart-caption">
      <div class="chart-heading">
        <span>{{ labels.budgetByProject }}</span>
        <strong>{{ money(portfolioTotals.budget) }}</strong>
      </div>
      <span class="chart-legend">
        <span><i class="chart-legend-spent" />{{ labels.spent }}</span>
        <span><i class="chart-legend-remaining" />{{ labels.remaining }}</span>
      </span>
    </figcaption>
    <div class="chart-main" :style="{ '--tick-gap': tickGap + '%' }">
      <div class="chart-axis">
        <span
          v-for="(value, index) in ticks"
          :key="value"
          :style="{ top: index * tickGap + '%' }"
          >{{ shortMoney(value) }}</span
        >
      </div>
      <div class="chart-plot">
        <div
          v-for="(project, index) in chartProjects"
          :key="project.id"
          class="chart-column"
          :style="{
            '--series-color': project.color,
            '--budget': project.budget / maxBudget,
            '--spent-share': project.spent / project.budget,
            '--entry-order': index,
          }"
        >
          <div class="chart-track">
            <div
              class="chart-bar"
              :class="{ 'chart-bar--highlighted': project === featured }"
              :data-showcase-focus="project === featured ? 'charts' : undefined"
            >
              <i class="chart-spent" />
              <i class="chart-remaining" />
            </div>
            <span class="chart-value">{{ shortMoney(project.budget) }}</span>
            <div
              v-if="project === featured"
              class="showcase-popover chart-tooltip"
            >
              <strong><i class="showcase-dot" />{{ project.name }}</strong>
              <span
                >{{ labels.spent }} <b>{{ money(project.spent) }}</b></span
              >
              <span
                >{{ labels.remaining }}
                <b>{{ money(project.budget - project.spent) }}</b></span
              >
            </div>
          </div>
          <span class="chart-label">
            <span class="chart-name"
              >{{ project.name
              }}<small>{{ labels[project.stream] }}</small></span
            >
            <span class="chart-short-name">{{
              labels['chart' + project.id] ?? project.id
            }}</span>
            <span class="chart-id">{{ project.id }}</span>
          </span>
        </div>
      </div>
      <div class="chart-groups">
        <span
          v-for="group in chartGroups"
          :key="group.stream"
          :style="{ gridColumn: 'span ' + group.members.length }"
        >
          {{ labels[group.stream] }}
        </span>
      </div>
    </div>
  </figure>
</template>

<script setup lang="ts">
import {
  largestBudgetProject as featured,
  projects,
  portfolioTotals,
  useShowcaseFormatting,
  type ShowcaseLabels,
} from './showcaseData';
import { workstreams } from './showcasePortfolio';

defineProps<{ labels: ShowcaseLabels }>();
const { money, shortMoney } = useShowcaseFormatting();
const chartGroups = workstreams.map((stream) => ({
  stream,
  members: projects.filter((project) => project.stream === stream),
}));
const chartProjects = chartGroups.flatMap((group) => group.members);
const tickStep = 50; // Portfolio budgets are expressed in thousands of dollars.
const intervals = Math.ceil(featured.budget / tickStep);
const maxBudget = intervals * tickStep;
const tickGap = 100 / intervals;
const ticks = Array.from(
  { length: intervals + 1 },
  (_, i) => maxBudget - i * tickStep,
);
</script>

<style scoped src="./budget.css"></style>
