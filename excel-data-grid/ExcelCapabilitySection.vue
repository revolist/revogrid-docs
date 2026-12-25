<template>
  <PlanComparison
    section-id="matrix"
    heading-id="matrix-title"
    :content="comparison"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue';
import PlanComparison from '../.vitepress/theme/home-v2/PlanComparison.vue';
import {
  comparisonTrial,
  type PlanComparisonContent,
} from '../.vitepress/theme/home-v2/planComparison';
import type { ExcelLandingContent } from './excelLandingContent';

const props = defineProps<{ content: ExcelLandingContent['capability'] }>();

const comparison = computed<PlanComparisonContent>(() => ({
  ...props.content,
  tableLabel: 'Core and Pro feature comparison',
  plans: [
    { name: 'Core', detail: 'MIT · free' },
    { name: 'Pro', detail: comparisonTrial.detail },
  ],
  groups: props.content.groups.map((group) => ({
    title: group.title,
    rows: group.rows.map((row) => ({
      label: row.label,
      included: [row.core, true],
    })),
  })),
  secondary: { href: '/pricing', label: 'See pricing' },
}));
</script>
