<template>
  <HighlightedCode
    class="excel-highlighted-code"
    :code="code"
    :language="language"
    :label="label"
  />
</template>

<script setup lang="ts">
import HighlightedCode from '../.vitepress/theme/components/HighlightedCode.vue';

defineProps<{
  code: string;
  language?: string;
  label?: string;
}>();
</script>
