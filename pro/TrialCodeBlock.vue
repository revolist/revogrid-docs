<template>
  <div class="trial-code-block" role="group" :aria-label="label">
    <div class="trial-code-header">
      <span>{{ label }}</span>
      <span class="trial-code-confirmation" role="status" aria-live="polite">
        {{ feedback === 'copied' ? 'Copied' : '' }}
      </span>
      <UiButton type="button" size="compact" :on-click="() => emit('copy')">
        Copy
      </UiButton>
    </div>
    <HighlightedCode :code="code" :language="language" :label="label" />
    <p v-if="feedback === 'unavailable'" class="trial-code-error" role="alert">
      Copy is unavailable in this browser. Select the command and copy it
      manually.
    </p>
  </div>
</template>

<script setup lang="ts">
import { Button as UiButton } from '@revolist/ui/vue';
import HighlightedCode from '../.vitepress/theme/components/HighlightedCode.vue';

defineProps<{
  label: string;
  language: 'bash' | 'js';
  code: string;
  feedback?: 'copied' | 'unavailable';
}>();

const emit = defineEmits<{ copy: [] }>();
</script>

<style scoped>
.trial-code-block {
  min-width: 0;
  border: 1px solid var(--vp-code-block-divider-color, var(--vp-c-divider));
  border-radius: 9px;
  background: var(--vp-code-block-bg);
}

.trial-code-header {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto;
  align-items: center;
  gap: 0.5rem;
  padding: 0.3rem 0.75rem;
  border-bottom: 1px solid
    var(--vp-code-block-divider-color, var(--vp-c-divider));
  border-radius: 8px 8px 0 0;
  background: var(--vp-code-tab-bg);
  color: var(--vp-c-text-2);
  font-size: 0.82rem;
  font-weight: 500;
  overflow-wrap: anywhere;
}

.trial-code-header :deep(.rv-btn) {
  min-height: 36px;
}

.trial-code-confirmation {
  color: var(--vp-c-brand-1);
  font-size: 0.78rem;
}

.trial-code-block :deep(pre) {
  margin: 0;
  padding: 0.85rem 0.75rem;
  background: transparent !important;
  color: var(--vp-code-block-color);
  font-family: var(--vp-font-family-mono);
  font-size: 0.8rem;
  line-height: var(--vp-code-line-height);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.trial-code-block :deep(code) {
  font: inherit;
}

.trial-code-error {
  margin: 0;
  padding: 0 0.75rem 0.75rem;
  color: var(--vp-c-text-2);
  font-size: 0.82rem;
}

@media (max-width: 640px) {
  .trial-code-header :deep(.rv-btn) {
    min-height: 44px;
  }
}
</style>
