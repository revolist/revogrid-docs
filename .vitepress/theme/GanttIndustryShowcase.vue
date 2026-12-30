<template>
  <DemoPageLayout
    :demo-id="demoId"
    embedded-header
    v-slot="{ setHeaderSlots, title, description }"
  >
    <EmbeddedShowcaseShell
      :title="title"
      :description="description"
      @header-slots-ready="setHeaderSlots"
    >
      <div class="gantt-industry-workspace">
        <ClientOnly>
          <slot />
        </ClientOnly>
      </div>
    </EmbeddedShowcaseShell>
  </DemoPageLayout>
</template>

<script setup lang="ts">
import '@revolist/revogrid-pro/styles.css';
import '@revolist/gantt/styles.css';
import type { DemoId } from '../../commercial/productCatalog';
import DemoPageLayout from './DemoPageLayout.vue';
import EmbeddedShowcaseShell from './EmbeddedShowcaseShell.vue';

defineProps<{ demoId: DemoId }>();
</script>

<style scoped>
.gantt-industry-workspace {
  height: 100%;
  min-height: 0;
  overflow: auto;
}

/* The site shell already supplies the page title and description. */
.gantt-industry-workspace :deep(.helio-header),
.gantt-industry-workspace :deep(.pace-header) {
  display: none;
}

/* The surrounding demo panel supplies the outer border and corners. */
.gantt-industry-workspace :deep(:is(.erp-cockpit, .helio, .pace)) {
  padding: 0;
  border-radius: 0;
  background: transparent;
}

.gantt-industry-workspace
  :deep(:is(.erp-cockpit-panel, .helio-card, .pace-workspace)) {
  border: 0;
  border-radius: 0;
}

/* Use the docs panel palette for neutral surfaces in embedded demos. */
.gantt-industry-workspace :deep(.erp-cockpit) {
  --erp-surface: var(--vp-c-bg);
  --erp-subtle: var(--rv-ui-surface-sunken);
  --erp-border: var(--vp-c-divider);
  --erp-grid-line: var(--vp-c-divider);
}

.gantt-industry-workspace :deep(.pace) {
  --pace-surface: var(--vp-c-bg);
  --pace-header: var(--vp-c-bg);
  --pace-closed: var(--rv-ui-surface);
  --pace-total: var(--rv-ui-surface-sunken);
  --pace-border: var(--vp-c-divider);
}

.gantt-industry-workspace :deep(.helio) {
  --helio-surface: var(--vp-c-bg);
  --helio-subtle: var(--vp-c-bg);
  --helio-line: var(--vp-c-divider);
  --helio-rule: var(--vp-c-divider);
}

.gantt-industry-workspace :deep(revo-grid) {
  --revo-grid-background: var(--vp-c-bg);
}

/* Docs image spacing does not apply to resource avatar glyphs. */
.gantt-industry-workspace :deep(.pace-resource-icon > img) {
  margin: 0;
}
</style>
