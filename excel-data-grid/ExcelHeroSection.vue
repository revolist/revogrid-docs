<template>
  <section class="excel-hero" aria-labelledby="excel-hero-title">
    <div class="excel-grid-pattern" aria-hidden="true"></div>
    <div class="excel-container excel-hero__inner">
      <div class="excel-hero__copy">
        <div class="excel-eyebrow">
          <ProductHeroBadge view="grid">{{ content.product }}</ProductHeroBadge>
        </div>
        <h1 id="excel-hero-title">
          <span class="excel-hero-title__accent">{{
            content.titleAccent
          }}</span>
          <span class="excel-hero-title__line">
            {{ content.titleLine }}
            <span class="excel-hero-title__gesture" aria-hidden="true">
              🫰
              <span class="excel-hero-title__snap">
                <FontAwesomeSvgIcon name="message" />
                <strong>{{ content.snap }}</strong>
              </span>
            </span>
          </span>
        </h1>
        <p>{{ content.description }}</p>
        <div class="excel-actions">
          <ProDocButton
            :href="content.primary.href"
            data-excel-cta="excel_hero_workbook"
            arrow
            >{{ content.primary.label }}</ProDocButton
          >
          <ProDocButton
            variant="secondary"
            :href="content.secondary.href"
            data-excel-cta="excel_hero_trial"
            >{{ content.secondary.label }}</ProDocButton
          >
        </div>
        <div class="excel-hero__trial">
          <span
            v-for="benefit in content.trialNote.split(' · ')"
            :key="benefit"
          >
            <span aria-hidden="true">✓</span> {{ benefit }}
          </span>
        </div>
      </div>

      <div id="excel-workbook" class="excel-workbench-frame">
        <ExcelWorkbookDemo />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import ProductHeroBadge from '../.vitepress/theme/ProductHeroBadge.vue';
import FontAwesomeSvgIcon from '../.vitepress/theme/home-v2/FontAwesomeSvgIcon.vue';
import ProDocButton from '../pro/ProDocButton.vue';
import ExcelWorkbookDemo from './ExcelWorkbookDemo.vue';
import type { ExcelLandingContent } from './excelLandingContent';

defineProps<{ content: ExcelLandingContent['hero'] }>();
</script>
