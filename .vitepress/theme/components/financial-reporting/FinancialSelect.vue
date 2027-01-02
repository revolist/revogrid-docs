<script setup lang="ts" generic="T extends string | number">
import { computed } from 'vue';
import { Dropdown as UiDropdown } from '@revolist/ui/vue';

const model = defineModel<T>({ required: true });
const props = defineProps<{
  label: string;
  source: readonly { value: T; label: string; disabled?: boolean }[];
  portalTarget?: HTMLElement | null;
  search?: boolean;
  borderless?: boolean;
}>();
const options = computed(() => [...props.source]);
const triggerAttributes = computed(() => ({
  'aria-label': props.label,
  'data-value': String(model.value),
}));

function select(value: unknown) {
  const option = props.source.find((item) => item.value === value);
  if (option && !option.disabled) model.value = option.value;
}
</script>

<template>
  <UiDropdown
    class="rv-select fr-select"
    :class="{ 'fr-select--borderless': borderless }"
    :value="model"
    :source="options"
    :trigger-attributes="triggerAttributes"
    :config="{
      ariaLabel: label,
      nativeTabNavigation: true,
      topLayer: true,
      overflowTooltip: true,
      portalTarget,
      search,
    }"
    @update:model-value="select"
  />
</template>
