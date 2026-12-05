import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue';
import {
  FILM_DURATION,
  FILM_VIEWS,
} from '../../../../../scripts/product-film/timeline.mjs';

const boundaries = [
  0,
  ...FILM_VIEWS.slice(0, -1).map((view) => view.exit + view.transition / 2),
  FILM_DURATION,
];
const durations = boundaries
  .slice(1)
  .map((end, index) => (end - boundaries[index]) * 1000 + 1200);

export type ShowcaseCue =
  | 'focus'
  | 'click'
  | 'drag'
  | 'release'
  | 'range'
  | 'selection'
  | 'summarize'
  | 'begin-grid-edit'
  | 'show-grid-edit'
  | 'hide'
  | 'composer'
  | 'focus-composer'
  | 'type'
  | 'send'
  | 'submit'
  | 'reply'
  | 'tab';

const typingFrames = 48;
const typingSteps = Array.from({ length: typingFrames }, (_, index) => ({
  time: 1990 + index * 36 + (index % 4 === 3 ? 15 : 0),
  cue: 'type' as const,
  progress: (index + 1) / typingFrames,
}));

function assistantSteps(delay: number) {
  return [
    { time: 1450 + delay, cue: 'composer' },
    { time: 1870 + delay, cue: 'focus-composer' },
    ...typingSteps.map((step) => ({ ...step, time: step.time + delay })),
    { time: 3790 + delay, cue: 'send' },
    { time: 4210 + delay, cue: 'submit' },
    { time: 4430 + delay, cue: 'hide' },
    { time: 4780 + delay, cue: 'reply' },
  ] as const;
}

const gridSteps = [
  { time: 930, cue: 'range' },
  { time: 1350, cue: 'selection' },
  { time: 1760, cue: 'summarize' },
  { time: 2080, cue: 'hide' },
  { time: 2320, cue: 'reply' },
  { time: 3440, cue: 'begin-grid-edit' },
  ...assistantSteps(2000),
] as const;

function sceneSteps(index: number) {
  const view = FILM_VIEWS[index].id;
  const grid = view === 'grid';
  const end = durations[index] + (grid ? 2200 : 0);
  const hasDrag = view === 'kanban' || view === 'scheduler';
  const interaction = grid ? gridSteps : assistantSteps(hasDrag ? 850 : 0);
  return [
    { time: grid ? 440 : 650, cue: 'focus' },
    { time: grid ? 830 : 1080, cue: 'click' },
    ...(hasDrag
      ? ([
          { time: 1270, cue: 'drag' },
          { time: 1980, cue: 'release' },
        ] as const)
      : []),
    ...interaction,
    { time: end - 610, cue: 'tab' },
    { time: end - 125, cue: 'click' },
    { time: end, cue: 'advance' },
  ] as const;
}

export function useShowcasePlayback(
  index: Ref<number>,
  cue: (action: ShowcaseCue, progress?: number) => void,
) {
  const reducedMotion = ref(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let startedAt = 0;
  let stepIndex = 0;
  let steps = sceneSteps(index.value);
  let remaining: number = steps[stepIndex].time;
  let preference: MediaQueryList | undefined;

  function stop() {
    if (timer === undefined) {
      return;
    }
    clearTimeout(timer);
    timer = undefined;
    remaining = Math.max(0, remaining - (performance.now() - startedAt));
  }

  function playStep() {
    timer = undefined;
    const step = steps[stepIndex];
    if (step.cue === 'advance') {
      const nextIndex = (index.value + 1) % durations.length;
      index.value = nextIndex;
      stepIndex = 0;
      steps = sceneSteps(nextIndex);
      remaining = steps[0].time;
    } else {
      cue(step.cue, 'progress' in step ? step.progress : undefined);
      stepIndex++;
      remaining = steps[stepIndex].time - step.time;
    }
    sync();
  }

  function sync() {
    stop();
    reducedMotion.value = preference?.matches ?? false;
    if (reducedMotion.value || document.hidden) {
      cue('hide');
      return;
    }
    startedAt = performance.now();
    timer = setTimeout(playStep, remaining);
  }

  onMounted(() => {
    preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    preference.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    sync();
  });
  onBeforeUnmount(() => {
    stop();
    preference?.removeEventListener('change', sync);
    document.removeEventListener('visibilitychange', sync);
  });
  return reducedMotion;
}
