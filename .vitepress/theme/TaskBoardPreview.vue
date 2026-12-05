<template>
  <div class="demo-shell workbench task-board demo-main-widget">
    <header class="demo-shell__heading workbench-heading">
      <button
        class="rv-btn rv-btn-primary demo-shell__add"
        type="button"
        aria-label="New project"
        title="New project"
        @click="addProject"
        v-html="plusIcon"
      ></button>
      <div class="task-board__title">
        <div class="workbench-header-title-row">
          <h1>{{ title }}</h1>
          <span ref="titleSuffix" class="workbench-header-title-suffix" />
        </div>
        <p>Manage projects, owners, priorities, and deadlines.</p>
      </div>
      <div ref="actions" class="workbench-header-host-actions" />
    </header>
    <div ref="workspace" class="demo-shell__body task-board__workspace">
      <ProjectTable />
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineAsyncComponent, onMounted, ref } from 'vue';
import plusIcon from '@fortawesome/fontawesome-free/svgs/solid/plus.svg?raw';
import '@revogrid-demos/composables/demo-palette.scss';
import '@revogrid-demos/pro-advanced-grids/src/styles/workbench.scss';
const ProjectTable = defineAsyncComponent(
  () => import('@revogrid-demos/pro-project-table/src/project-table.vue'),
);
defineProps<{ title: string }>();
const emit = defineEmits<{
  headerSlotsReady: [slots: { titleSuffix: HTMLElement; actions: HTMLElement }];
}>();
const titleSuffix = ref<HTMLElement>();
const actions = ref<HTMLElement>();
const workspace = ref<HTMLElement>();
onMounted(() => {
  if (titleSuffix.value && actions.value)
    emit('headerSlotsReady', {
      titleSuffix: titleSuffix.value,
      actions: actions.value,
    });
});
function addProject() {
  workspace.value
    ?.querySelector<HTMLButtonElement>('[data-toolbar-action="new"]')
    ?.click();
}
</script>

<style scoped>
.task-board {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  margin-top: 0;
}
.task-board__title {
  flex: 1 1 auto;
  min-width: 0;
}
.task-board__workspace {
  flex: 1 1 0;
  min-height: 0;
}
.task-board__workspace :deep(.project-grid-toolbar) {
  padding-inline: 16px;
}
.task-board__workspace :deep(.project-grid-toolbar summary) {
  background: transparent;
  color: inherit;
  border-color: transparent;
}
.task-board__workspace
  :deep(.project-grid-toolbar [data-toolbar-action='new']) {
  display: none;
}
</style>
