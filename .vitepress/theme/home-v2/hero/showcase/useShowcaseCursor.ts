import { ref, shallowRef, type Ref } from 'vue';
import { FILM_VIEWS } from '../../../../../scripts/product-film/timeline.mjs';
import type { ShowcaseCue } from './useShowcasePlayback';

type CursorTarget =
  | 'tab'
  | 'focus'
  | 'drop'
  | 'range'
  | 'selection'
  | 'composer'
  | 'send'
  | 'edit';
const horizontalAnchor: Record<CursorTarget, number> = {
  tab: 0.62,
  focus: 0.78,
  drop: 0.78,
  range: 0.78,
  selection: 0.72,
  composer: 0,
  send: 0.5,
  edit: 0.85,
};

function targetSelector(view: string, kind: CursorTarget) {
  const assistant = `[data-assistant-view="${view}"]`;
  if (kind === 'composer') return `${assistant} textarea`;
  if (kind === 'send') return `${assistant} .rv-ai-prompt-submit`;
  return `[data-showcase-${kind}="${view}"]`;
}

function revealTarget(target: HTMLElement, topPadding: number) {
  const scene = target.closest<HTMLElement>('.showcase-scene');
  if (!scene || scene.scrollHeight <= scene.clientHeight) return;

  const viewport = scene.getBoundingClientRect();
  const targetBounds = target.getBoundingClientRect();
  if (targetBounds.bottom > viewport.bottom) {
    scene.scrollTop += targetBounds.bottom - viewport.bottom + 72;
  } else if (targetBounds.top < viewport.top) {
    scene.scrollTop -= viewport.top - targetBounds.top + topPadding;
  }
}

export function useShowcaseCursor(
  host: Ref<HTMLElement | undefined>,
  index: Ref<number>,
) {
  const position = shallowRef<{ x: number; y: number }>();
  const visible = ref(false);
  const clickCount = ref(0);
  const clicked = ref(false);
  const targetView = ref('');
  const targetKind = ref<CursorTarget>('focus');

  function move(view: string, kind: CursorTarget) {
    clicked.value = false;
    const workspace = host.value;
    if (!workspace) {
      return;
    }
    const target = Array.from(
      workspace.querySelectorAll<HTMLElement>(targetSelector(view, kind)),
    ).find((element) => element.getClientRects().length > 0);

    if (!target) {
      visible.value = false;
      return;
    }
    revealTarget(target, kind === 'edit' ? 88 : 16);
    const bounds = workspace.getBoundingClientRect();
    const hit = target.getBoundingClientRect();
    const resizeTarget =
      view === 'scheduler' && (kind === 'focus' || kind === 'drop');
    const anchor = resizeTarget ? 0.5 : horizontalAnchor[kind];
    const x = kind === 'composer' ? 16 : hit.width * anchor;
    position.value = {
      x: hit.left - bounds.left - workspace.clientLeft + x,
      y: hit.top - bounds.top - workspace.clientTop + hit.height * 0.5,
    };
    targetKind.value = kind;
    targetView.value = view;
    visible.value = true;
  }

  function cue(action: ShowcaseCue) {
    if (action === 'focus-composer' || action === 'submit') {
      // Re-measure after the composer changes size as the draft wraps.
      move(
        FILM_VIEWS[index.value].id,
        action === 'submit' ? 'send' : 'composer',
      );
      action = 'click';
    }
    switch (action) {
      case 'focus':
        move(FILM_VIEWS[index.value].id, 'focus');
        break;
      case 'drag':
        move(FILM_VIEWS[index.value].id, 'drop');
        break;
      case 'range':
        move('grid', 'range');
        break;
      case 'selection':
        move('grid', 'selection');
        break;
      case 'show-grid-edit':
        move('grid', 'edit');
        break;
      case 'tab':
        move(FILM_VIEWS[(index.value + 1) % FILM_VIEWS.length].id, 'tab');
        break;
      case 'composer':
      case 'send':
        move(FILM_VIEWS[index.value].id, action);
        break;
      case 'summarize':
      case 'click':
        if (visible.value) {
          clickCount.value++;
          clicked.value = true;
        }
        break;
      case 'hide':
        visible.value = false;
        clicked.value = false;
        break;
    }
  }

  return {
    position,
    visible,
    clickCount,
    clicked,
    targetView,
    targetKind,
    cue,
  };
}
