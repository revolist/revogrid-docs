<script setup lang="ts">
import { defineAsyncComponent, ref } from 'vue';
import FinancialReportLoader from './FinancialReportLoader.vue';
import { Button } from '@revolist/ui/vue';
import type Reporting from './FinancialReporting.vue';

const FinancialReporting = defineAsyncComponent(
  () => import('./FinancialReporting.vue'),
);
const app = ref<InstanceType<typeof Reporting>>();
const shortcuts = [
  { label: 'Trace a number', id: 'advertising-entries' },
  { label: 'See what moved EBITDA', id: 'ebitda-bridge' },
  { label: 'Raise advertising 15%', id: 'advertising-forecast' },
  { label: 'Explore a pivot', id: 'pivot' },
  { label: 'Open the ledger', id: 'million-ledger' },
  { label: 'Export to Excel', id: 'export' },
] as const;
type Shortcut = (typeof shortcuts)[number]['id'];
const activeShortcut = ref<Exclude<Shortcut, 'export'>>();

function run(id: Shortcut) {
  void app.value?.runPreviewWorkflow(id);
  if (id !== 'export') activeShortcut.value = id;
}
</script>

<template>
  <div class="vp-raw">
    <div
      class="financial-reporting-hero-preview"
      role="region"
      aria-label="Live financial reporting preview"
    >
      <ClientOnly>
        <Suspense>
          <FinancialReporting
            ref="app"
            :sync-url="false"
            @report-changed="activeShortcut = undefined"
          />
          <template #fallback>
            <FinancialReportLoader label="Loading Meridian Group’s reports…" />
          </template>
        </Suspense>
        <template #fallback>
          <FinancialReportLoader label="Loading Meridian Group’s reports…" />
        </template>
      </ClientOnly>
    </div>
    <div
      class="fr-preview-shortcuts"
      role="group"
      aria-label="Report workflows"
    >
      <Button
        v-for="shortcut in shortcuts"
        :key="shortcut.id"
        class-name="fr-preview-shortcut"
        variant="secondary"
        type="button"
        :disabled="!app"
        :aria-pressed="
          shortcut.id === 'export' ? undefined : activeShortcut === shortcut.id
        "
        @click="run(shortcut.id)"
      >
        {{ shortcut.label }}
      </Button>
    </div>
  </div>
</template>

<style scoped>
.financial-reporting-hero-preview {
  height: clamp(590px, 60vw, 712px);
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--rg-border);
  border-radius: 18px;
  background: var(--vp-c-bg-soft);
  box-shadow: 0 24px 60px -16px rgb(16 19 18 / 18%);
}
.financial-reporting-hero-preview
  :deep(.fr-app:not(.fr-app--full, :fullscreen)) {
  height: 100%;
  min-height: 0;
  padding: 0;
  gap: 0;
}
.financial-reporting-hero-preview :deep(.fr-report-card) {
  border: 0;
  border-radius: 0;
}
.financial-reporting-hero-preview
  :deep(
    .fr-app:not(.fr-app--full, :fullscreen)
      > :is(.fr-app-header, .fr-header-actions)
  ) {
  display: none;
}
.fr-preview-shortcuts {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 10px;
  margin-top: 24px;
  font-size: 14px;
}
.fr-preview-shortcuts :deep(.fr-preview-shortcut) {
  min-height: 44px;
  padding: 0 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 99px;
  background: var(--vp-c-bg);
}
.fr-preview-shortcuts :deep(.fr-preview-shortcut:hover:not(:disabled)) {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}
.fr-preview-shortcuts :deep(.fr-preview-shortcut[aria-pressed='true']) {
  border-color: var(--rg-green-border);
  color: var(--vp-c-brand-1);
  background: color-mix(in srgb, var(--rg-green) 12%, var(--rg-bg));
}
.fr-preview-shortcuts :deep(.fr-preview-shortcut:disabled) {
  opacity: 0.6;
  cursor: wait;
}
@media (max-width: 760px) {
  .fr-preview-shortcuts {
    justify-content: flex-start;
  }
}
</style>
