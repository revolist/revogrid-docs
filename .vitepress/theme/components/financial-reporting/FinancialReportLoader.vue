<script setup lang="ts">
import { Spinner } from '@revolist/ui/vue';
import '@revolist/ui/styles.css';

defineProps<{ label: string }>();
</script>

<template>
  <div class="fr-report-loader">
    <Spinner :label="label" />
  </div>
</template>

<style scoped>
.fr-report-loader {
  display: grid;
  flex: 1 1 0;
  place-items: center;
  height: 100%;
  min-height: 48px;
}
</style>
