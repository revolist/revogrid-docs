import { computed, onMounted, onUnmounted, ref, watch, type Ref } from 'vue';
import { sceneOrder, type Scene, type TourCopy } from './copy';

export function usePivotTour(
  root: Ref<HTMLElement | undefined>,
  copy: () => TourCopy,
) {
  const index = ref(0);
  const scene = ref<Scene>('grid');
  const elapsed = ref(0);
  const reduced = ref(false);
  const visible = ref(false);
  const documentVisible = ref(true);
  const cycle = ref(0);
  const step = computed(() => sceneOrder[index.value]);
  const typingTime = computed(
    () => Array.from(copy().steps[step.value].prompt).length * 38,
  );
  const typingStarts = computed(() => (index.value === 0 ? 1000 : 400));
  const sendAt = computed(() => typingStarts.value + typingTime.value + 380);
  const applyAt = computed(() => sendAt.value + 950);
  const endAt = computed(
    () => applyAt.value + (step.value === 'answers' ? 4800 : 3000),
  );
  const phase = computed(() => {
    if (elapsed.value < typingStarts.value) return 'idle';
    if (elapsed.value < sendAt.value) return 'typing';
    if (elapsed.value < applyAt.value) return 'understanding';
    return 'completed';
  });
  const running = computed(
    () => !reduced.value && visible.value && documentVisible.value,
  );
  const typingProgress = computed(() =>
    Math.min(
      1,
      Math.max(0, (elapsed.value - typingStarts.value) / typingTime.value),
    ),
  );
  const readyToSend = computed(
    () => phase.value === 'typing' && typingProgress.value === 1,
  );

  function jump(next: Scene) {
    scene.value = next;
    index.value = next === 'grid' ? 0 : sceneOrder.indexOf(next);
    elapsed.value = next === 'grid' ? 0 : applyAt.value;
    cycle.value++;
  }

  function restart() {
    scene.value = 'grid';
    index.value = 0;
    elapsed.value = 0;
    cycle.value++;
  }

  function advance() {
    if (index.value === sceneOrder.length - 1) {
      restart();
      return;
    }
    index.value++;
    elapsed.value = 0;
  }

  watch(running, (active, _, cleanup) => {
    if (!active) return;
    let last = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      elapsed.value += Math.min(now - last, 160);
      last = now;
      if (elapsed.value >= applyAt.value) scene.value = step.value;
      if (elapsed.value >= endAt.value) advance();
    }, 38);
    cleanup(() => window.clearInterval(timer));
  });

  let observer: IntersectionObserver | undefined;
  let motion: MediaQueryList;

  function updateVisibility() {
    documentVisible.value = !document.hidden;
  }

  function updateMotion() {
    reduced.value = motion.matches;
    if (motion.matches) jump('pivot');
  }

  onMounted(() => {
    motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    updateMotion();
    updateVisibility();
    motion.addEventListener('change', updateMotion);
    document.addEventListener('visibilitychange', updateVisibility);
    observer = new IntersectionObserver(
      ([entry]) => {
        visible.value = entry.isIntersecting;
      },
      { threshold: 0.3 },
    );
    if (root.value) observer.observe(root.value);
  });
  onUnmounted(() => {
    observer?.disconnect();
    motion?.removeEventListener('change', updateMotion);
    document.removeEventListener('visibilitychange', updateVisibility);
  });

  return {
    cycle,
    jump,
    phase,
    index,
    readyToSend,
    running,
    scene,
    step,
    typingProgress,
  };
}
