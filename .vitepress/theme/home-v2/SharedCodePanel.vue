<template>
  <div class="shared-code-panel">
    <div
      class="shared-code-tabs"
      role="tablist"
      aria-label="Framework examples"
    >
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        role="tab"
        :aria-selected="modelValue === tab.id"
        :class="{ active: modelValue === tab.id }"
        @click="$emit('update:modelValue', tab.id)"
      >
        {{ tab.label }}
      </button>
      <button class="shared-code-copy" type="button" @click="copy">
        {{ copied ? 'Copied' : 'Copy' }}
      </button>
    </div>
    <div
      class="shared-code-source"
      :aria-label="`${activeTab?.label || 'Framework'} code example`"
    >
      <div v-if="highlighted" v-html="highlighted"></div>
      <pre v-else><code>{{ code }}</code></pre>
    </div>
    <div class="shared-code-footer">
      <span>{{ activeTab?.filename || 'Example' }}</span><span
        class="shared-code-types"
        >{{ footerBadge }}</span
      ><slot name="footer" />
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { codeToHtml } from 'shiki';
type CodeTab = {
  id: string;
  label: string;
  code: string;
  lang?: string;
  filename?: string;
};
const props = withDefaults(
  defineProps<{ tabs: CodeTab[]; modelValue: string; footerBadge?: string }>(),
  { footerBadge: 'TypeScript types included' },
);
defineEmits<{ 'update:modelValue': [value: string] }>();
const activeTab = computed(
  () => props.tabs.find((tab) => tab.id === props.modelValue) ?? props.tabs[0],
);
const code = computed(() =>
  (activeTab.value?.code ?? '')
    .replaceAll('__LT__', '<')
    .replaceAll('__GT__', '>'),
);
const highlighted = ref('');
const copied = ref(false);
watch(
  () => [code.value, activeTab.value?.lang ?? 'ts'] as const,
  async ([source, lang]) => {
    highlighted.value = '';
    try {
      const html = await codeToHtml(source, {
        lang,
        theme: 'github-dark-high-contrast',
        transformers: [
          {
            line(node, line) {
              const text = source.split('\n')[line - 1];
              if (
                text?.includes('@revolist/revogrid-pro') ||
                text?.includes('@revolist/rv-pro-trial') ||
                text?.includes('const plugins =')
              )
                this.addClassToHast(node, 'shared-code-emphasis');
            },
          },
        ],
      });
      if (source === code.value && lang === (activeTab.value?.lang ?? 'ts'))
        highlighted.value = html;
    } catch {
      /* Plain text stays available. */
    }
  },
  { immediate: true },
);
async function copy() {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(code.value);
    } else {
      const textarea = document.createElement('textarea');
      textarea.value = code.value;
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      const success = document.execCommand('copy');
      textarea.remove();
      if (!success) throw new Error('Copy failed');
    }
    copied.value = true;
    window.setTimeout(() => {
      copied.value = false;
    }, 1400);
  } catch {
    copied.value = false;
  }
}
</script>
<style scoped>
.shared-code-panel {
  min-width: 0;
  overflow: hidden;
  border-radius: 16px;
  background: #0a0c0b;
  color: #e8ecea;
  box-shadow: 0 16px 40px rgba(16, 19, 18, 0.14);
}
.shared-code-tabs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px;
  padding: 8px 10px;
  border-bottom: 1px solid #1f2523;
}
.shared-code-tabs button {
  border: 0;
  border-radius: 8px;
  padding: 0 14px;
  min-height: 34px;
  background: transparent;
  color: #9aa39f;
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}
.shared-code-tabs button.active {
  background: #1c2220;
  color: white;
  font-weight: 500;
}
.shared-code-tabs button.active::before {
  content: '';
  display: inline-block;
  width: 7px;
  height: 7px;
  margin-right: 6px;
  border-radius: 50%;
  background: #16c47f;
}
.shared-code-tabs .shared-code-copy {
  margin-left: auto;
  border: 1px solid #2b322f;
  border-radius: 6px;
  color: #c9d0cd;
}
.shared-code-source {
  overflow: auto;
  counter-reset: code-line;
}
.shared-code-source :deep(pre) {
  margin: 0;
  padding: 18px 20px 20px 0;
  background: transparent !important;
  color: #e8ecea;
  font: 13px/22px var(--vp-font-family-mono, monospace);
}
.shared-code-panel--inset .shared-code-source :deep(pre) {
  padding: 22px 24px;
}
.shared-code-source :deep(.line) {
  display: inline-block;
  min-width: 100%;
}
.shared-code-source :deep(.shared-code-emphasis) {
  background: rgba(22, 196, 127, 0.08);
  box-shadow: inset 2px 0 0 #16c47f;
}
.shared-code-source :deep(.line::before) {
  counter-increment: code-line;
  content: counter(code-line);
  display: inline-block;
  width: 40px;
  padding-right: 16px;
  box-sizing: border-box;
  text-align: right;
  color: #7d8582;
  user-select: none;
}
.shared-code-footer {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 12px 20px;
  border-top: 1px solid #1f2523;
  color: #8d9692;
  font: 12px var(--vp-font-family-mono, monospace);
}
.shared-code-types {
  padding: 3px 8px;
  border-radius: 4px;
  background: #1c2220;
}
</style>
