<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vitepress';
import ReactDocsDemo from '../../demo/react/ReactDocsDemo.vue';
import DemoWidgetFrame from './DemoWidgetFrame.vue';

const route = useRoute();

const framework = computed(() => {
  const path = route.path;

  if (path.includes('/guide/react/') || path.includes('/guide/demos/react/')) {
    return 'react';
  }

  if (path.includes('/guide/vue') || path.includes('/guide/demos/vue/')) {
    return 'vue';
  }

  if (
    path.includes('/guide/angular/') ||
    path.includes('/guide/demos/angular/')
  ) {
    return 'angular';
  }

  return 'ts';
});
</script>

<template>
  <ReactDocsDemo
    v-if="framework === 'react'"
    example="pro-tree"
    label="React Pro Tree Data demo"
    :height="560"
  />
  <DemoWidgetFrame
    v-else
    demo="tree"
    :framework="framework"
    title="RevoGrid Pro Tree Data demo"
    :min-height="620"
  />
</template>
