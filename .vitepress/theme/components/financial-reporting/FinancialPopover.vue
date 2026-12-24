<script setup lang="ts">
import { shallowRef } from 'vue';
import {
  Button as UiButton,
  Popover as UiPopover,
  SvgIcon as UiSvgIcon,
} from '@revolist/ui/vue';
import { chevronDownIcon } from '@revolist/revogrid-pro';

defineProps<{ label: string; description?: string }>();
const open = defineModel<boolean>('open', { default: false });
const anchor = shallowRef<HTMLElement | null>(null);

function toggle(event: MouseEvent) {
  anchor.value = event.currentTarget as HTMLElement;
  open.value = !open.value;
}

function closeWithFocus() {
  open.value = false;
  anchor.value?.focus({ preventScroll: true });
}

defineExpose({ closeWithFocus });
</script>

<template>
  <div class="fr-menu">
    <UiButton
      size="compact"
      :aria-label="label"
      :aria-description="description"
      aria-haspopup="dialog"
      :aria-expanded="open"
      @click="toggle"
    >
      <slot name="trigger">{{ label }}</slot>
      <UiSvgIcon :svg="chevronDownIcon" :size="10" className="fr-menu-caret" />
    </UiButton>
    <UiPopover
      :open="open"
      :anchor="anchor"
      :append-to="anchor?.parentElement ?? undefined"
      :label="label"
      className="fr-menu-surface"
      @close="open = false"
    >
      <slot />
    </UiPopover>
  </div>
</template>
