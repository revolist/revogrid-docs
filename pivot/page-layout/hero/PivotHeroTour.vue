<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { Cursor } from '@revolist/ui/vue';
import { useShowcaseCursor } from '../../../.vitepress/theme/home-v2/hero/showcase/useShowcaseCursor';
import type { AssistantExample } from '../../../.vitepress/theme/home-v2/hero/showcase/showcaseAssistantExamples';
import ShowcaseAssistant from '../../../.vitepress/theme/home-v2/hero/showcase/ShowcaseAssistant.vue';
import ShowcaseViewIcon from '../../../.vitepress/theme/home-v2/hero/showcase/ShowcaseViewIcon.vue';
import { useShowcaseFormatting } from '../../../.vitepress/theme/home-v2/hero/showcase/showcaseData';
import '@revolist/ui/styles.css';
import '../../../.vitepress/theme/home-v2/hero/showcase/showcase.css';
import { overruns, quarters, records } from './budget';
import type { TourCopy } from './copy';
import PivotTourChart from './PivotTourChart.vue';
import PivotTourTable from './PivotTourTable.vue';
import { usePivotTour } from './usePivotTour';

const props = defineProps<{ copy: TourCopy }>();
const root = ref<HTMLElement>();
const workspace = ref<HTMLElement>();
const {
  cycle,
  jump,
  phase,
  index,
  readyToSend,
  running,
  scene,
  step,
  typingProgress,
} = usePivotTour(root, () => props.copy);
const view = computed(() => 'pivot-tour-' + step.value);
const { position, visible, clicked, clickCount, cue } = useShowcaseCursor(
  workspace,
  index,
  () => view.value,
);
watch(
  [running, phase, readyToSend],
  ([active, current, sending]) => {
    if (!active) {
      cue('hide');
      return;
    }
    if (current === 'understanding') {
      cue('submit');
    } else if (current === 'typing') {
      cue(sending ? 'send' : 'composer');
    } else {
      cue('focus');
    }
  },
  { flush: 'post' },
);

const { money } = useShowcaseFormatting();
const tabs = [
  { id: 'grid', target: 'grid', color: '#14a579', detail: '#69d3ac' },
  { id: 'pivot', target: 'pivot', color: '#8255ed', detail: '#bc9df3' },
  { id: 'charts', target: 'breakdown', color: '#278ce7', detail: '#8bcbfa' },
] as const;
const isChart = computed(
  () => scene.value === 'trends' || scene.value === 'breakdown',
);
const activeTab = computed(() =>
  isChart.value ? 'charts' : scene.value === 'grid' ? 'grid' : 'pivot',
);
const transcript = computed<AssistantExample>(() => {
  const { prompt, answer: template } = props.copy.steps[step.value];
  const answer = template.replace('{count}', String(records.length));
  if (step.value !== 'answers') return { prompt, answer };
  return {
    prompt,
    answer,
    result: {
      kind: 'metrics',
      title: props.copy.topOverruns,
      items: overruns.map((row) => ({
        label: [row.workstream, row.region, quarters[row.quarter]].join(' · '),
        value: '+' + money(row.variance / 1000),
      })),
    },
  };
});
</script>

<template>
  <section ref="root" class="pivot-tour" :aria-label="copy.title">
    <div ref="workspace" class="hero-showcase pivot-workspace">
      <div class="showcase-view-rail pivot-rail">
        <div class="pivot-views">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            type="button"
            :aria-pressed="activeTab === tab.id"
            :style="{
              '--hero-product-ink': tab.color,
              '--hero-product-icon-detail': tab.detail,
            }"
            @click="jump(tab.target)"
          >
            <ShowcaseViewIcon :view="tab.id" />{{ copy.views[tab.id] }}
          </button>
        </div>
      </div>
      <div class="showcase-artwork">
        <div class="showcase-stage" :data-pivot-scene="scene">
          <Transition name="showcase-scene">
            <div :key="scene" class="showcase-scene">
              <PivotTourChart
                v-if="isChart"
                :trends="scene === 'trends'"
                :copy="copy.charts"
                :cursor-view="view"
              />
              <PivotTourTable
                v-else
                :scene="scene"
                :copy="copy.table"
                :cursor-view="view"
              />
            </div>
          </Transition>
        </div>
        <ShowcaseAssistant
          :key="cycle"
          :view="view"
          :labels="copy.assistant"
          :conversation="transcript"
          :phase="phase"
          :typing-progress="typingProgress"
          :grid-edit-turn="false"
          show-avatar-in-header
          scrollable-transcript
        />
      </div>
      <div
        v-if="position"
        class="showcase-cursor"
        :data-visible="visible ? 'true' : undefined"
        aria-hidden="true"
      >
        <Cursor :position="position" animate color="var(--preview-accent)" />
        <span
          v-if="visible && clicked"
          :key="clickCount"
          class="showcase-click"
          :style="{ left: position.x + 'px', top: position.y + 'px' }"
        />
      </div>
    </div>
  </section>
</template>

<style scoped src="./pivot-tour.css"></style>
