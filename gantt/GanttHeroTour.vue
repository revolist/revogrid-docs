<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref, watch } from 'vue';
import Icon from '../.vitepress/theme/home-v2/FontAwesomeSvgIcon.vue';
import ShowcaseTimeline from '../.vitepress/theme/home-v2/hero/showcase/ShowcaseTimeline.vue';
import ShowcaseAssistant from '../.vitepress/theme/home-v2/hero/showcase/ShowcaseAssistant.vue';
import { projects } from '../.vitepress/theme/home-v2/hero/showcase/showcaseData';
import type { GanttLandingPage } from './ganttLanding';
import '@revolist/ui/styles.css';
import '../.vitepress/theme/home-v2/hero/showcase/showcase.css';

const props = defineProps<{
  title: string;
  tour: NonNullable<GanttLandingPage['preview']['tour']>;
}>();
const tabs = [
  { icon: 'links', color: '#9460eb' },
  { icon: 'circleCheck', color: '#00a789' },
  { icon: 'tree', color: '#e54a65' },
  { icon: 'calendarDays', color: '#3284ea' },
  { icon: 'pivot', color: '#ce4faa' },
];
const schedule = [
  { start: 0, duration: 8, progress: 100 },
  { start: 8, duration: 13, progress: 25 },
  { start: 2, duration: 7, progress: 85 },
  { start: 10, duration: 7, progress: 50 },
  { start: 21, duration: 3, progress: 0 },
  { start: 24, duration: 3, progress: 0 },
  { start: 3, duration: 5, progress: 100 },
  { start: 10, duration: 8, progress: 32 },
  { start: 6, duration: 8, progress: 68 },
  { start: 18, duration: 4, progress: 0 },
];
const active = ref(0);
const elapsed = ref(0);
const root = ref<HTMLElement>();
const visible = ref(false);
let observer: IntersectionObserver;
const step = computed(() => props.tour.steps[active.value]);
const typingTime = computed(() => Array.from(step.value.prompt).length * 50);
const submitAt = computed(() => typingTime.value + 600);
const applyAt = computed(() => submitAt.value + 800);
const phase = computed(() => {
  if (elapsed.value < submitAt.value) return 'typing';
  if (elapsed.value < applyAt.value) return 'understanding';
  return 'completed';
});
const state = computed(
  () => active.value - Number(phase.value !== 'completed'),
);
const conversation = computed(() => ({
  prompt: step.value.prompt,
  answer: step.value.result,
}));
const tasks = computed(() =>
  schedule.map((task, i) => {
    const critical = state.value >= 2 && [0, 1, 4, 5].includes(i);
    const shifted = state.value >= 3;
    return {
      ...projects[i],
      ...task,
      id: String(i),
      name: props.tour.tasks[i],
      start: task.start + (shifted && (i === 4 || i === 5) ? 3 : 0),
      duration: task.duration + (shifted && i === 1 ? 3 : 0),
      progress: state.value >= 1 && i === 1 ? 75 : task.progress,
      color: critical ? '#f45375' : projects[i].color,
      critical,
      depth: 1,
      baseline: state.value >= 4 ? task : undefined,
    };
  }),
);
const rows = computed(() =>
  [tasks.value.slice(0, 6), tasks.value.slice(6)].flatMap((children, index) => {
    const start = Math.min(...children.map((task) => task.start));
    const end = Math.max(...children.map((task) => task.start + task.duration));
    const summary = {
      id: 'summary-' + index,
      name: props.tour.summaries[index],
      summary: true,
      owner: '',
      photo: '',
      color: 'var(--preview-accent)',
      start,
      duration: end - start,
      progress: 0,
    };
    return [summary, ...children];
  }),
);
const pairs = computed(() => {
  const existing = [
    [0, 1],
    [6, 7],
    [8, 9],
  ];
  const links = state.value < 0 ? existing : [...existing, [1, 4], [4, 5]];
  return links.map((pair) =>
    pair.map((taskId) =>
      rows.value.findIndex((row) => row.id === String(taskId)),
    ),
  );
});
function select(i: number) {
  active.value = i;
  elapsed.value = 0;
}
watch(visible, (isVisible, _, cleanup) => {
  if (!isVisible) return;
  let previous = performance.now();
  const timer = window.setInterval(() => {
    const now = performance.now();
    elapsed.value += Math.min(now - previous, 150);
    previous = now;
    if (elapsed.value >= applyAt.value + 4000) {
      select((active.value + 1) % tabs.length);
    }
  }, 50);
  cleanup(() => window.clearInterval(timer));
});
onMounted(() => {
  observer = new IntersectionObserver(([entry]) => {
    visible.value = entry.isIntersecting;
  });
  if (root.value) observer.observe(root.value);
});
onBeforeUnmount(() => {
  observer?.disconnect();
});
</script>

