<template>
  <div
    class="rg-showcase-features"
    role="tablist"
    aria-label="RevoGrid capabilities"
  >
    <div
      v-for="feature in features"
      :key="feature.id"
      class="rg-showcase-feature"
      :class="{ active: feature.id === activeId }"
    >
      <button
        :id="`rg-showcase-tab-${feature.id}`"
        type="button"
        role="tab"
        :aria-selected="feature.id === activeId"
        :aria-controls="`rg-showcase-panel-${feature.id}`"
        @click="$emit('select', feature.id)"
      >
        <span class="rg-showcase-feature-icon">
          <svg
            v-if="outlineIcons[feature.icon]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path :d="outlineIcons[feature.icon]" />
          </svg>
          <FontAwesomeSvgIcon v-else :name="feature.icon" />
        </span>
        <span class="rg-showcase-feature-copy">
          <span class="rg-showcase-feature-heading">
            <span>{{ feature.title }}</span>
          </span>
          <span class="rg-showcase-feature-description">
            {{ feature.description }}
          </span>
        </span>
      </button>
      <a
        class="rg-showcase-doc-link"
        :href="linkOf(feature.link)"
        :aria-label="`${feature.title} documentation`"
      >
        View
        <HomeChevron />
      </a>
    </div>
  </div>
</template>

<script lang="ts" setup>
import FontAwesomeSvgIcon from '../../FontAwesomeSvgIcon.vue';
import HomeChevron from '../../HomeChevron.vue';
import { useHomeV2Links } from '../../homeV2Utils';
import type { ShowcaseFeature } from '../types';

defineProps<{
  features: ShowcaseFeature[];
  activeId: string;
}>();

defineEmits<{
  select: [id: string];
}>();

const { linkOf } = useHomeV2Links();
const outlineIcons: Record<string, string> = {
  copy: 'M8 8h10a2 2 0 0 1 2 2v10H10a2 2 0 0 1-2-2V8z M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3',
  edit: 'M4 20l4.5-1 11-11a2.1 2.1 0 0 0-3-3l-11 11L4 20z M14.5 6.5l3 3',
  filter: 'M3 4h18l-7 8v7l-4-2v-5L3 4z',
  columns: 'M8 4v16 M5 7l3-3 3 3 M16 20V4 M13 17l3 3 3-3',
  listCheck: 'M4 6h1 M9 6h11 M4 12h1 M9 12h11 M4 18h1 M9 18h11',
  tree: 'M5 4h5v5H5z M14 15h5v5h-5z M14 5h5v5h-5z M7.5 9v8a1 1 0 0 0 1 1H14 M10 7h4',
  server:
    'M4 5c0-2 16-2 16 0s-16 2-16 0z M4 5v14c0 2 16 2 16 0V5 M4 10c0 2 16 2 16 0 M4 15c0 2 16 2 16 0',
  grid: 'M4 4h16v16H4z M12 4v16 M4 12h16',
  pulse: 'M4 18a9 9 0 1 1 16 0 M12 14l4-5 M12 14h.01',
  star: 'M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z M19 15l.7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7L19 15z',
  palette: 'M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1.4-3.4 2 2 0 0 1 1.4-3.4H18a3 3 0 0 0 3-3C21 6.7 17 3 12 3z M7.5 11h.01 M9 7.5h.01 M13 6.5h.01 M16.5 9h.01',
};
</script>

<style lang="scss" scoped>
@use '../styles/feature-list';
</style>
