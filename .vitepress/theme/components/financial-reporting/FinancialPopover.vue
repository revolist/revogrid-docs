<script setup lang="ts">
import { shallowRef } from 'vue';
import {
  Button as UiButton,
  Popover as UiPopover,
  SvgIcon as UiSvgIcon,
} from '@revolist/ui/vue';
import { chevronDownIcon } from '@revolist/revogrid-pro';

defineProps<{ label: string; description?: string; borderless?: boolean }>();
const open = defineModel<boolean>('open', { default: false });
const anchor = shallowRef<HTMLElement | null>(null);
const menu = shallowRef<HTMLElement | null>(null);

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
  <div ref="menu" class="fr-menu">
    <slot name="control" :open="open" :toggle="toggle">
      <UiButton
        size="compact"
        :variant="borderless ? 'ghost' : 'default'"
        :aria-label="label"
        :aria-description="description"
        aria-haspopup="dialog"
        :aria-expanded="open"
        @click="toggle"
      >
        <slot name="trigger">{{ label }}</slot>
        <UiSvgIcon
          :svg="chevronDownIcon"
          :size="10"
          className="fr-menu-caret"
        />
      </UiButton>
    </slot>
    <UiPopover
      :open="open"
      :anchor="anchor"
      :append-to="menu ?? undefined"
      :label="label"
      className="fr-menu-surface"
      @close="open = false"
    >
      <slot />
    </UiPopover>
  </div>
</template>
