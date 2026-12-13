<script setup lang="ts">
import { computed } from 'vue';
import FontAwesomeSvgIcon from '../.vitepress/theme/home-v2/FontAwesomeSvgIcon.vue';
import ShowcaseViewIcon from '../.vitepress/theme/home-v2/hero/showcase/ShowcaseViewIcon.vue';

const props = defineProps<{ topic: string }>();
const productViews: Readonly<Record<string, string | undefined>> = {
  'Data Grid': 'grid',
  Pivot: 'pivot',
  Charts: 'charts',
  Gantt: 'gantt',
  Scheduler: 'scheduler',
  Kanban: 'kanban',
};
const view = computed(() => productViews[props.topic]);
</script>

<template>
  <ShowcaseViewIcon v-if="view" :view="view" />
  <FontAwesomeSvgIcon
    v-else-if="topic === 'Product updates'"
    class="blog-updates-icon"
    name="bullhorn"
  />
</template>

<style scoped>
.blog-updates-icon {
  flex: none;
  width: 1.05em;
  height: 1.05em;
  color: var(--blog-accent, var(--vp-c-brand-1));
}
.blog-updates-icon :deep(svg) {
  fill: currentColor;
}
</style>
