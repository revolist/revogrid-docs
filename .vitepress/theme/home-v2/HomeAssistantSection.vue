<template>
  <section
    id="ai-assistant"
    class="rg-section"
    aria-labelledby="rg-assistant-title"
  >
    <div class="rg-container assistant-layout">
      <div>
        <p class="rg-section-label rg-left">{{ section.label }}</p>
        <h2 id="rg-assistant-title">{{ section.title }}</h2>
        <p class="rg-section-desc">{{ section.description }}</p>
        <div class="chapters" role="group" :aria-label="section.chaptersLabel">
          <button
            v-for="(chapter, i) in section.chapters"
            :key="chapter.label"
            type="button"
            :aria-pressed="active === i"
            aria-controls="assistant-grid"
            @click="film?.playFrom(i)"
          >
            <FontAwesomeSvgIcon :name="chapterIcons[i]" />{{ chapter.label }}
          </button>
        </div>
        <div class="rg-actions">
          <a class="rg-btn" :href="linkOf(section.demo.link)"
            >{{ section.demo.text }} <HomeChevron
          /></a>
          <a class="guide" :href="linkOf(section.guide.link)"
            >{{ section.guide.text }} <HomeChevron
          /></a>
        </div>
      </div>
      <HomeAssistantGrid
        id="assistant-grid"
        ref="film"
        :section="section"
        @chapter="active = $event"
      />
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import HomeAssistantGrid from './HomeAssistantGrid.vue';
import FontAwesomeSvgIcon from './FontAwesomeSvgIcon.vue';
import HomeChevron from './HomeChevron.vue';
import { type HomeV2Record, useHomeV2Links } from './homeV2Utils';
defineProps<{
  section: HomeV2Record & {
    chapters: { label: string }[];
    artTitles: string[];
  };
}>();
const { linkOf } = useHomeV2Links();
const film = ref<InstanceType<typeof HomeAssistantGrid>>();
const active = ref(0);
const chapterIcons = ['edit', 'palette', 'check'];
</script>

<style scoped>
.assistant-layout {
  display: grid;
  grid-template-columns: minmax(0, 0.7fr) minmax(0, 1.3fr);
  gap: clamp(24px, 4vw, 56px);
  align-items: center;
}
h2 {
  margin: 0 0 16px;
  max-width: 10em;
  font-size: clamp(38px, 3.9vw, 56px);
  font-weight: 550;
  letter-spacing: -0.055em;
  line-height: 1.06;
  text-wrap: balance;
}
.chapters {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 23px 0 27px;
}
.chapters button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid transparent;
  border-radius: 999px;
  padding: 5px 11px;
  background: var(--rg-bg-3);
  font-size: 13px;
  font-weight: 500;
  color: var(--rg-text);
}
.chapters button[aria-pressed='true'] {
  background: light-dark(#ece5ff, #362e4c);
  border-color: light-dark(#cfc0f2, #62537d);
  color: light-dark(#503199, #d5c5ff);
}
.chapters :deep(.fa-svg-icon) {
  --rg-text: currentColor;
  width: 12px;
  height: 12px;
}
.chapters button:hover {
  border-color: var(--rg-border-hover);
}
.rg-actions .rg-btn {
  background: #6b40d3;
  color: white;
  box-shadow: 0 3px 8px #57338820;
}
.rg-actions .rg-btn:hover {
  background: #5830be;
}
.guide {
  display: inline-flex;
  gap: 5px;
  align-items: center;
  padding: 7px;
  color: var(--rg-text);
  font-size: 13px;
  font-weight: 500;
}
.guide:hover {
  text-decoration: underline;
}
@media (max-width: 820px) {
  .assistant-layout {
    grid-template-columns: minmax(0, 1fr);
    gap: 28px;
  }
}
@media (max-width: 640px) {
  .rg-actions .rg-btn {
    width: auto;
  }
}
</style>
