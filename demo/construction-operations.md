---
title: Construction Operations | RevoGrid Gantt Demo
description: Drill down from the company master schedule into project Gantt charts, two-week look-ahead plans, and crew schedules.
pageClass: demo-page-class no-x-padding no-top-padding no-bottom-padding
layout: doc
aside: false
footer: false
prev: false
next: false
editLink: false
---

<script setup lang="ts">
import { ref, watch } from 'vue';
import EmbeddedShowcaseShell from '../.vitepress/theme/EmbeddedShowcaseShell.vue';
import '@revolist/gantt/styles.css';
import '@revolist/scheduler/styles.css';
import { mountConstructionFabricationWorkspace } from '@revogrid-demos/pro-construction-operations/src/workspace';

const workspace = ref<HTMLElement | null>(null);

watch(
  workspace,
  (host, _, onCleanup) => {
    if (host) onCleanup(mountConstructionFabricationWorkspace(host));
  },
  { flush: 'post' },
);
</script>

<DemoPageLayout demo-id="construction-operations" embedded-header v-slot="{ setHeaderSlots, title, description }">
  <EmbeddedShowcaseShell class="embedded-showcase" :title="title" :description="description" @header-slots-ready="setHeaderSlots">
    <div ref="workspace" class="construction-showcase"></div>
  </EmbeddedShowcaseShell>
</DemoPageLayout>

<style scoped>
.construction-showcase {
  height: 100%;
}
.construction-showcase :deep(.construction-fabrication) {
  height: 100%;
  border: 0;
  border-radius: 0;
  box-shadow: none;
}
/* The docs button minimum must not exceed the scheduler's stacked lanes. */
.construction-showcase :deep(.event-scheduler-event--horizontal .event-scheduler-event__button) {
  min-height: 0;
}
</style>
