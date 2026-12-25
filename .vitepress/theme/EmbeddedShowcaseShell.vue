<template>
  <div class="demo-shell workbench embedded-shell">
    <header class="demo-shell__heading workbench-heading">
      <slot name="leading" />
      <div class="embedded-shell__title">
        <div class="workbench-header-title-row">
          <component :is="headingTag">{{ title }}</component>
          <span ref="titleSuffix" class="workbench-header-title-suffix" />
        </div>
        <p>{{ description }}</p>
      </div>
      <slot name="header-controls" />
      <div ref="actions" class="workbench-header-host-actions" />
    </header>
    <div class="demo-shell__body embedded-shell__body"><slot /></div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import '@revogrid-demos/composables/demo-palette.scss';
import '@revogrid-demos/pro-advanced-grids/src/styles/workbench.scss';

withDefaults(
  defineProps<{
    title: string;
    description: string;
    headingTag?: 'h1' | 'h2';
  }>(),
  { headingTag: 'h1' },
);
const emit = defineEmits<{
  headerSlotsReady: [slots: { titleSuffix: HTMLElement; actions: HTMLElement }];
}>();
const titleSuffix = ref<HTMLElement>();
const actions = ref<HTMLElement>();
onMounted(() => {
  if (titleSuffix.value && actions.value)
    emit('headerSlotsReady', {
      titleSuffix: titleSuffix.value,
      actions: actions.value,
    });
});
</script>

<style scoped>
.embedded-shell {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  margin-top: 0;
}
.embedded-shell
  .workbench-heading:has(.workbench-header-host-actions)
  > .embedded-shell__title {
  flex: 1 1 0;
  min-width: 0;
}
.embedded-shell__body {
  flex: 1 1 0;
  min-height: 0;
}
.embedded-shell__body
  :deep(
    :is(
      .tree-toolbar,
      .infinity-toolbar,
      .portfolio-toolbar,
      .order-explorer__toolbar
    )
  ) {
  padding: 8px 16px;
}
.embedded-shell__body :deep(.order-explorer) {
  gap: 0;
}
.embedded-shell__body :deep(.order-explorer__active-filters) {
  padding: 0 16px 8px;
}
</style>
