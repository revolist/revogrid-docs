<template>
  <section class="pivot-hero">
    <div class="rg-container hero-inner">
      <div class="hero-copy">
        <div class="fade-up" style="margin-bottom: 22px">
          <ProductHeroBadge view="pivot">{{ hero.eyebrow }}</ProductHeroBadge>
        </div>
        <h1 class="hero-title fade-up-2">
          <template v-if="hero.titlePrefix">{{ hero.titlePrefix }} </template>
          <span
            v-if="hero.titleHighlightParts.length"
            class="hero-title-highlight"
          >
            <span
              v-for="part in hero.titleHighlightParts"
              :key="part"
              class="hero-title-part"
              >{{ part }}</span
            >
          </span>
          {{ hero.titleSuffix }}
          <span v-if="hero.tagline" class="hero-tagline">{{
            hero.tagline
          }}</span>
        </h1>
        <p class="hero-sub fade-up-3">
          {{ hero.description }}
        </p>
        <div class="hero-actions fade-up-4">
          <ProDocButton
            v-for="action in hero.actions"
            :key="action.label"
            :href="resolveLink(action.href)"
            :variant="action.variant"
            :target="action.target"
            :rel="action.rel"
            :arrow="action.arrow"
          >
            {{ action.label }}
          </ProDocButton>
        </div>
      </div>
      <PivotHeroTour
        v-if="hero.tour"
        class="hero-preview fade-up-3"
        :copy="hero.tour"
      />
    </div>
  </section>
</template>

<script lang="ts" setup>
import ProductHeroBadge from '../../.vitepress/theme/ProductHeroBadge.vue';
import PivotHeroTour from './hero/PivotHeroTour.vue';
import ProDocButton from '../../pro/ProDocButton.vue';
import type { PivotLandingPage } from './types';

defineProps<{
  hero: PivotLandingPage['hero'];
  resolveLink: (href: string) => string;
}>();
</script>
