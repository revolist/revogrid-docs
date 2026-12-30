<script setup lang="ts">
import { defineAsyncComponent, ref } from 'vue';
import FinancialReportLoader from './FinancialReportLoader.vue';
import EmbeddedShowcaseShell from '../../EmbeddedShowcaseShell.vue';

withDefaults(
  defineProps<{ title: string; description: string; syncUrl?: boolean }>(),
  {
    syncUrl: true,
  },
);
const emit = defineEmits<{
  headerSlotsReady: [slots: { titleSuffix: HTMLElement; actions: HTMLElement }];
}>();
const actions = ref<HTMLElement>();
const controls = ref<HTMLElement>();
const FinancialReporting = defineAsyncComponent(
  () => import('./FinancialReporting.vue'),
);

function attachHeader(slots: {
  titleSuffix: HTMLElement;
  actions: HTMLElement;
}) {
  actions.value = slots.actions;
  emit('headerSlotsReady', slots);
}
</script>

<template>
  <EmbeddedShowcaseShell
    class="financial-reporting-shell"
    :title="title"
    :description="description"
    :heading-tag="syncUrl ? 'h1' : 'h2'"
    @header-slots-ready="attachHeader"
  >
    <template #header-controls>
      <div ref="controls" class="fr-header-slot" />
    </template>
    <Suspense>
      <FinancialReporting
        :header-controls="controls"
        :header-actions="actions"
        :sync-url="syncUrl"
      />
      <template #fallback>
        <FinancialReportLoader label="Loading Meridian Group’s reports…" />
      </template>
    </Suspense>
  </EmbeddedShowcaseShell>
</template>

<style scoped>
.financial-reporting-shell > :deep(.workbench-heading) {
  min-height: 0;
  padding-block: 5px;
  row-gap: 4px;
}

.financial-reporting-shell
  > :deep(.workbench-heading > .workbench-header-host-actions) {
  justify-content: flex-end;
  margin-inline-start: auto;
}

.financial-reporting-shell.embedded-shell
  > :deep(
    .workbench-heading:has(.workbench-header-host-actions)
      > .embedded-shell__title
  ) {
  flex: 0 0 auto;
  min-width: max-content;
}

@media (max-width: 640px) {
  .financial-reporting-shell.embedded-shell
    > :deep(
      .workbench-heading:has(.workbench-header-host-actions)
        > .embedded-shell__title
    ) {
    flex-grow: 1;
  }
}

.financial-reporting-shell :deep(.embedded-shell__title :is(h1, h2, p)) {
  line-height: 1.2;
}

.financial-reporting-shell > :deep(.embedded-shell__body) {
  border: 0;
}
</style>
