<template>
  <div ref="workspace" class="hero-showcase" :data-product="activeIndex">
    <div class="showcase-view-rail">
      <div class="showcase-tabs" :style="tabPosition" aria-hidden="true">
        <span
          v-for="(view, i) in FILM_VIEWS"
          :key="view.id"
          :class="{ 'showcase-tab--active': activeIndex === i }"
          :data-active="activeIndex === i ? 'true' : undefined"
          :data-product="i"
          :data-showcase-tab="view.id"
        >
          <ShowcaseViewIcon :view="view.id" />{{ products[i] }}
        </span>
      </div>
    </div>

    <div role="img" :aria-label="labels.description" class="showcase-artwork">
      <div
        class="showcase-stage"
        aria-hidden="true"
        :data-showcase-view="activeView"
      >
        <Transition name="showcase-scene">
          <div
            :key="activeView"
            class="showcase-scene"
            :data-scene="activeView"
          >
            <ShowcaseAnalysis
              v-if="activeIndex < 3"
              :view="activeView"
              :labels="labels"
              :range-selected="rangeSelected"
              :grid-edited="gridEdited"
              :pivot-cell-focused="pivotCellFocused"
            />
            <ShowcasePlanning
              v-else
              :view="activeView"
              :labels="labels"
              :drag-applied="dragApplied || reducedMotion"
              :holding="dragHolding && !reducedMotion"
            />
          </div>
        </Transition>
      </div>
      <ShowcaseAssistant
        :key="activeView + (reducedMotion ? '-still' : '')"
        :view="activeView"
        :labels="labels"
        :phase="reducedMotion ? 'completed' : assistantPhase"
        :typing-progress="typingProgress"
        :grid-edit-turn="gridEditTurn"
      />
    </div>
    <div
      v-if="position"
      class="showcase-cursor"
      :data-dragging="targetKind === 'drop' && dragHolding ? 'true' : undefined"
      :data-visible="visible ? 'true' : undefined"
      aria-hidden="true"
    >
      <Cursor
        :position="position"
        :animate="true"
        :name="boardCursor ? portalProject.owner : undefined"
        :color="
          boardCursor ? 'var(--hero-product-ink)' : 'var(--preview-accent)'
        "
      />
      <span
        v-if="visible && clicked"
        :key="clickCount"
        class="showcase-click"
        :data-target-view="targetView"
        :data-target-tab="targetKind === 'tab' ? 'true' : undefined"
        :data-target-kind="targetKind"
        :style="{ left: `${position.x}px`, top: `${position.y}px` }"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { Cursor } from '@revolist/ui/vue';
import { FILM_VIEWS } from '../../../../../scripts/product-film/timeline.mjs';
import ShowcaseAnalysis from './ShowcaseAnalysis.vue';
import ShowcaseAssistant from './ShowcaseAssistant.vue';
import ShowcasePlanning from './ShowcasePlanning.vue';
import ShowcaseViewIcon from './ShowcaseViewIcon.vue';
import { portalProject, type ShowcaseLabels } from './showcaseData';
import { useShowcasePlayback } from './useShowcasePlayback';
import { useShowcaseCursor } from './useShowcaseCursor';

defineProps<{ labels: ShowcaseLabels; products: string[] }>();
const activeIndex = defineModel<number>('activeIndex', { required: true });
const activeView = computed(() => FILM_VIEWS[activeIndex.value].id);
const tabPosition = computed(() => ({
  '--tab-index': activeIndex.value,
}));
const workspace = ref<HTMLElement>();
const rangeSelected = ref(false);
const gridEditTurn = ref(false);
const gridEdited = ref(false);
const pivotCellFocused = ref(false);
const dragHolding = ref(false);
const dragApplied = ref(false);
const assistantPhase = ref<'idle' | 'typing' | 'understanding' | 'completed'>(
  'idle',
);
const typingProgress = ref(0);
const { position, visible, clickCount, clicked, targetView, targetKind, cue } =
  useShowcaseCursor(workspace, activeIndex);
const boardCursor = computed(
  () =>
    activeView.value === 'kanban' &&
    targetView.value === 'kanban' &&
    (targetKind.value === 'focus' || targetKind.value === 'drop'),
);
const reducedMotion = useShowcasePlayback(activeIndex, (action, progress) => {
  if (action === 'range') rangeSelected.value = true;
  if (action === 'begin-grid-edit') gridEditTurn.value = true;
  if (
    action === 'click' &&
    targetKind.value === 'focus' &&
    (boardCursor.value || activeView.value === 'scheduler')
  ) {
    dragHolding.value = true;
  }
  if (action === 'drag') dragApplied.value = true;
  if (action === 'release') dragHolding.value = false;
  cue(action);
  if (
    action === 'click' &&
    clicked.value &&
    activeView.value === 'pivot' &&
    targetView.value === 'pivot' &&
    targetKind.value === 'focus'
  ) {
    pivotCellFocused.value = true;
  }
  if (action === 'focus-composer') assistantPhase.value = 'typing';
  if (action === 'type') typingProgress.value = progress ?? 0;
  if (action === 'submit' || action === 'summarize')
    assistantPhase.value = 'understanding';
  if (action === 'reply') {
    assistantPhase.value = 'completed';
    if (gridEditTurn.value) {
      rangeSelected.value = false;
      gridEdited.value = true;
      cue('show-grid-edit');
    }
  }
});
watch(activeView, (view) => {
  pivotCellFocused.value = false;
  gridEditTurn.value = false;
  gridEdited.value = false;
  dragHolding.value = false;
  dragApplied.value = false;
  assistantPhase.value = 'idle';
  typingProgress.value = 0;
  if (view === 'grid') rangeSelected.value = false;
});
</script>

<style src="./showcase.css"></style>
