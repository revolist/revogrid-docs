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

<DemoPageLayout demo-id="construction-operations">
  <div ref="workspace" class="construction-showcase"></div>
</DemoPageLayout>

<style scoped>
.construction-showcase,
.construction-showcase :deep(.construction-fabrication) {
  height: 100%;
}
</style>
