<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId } from 'vue';
import {
  bindPointerGestureLifecycle,
  canStartPointerGesture,
  type PointerGestureLifecycle,
} from '@revolist/revogrid-pro';

const props = withDefaults(
  defineProps<{ label: string; fill?: boolean; reportSpace?: number }>(),
  { reportSpace: 160 },
);
const height = defineModel<number>({ required: true });
const dock = ref<HTMLElement>();
const paneId = useId();
const available = ref(560 + props.reportSpace);
const maximum = computed(() =>
  Math.min(560, Math.max(0, available.value - props.reportSpace)),
);
const minimum = computed(() => Math.min(180, maximum.value));

function clamp(value: number) {
  return Math.min(maximum.value, Math.max(minimum.value, Math.round(value)));
}

const visibleHeight = computed(() => clamp(height.value));
let gesture: PointerGestureLifecycle | null = null;
let observer: ResizeObserver | undefined;

function startResize(event: PointerEvent) {
  if (!canStartPointerGesture(event, { explicitHandle: true })) return;
  event.preventDefault();
  gesture?.destroy();
  const start = visibleHeight.value;
  const update = (clientY: number) => {
    height.value = clamp(start + event.clientY - clientY);
  };
  gesture = bindPointerGestureLifecycle({
    event,
    captureTarget: event.currentTarget as HTMLElement,
    onMove: ({ clientY }) => update(clientY),
    onEnd: ({ clientY }) => {
      update(clientY);
      gesture = null;
    },
    onCancel: () => {
      height.value = clamp(start);
      gesture = null;
    },
  });
}

function resizeByKey(event: KeyboardEvent) {
  const positions: Record<string, number> = {
    ArrowUp: visibleHeight.value + 24,
    ArrowDown: visibleHeight.value - 24,
    Home: minimum.value,
    End: maximum.value,
  };
  if (!Object.hasOwn(positions, event.key)) return;
  event.preventDefault();
  height.value = clamp(positions[event.key]);
}

onMounted(() => {
  const host = dock.value?.parentElement;
  if (!host) return;
  available.value = host.clientHeight;
  observer = new ResizeObserver(() => (available.value = host.clientHeight));
  observer.observe(host);
});
onBeforeUnmount(() => {
  observer?.disconnect();
  gesture?.destroy();
});
</script>

<template>
  <div
    ref="dock"
    class="fr-dock"
    :class="{ 'fr-dock--fill': fill }"
    :style="fill ? undefined : { flexBasis: `${visibleHeight}px` }"
  >
    <div
      v-if="!fill && maximum > minimum"
      class="fr-dock-handle"
      role="separator"
      tabindex="0"
      aria-orientation="horizontal"
      :aria-label="label"
      :aria-controls="paneId"
      :aria-valuemin="minimum"
      :aria-valuemax="maximum"
      :aria-valuenow="visibleHeight"
      :aria-valuetext="`${visibleHeight} pixels`"
      data-fr-keep-grid-range
      @pointerdown="startResize"
      @keydown="resizeByKey"
    />
    <div :id="paneId" class="fr-dock-content">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.fr-dock,
.fr-dock-content {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}
.fr-dock {
  background: var(--fr-surface);
  flex-shrink: 0;
}
.fr-dock--fill,
.fr-dock-content {
  flex: 1 1 0;
}
.fr-dock-content :deep(> *) {
  flex: 1 1 0;
  min-height: 0;
}
.fr-dock-handle {
  display: grid;
  flex: 0 0 11px;
  place-items: center;
  border-top: 1px solid var(--fr-line);
  background: var(--fr-sheet);
  cursor: row-resize;
  touch-action: none;
}
.fr-dock-handle::after {
  width: 28px;
  height: 2px;
  border-radius: 2px;
  background: var(--fr-muted);
  content: '';
}
.fr-dock-handle:is(:hover, :focus-visible) {
  background: var(--fr-accent-soft);
}
.fr-dock-handle:focus-visible {
  outline: 2px solid var(--fr-accent);
  outline-offset: -2px;
}
</style>
