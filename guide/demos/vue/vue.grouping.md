---
title: Row Grouping - Vue 3 Data Grid
description: Group rows in a Vue 3 RevoGrid data grid with a Composition API demo and interactive grouping example.
---

# Vue 3 - Row Grouping Demo

<script setup lang="ts">
import { defineAsyncComponent } from 'vue';

const GroupingDemo = defineAsyncComponent(
  () => import('@/demo/vue/vue.row-grouping.vue'),
);
</script>

<div class="example-container" role="region" aria-label="Vue row grouping demo">
  <ClientOnly>
    <GroupingDemo />
  </ClientOnly>
</div>

[![Edit RG Grouping (Vue 3 Composition api)](https://codesandbox.io/static/img/play-codesandbox.svg)](https://codesandbox.io/p/sandbox/rg-start-vue-3-composition-api-forked-ffwdrt?file=%2Fsrc%2FApp.vue%3A19%2C41)