<template>
  <section
    ref="root"
    class="hero-showcase gantt-tour"
    :aria-label="title"
    :style="{ '--accent': tabs[active].color }"
  >
    <div class="showcase-view-rail">
      <div class="controls">
        <button
          v-for="(item, i) in tour.steps"
          :key="item.label"
          type="button"
          class="step"
          :style="{ '--icon-color': tabs[i].color }"
          :aria-pressed="active === i"
          @click="select(i)"
        >
          <Icon :name="tabs[i].icon" />{{ item.label }}
        </button>
      </div>
    </div>
    <div class="showcase-artwork">
      <div class="showcase-stage">
        <ShowcaseTimeline
          :labels="tour.labels"
          :rows="rows"
          :pairs="pairs"
          launch-id="5"
          :show-tooltip="false"
        />
        <div v-if="state >= 4" class="baseline-key">
          <i />{{ tour.baseline }}
        </div>
      </div>
      <ShowcaseAssistant
        :key="active"
        view="gantt"
        :labels="tour.labels"
        :conversation="conversation"
        :phase="phase"
        :typing-progress="Math.min(1, elapsed / typingTime)"
        :grid-edit-turn="false"
        show-avatar-in-header
      />
    </div>
    <span class="sr-only"
      >{{ step.prompt }} {{ phase === 'completed' ? step.result : '' }}</span
    >
  </section>
</template>

<style scoped>
.gantt-tour {
  width: 100%;
  text-align: start;
  --stage-height: 516px;
  --hero-selection-ink: var(--accent);
  --hero-selection-fill: color-mix(
    in srgb,
    var(--accent) 15%,
    var(--preview-surface)
  );
  --hero-product-icon-detail: #ec69ce;
  --preview-accent: var(--accent);
  --timeline-baseline-color: color-mix(
    in srgb,
    var(--preview-muted) 42%,
    transparent
  );
}
.gantt-tour
  :deep(.timeline-label:not(.timeline-label--summary) .showcase-project) {
  font-weight: 400;
}
.controls {
  display: flex;
  align-items: center;
  gap: 4px;
}
.controls button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 6px 10px;
  height: var(--view-tab-height);
  border-radius: 6px;
  font-size: 13px;
  white-space: nowrap;
  color: var(--preview-muted);
}
.step :deep(.fa-svg-icon) {
  color: var(--icon-color);
  width: 15px;
  height: 15px;
}
.controls button[aria-pressed='true'],
.controls button:hover {
  background: var(--hero-selection-fill);
  color: var(--preview-ink);
}
.controls button:focus-visible {
  outline: 2px solid var(--preview-accent);
}
.baseline-key {
  position: absolute;
  bottom: 4px;
  right: 6px;
  display: flex;
  align-items: center;
  gap: 5px;
  background: var(--preview-surface);
  padding: 2px 6px;
  color: var(--preview-muted);
  font-size: 10px;
}
.baseline-key i {
  height: 3px;
  width: 15px;
  background: var(--timeline-baseline-color);
  border-radius: 4px;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
@container hero-preview (min-width:1010px) {
  .controls {
    width: calc(100% - clamp(244px, 23cqi, 278px));
  }
}
@container hero-preview (max-width:700px) {
  .showcase-stage {
    --stage-height: 446px;
    height: var(--stage-height);
  }
}
@container hero-preview (max-width:600px) {
  .gantt-tour :deep(.timeline-grid) {
    grid-template-columns: minmax(116px, 36%) minmax(0, 1fr);
  }
  .gantt-tour :deep(.timeline-label .showcase-project) {
    min-width: 0;
  }
  .gantt-tour :deep(.timeline-task-name) {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .gantt-tour :deep(.timeline-bar) {
    container: gantt-bar / inline-size;
    overflow: visible;
    padding-inline: 2px;
    font-size: 10px;
  }
  .controls {
    gap: 0;
    justify-content: space-between;
  }
  .controls button {
    flex-direction: column;
    gap: 2px;
    padding: 2px;
    font-size: clamp(8px, 2.55cqi, 11px);
    height: 36px;
  }
}
@container gantt-bar (max-width: 24px) {
  .gantt-tour :deep(.timeline-bar > span:first-child) {
    position: absolute;
    inset-inline-start: calc(100% + 3px);
    color: var(--preview-ink);
  }
}
@media (max-width: 640px) {
  .gantt-tour {
    border-inline: 0;
    border-radius: 0;
  }
}
</style>
