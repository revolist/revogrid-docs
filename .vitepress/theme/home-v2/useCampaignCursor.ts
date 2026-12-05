import { computed, onScopeDispose, shallowRef, watch, type Ref } from 'vue';
import { useElementSize } from '@vueuse/core';
import { filmFields } from './useCampaignFilm';

export function useCampaignCursor(
  surface: Ref<HTMLElement | undefined>,
  stage: Ref<number>,
  target: Ref<number>,
  rowCount: number,
) {
  const { width, height } = useElementSize(surface);
  const position = shallowRef<{ x: number; y: number }>();
  let frame = 0;
  watch(
    [target, stage, width, height],
    () => {
      cancelAnimationFrame(frame);
      if (target.value < 0) return;
      frame = requestAnimationFrame(() => {
        const sheet = surface.value;
        const field = filmFields[stage.value];
        const element = sheet
          ?.querySelector(`[data-film-cell="${field}-${target.value}"]`)
          ?.closest('.rgCell');
        if (!sheet || !element) return;
        const bounds = sheet.getBoundingClientRect();
        const cell = element.getBoundingClientRect();
        const above = stage.value === 1 || target.value >= rowCount - 2;
        position.value = {
          x: cell.left - bounds.left + cell.width * 0.78,
          y: cell.top - bounds.top + cell.height * (above ? 0.17 : 0.72),
        };
      });
    },
    { flush: 'post' },
  );
  onScopeDispose(() => cancelAnimationFrame(frame));
  const cursorStyle = computed(() => ({
    transform: `translate3d(${position.value?.x ?? width.value * 0.2}px, ${position.value?.y ?? 18}px, 0)`,
  }));
  return { width, cursorStyle };
}
