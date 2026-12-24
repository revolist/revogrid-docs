<script setup lang="ts">
import { defineAsyncComponent, nextTick, ref } from 'vue';
import { Button as UiButton } from '@revolist/ui/vue';

const open = ref(false);
const live = ref<HTMLElement>();
const Showcase = defineAsyncComponent(
  () => import('./FinancialReportingShowcase.vue'),
);
async function togglePreview() {
  open.value = !open.value;
  if (open.value) {
    await nextTick();
    live.value?.focus({ preventScroll: true });
    live.value?.scrollIntoView({ block: 'start' });
  }
}
</script>

<template>
  <figure class="financial-reporting-preview">
    <div
      v-if="open"
      ref="live"
      class="live-report vp-raw"
      role="region"
      tabindex="-1"
      aria-label="Live financial reporting preview"
    >
      <Suspense>
        <Showcase
          title="Financial Reporting"
          description="Meridian Group reports."
          :sync-url="false"
        />
        <template #fallback>
          <p role="status">Loading Meridian Group’s reports…</p>
        </template>
      </Suspense>
    </div>
    <a
      v-else
      href="/demo/financial-reporting"
      aria-label="Open Meridian Group’s Profit and Loss report"
    >
      <img
        src="/img/financial-reporting/profit-loss.webp"
        width="1116"
        height="802"
        alt="Meridian income statement showing pinned accounts, quarterly Actual and Budget columns, favorable and unfavorable variances, and year-to-date totals."
        decoding="async"
      />
    </a>
    <figcaption>
      <span>{{
        open
          ? 'Explore Meridian Group’s reports.'
          : 'Meridian Group’s consolidated Profit & Loss report.'
      }}</span>
      <UiButton
        size="compact"
        variant="secondary"
        :aria-expanded="open"
        @click="togglePreview"
      >
        {{ open ? 'Close live preview' : 'Try the live preview' }}
      </UiButton>
    </figcaption>
  </figure>
</template>

<style scoped>
.live-report {
  height: clamp(540px, 80vh, 760px);
  min-width: 0;
  scroll-margin-top: calc(var(--vp-nav-height, 64px) + 12px);
}
.live-report :deep(.embedded-shell__title) {
  flex: 0 0 auto;
}
.live-report :deep(.workbench-header-title-row h2) {
  margin: 0;
  padding: 0;
  border: 0;
  font-size: 15px;
  line-height: 1.35;
  font-weight: 550;
  white-space: nowrap;
}
.live-report > p {
  padding: 16px;
}
figcaption {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
</style>
