<template>
  <SharedCodePanel
    class="shared-code-panel--inset"
    role="group"
    :aria-label="label"
    :label="label"
    model-value="trial"
    :tabs="[{ id: 'trial', label, code, lang: language }]"
    footer-badge=""
    :on-copy="() => emit('copy')"
    :copy-feedback="feedback"
  />
</template>

<script setup lang="ts">
import SharedCodePanel from '../.vitepress/theme/home-v2/SharedCodePanel.vue';

defineProps<{
  label: string;
  language: 'bash' | 'js';
  code: string;
  feedback?: 'copied' | 'unavailable';
}>();

const emit = defineEmits<{ copy: [] }>();
</script>
