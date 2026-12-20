<template>
  <section id="developer" class="rg-section rg-dev-section">
    <div class="rg-container rg-dev-grid">
      <div>
        <div class="rg-section-label rg-left">{{ section?.label }}</div>
        <h2 class="rg-dev-title">{{ section?.title }}</h2>
        <p class="rg-dev-desc">{{ section?.description }}</p>
        <div class="rg-actions">
          <a
            v-for="action in section?.actions"
            :key="action.text"
            class="rg-btn rg-btn-secondary"
            :href="linkOf(action.link)"
            :target="targetOf(action.link)"
            :rel="relOf(action.link)"
          >
            {{ action.text
            }}<HomeChevron v-if="action.text.includes('GitHub')" />
          </a>
        </div>
      </div>
      <SharedCodePanel v-if="tabs.length" v-model="activeTab" :tabs="tabs" />
    </div>
  </section>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue';
import HomeChevron from './HomeChevron.vue';
import SharedCodePanel from './SharedCodePanel.vue';
import { type HomeV2Record, useHomeV2Links } from './homeV2Utils';
const props = defineProps<{ section?: HomeV2Record }>();
const { linkOf, targetOf, relOf } = useHomeV2Links();
const activeTab = ref('');
const tabs = computed(() =>
  (props.section?.tabs ?? []).map((tab: HomeV2Record) => ({
    ...tab,
    filename:
      (
        {
          react: 'App.tsx',
          vue: 'App.vue',
          angular: 'app.component.ts',
          js: 'index.js',
          svelte: 'App.svelte',
        } as Record<string, string>
      )[tab.id] || 'Example',
  })),
);
watch(
  tabs,
  (value) => {
    if (!value.some((tab: HomeV2Record) => tab.id === activeTab.value))
      activeTab.value = value[0]?.id ?? '';
  },
  { immediate: true },
);
</script>
