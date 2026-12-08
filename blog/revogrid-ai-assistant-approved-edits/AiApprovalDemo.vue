<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useData } from 'vitepress';
import type { OrdersDemoHandle } from './mountOrdersDemo';

const { isDark } = useData();
const gridHost = ref<HTMLElement>();
const assistantHost = ref<HTMLElement>();
const historyHost = ref<HTMLElement>();
const loading = ref(true);
const loadError = ref(false);
let demo: OrdersDemoHandle | undefined;
let loadingRequest: AbortController | undefined;
let disposed = false;

async function loadExample() {
  loadingRequest?.abort();
  demo?.destroy();
  demo = undefined;
  loading.value = true;
  loadError.value = false;
  const request = new AbortController();
  loadingRequest = request;

  try {
    const { mountOrdersDemo } = await import('./mountOrdersDemo');
    if (disposed || request.signal.aborted) return;
    if (!gridHost.value || !assistantHost.value || !historyHost.value) return;

    const mounted = await mountOrdersDemo(
      {
        grid: gridHost.value,
        assistant: assistantHost.value,
        history: historyHost.value,
      },
      request.signal,
      isDark.value,
    );
    if (disposed || request.signal.aborted) {
      mounted.destroy();
      return;
    }
    demo = mounted;
    demo.setDarkMode(isDark.value);
  } catch (error) {
    if (disposed || request.signal.aborted) return;
    loadError.value = true;
    console.error('AI approval example could not load', error);
  } finally {
    if (!disposed && !request.signal.aborted) loading.value = false;
  }
}

watch(isDark, (dark) => demo?.setDarkMode(dark));
onMounted(loadExample);
onBeforeUnmount(() => {
  disposed = true;
  loadingRequest?.abort();
  demo?.destroy();
  demo = undefined;
});
</script>

<template>
  <section class="ai-approval-demo" aria-label="Interactive AI edit approval">
    <p class="ai-approval-demo__note">
      Scripted example: use the three displayed requests. No model calls or API
      keys; changes stay in this example.
    </p>
    <div class="ai-approval-demo__toolbar">
      <div ref="historyHost" aria-label="Order edit history" />
      <button type="button" :disabled="loading" @click="loadExample">
        {{ loadError ? 'Retry example' : 'Reset example' }}
      </button>
    </div>
    <p v-if="loading" role="status">Loading the order example…</p>
    <p v-if="loadError" role="alert">
      The order example could not load. Retry or use the downloadable starter
      below.
    </p>
    <div
      v-show="!loadError"
      class="ai-approval-demo__layout"
      :aria-busy="loading"
    >
      <div ref="gridHost" class="ai-approval-demo__grid" />
      <aside
        ref="assistantHost"
        class="ai-approval-demo__assistant"
        aria-label="Scripted order assistant"
      />
    </div>
  </section>
</template>

<style scoped>
.ai-approval-demo {
  padding: clamp(12px, 3vw, 20px);
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}

.ai-approval-demo__note {
  margin: 0 0 12px;
  color: var(--vp-c-text-2);
  font-size: 0.875rem;
}

.ai-approval-demo__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.ai-approval-demo__toolbar > button {
  padding: 6px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  cursor: pointer;
}

.ai-approval-demo__toolbar > button:disabled {
  opacity: 0.6;
  cursor: default;
}

.ai-approval-demo__toolbar > button:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 3px;
}

.ai-approval-demo__layout {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
  gap: 16px;
}

.ai-approval-demo__grid {
  min-width: 0;
  height: 236px;
}

.ai-approval-demo__grid :deep(revo-grid) {
  width: 100%;
  height: 100%;
}

.ai-approval-demo__assistant {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  height: 440px;
}

.ai-approval-demo__assistant :deep(.rv-ai-assistant),
.ai-approval-demo__assistant :deep(.rv-ai-mounted-chat) {
  height: 100%;
  min-height: 0;
}

.ai-approval-demo__assistant :deep(.rv-ai-chat-viewport) {
  max-height: none;
}
</style>
