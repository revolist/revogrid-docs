<script setup lang="ts">
import { defineAsyncComponent, ref } from 'vue';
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
        <p class="financial-app-fallback" role="status">
          Loading Meridian Group’s reports…
        </p>
      </template>
    </Suspense>
  </EmbeddedShowcaseShell>
</template>

<style scoped>
.financial-app-fallback {
  padding: 16px;
}
</style>
