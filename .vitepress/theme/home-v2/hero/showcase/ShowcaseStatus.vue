<template>
  <span
    class="showcase-status"
    :data-status="group.marker"
    :style="{ '--mark': group.color }"
  >
    <i
      class="showcase-status-marker"
      :data-status="group.marker"
      aria-hidden="true"
    />
    {{ label }}
  </span>
</template>

<script setup lang="ts">
import type { groups } from './showcasePortfolio';

defineProps<{ group: (typeof groups)[number]; label: string }>();
</script>
