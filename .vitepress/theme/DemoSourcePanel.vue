<template>
  <Teleport to="body" :disabled="!mobileFullscreen">
    <aside
      ref="panelRef"
      class="demo-source"
      :class="{
        'demo-source--mobile-fullscreen': mobileFullscreen,
        'demo-source--overlay': overlay,
      }"
      role="dialog"
      aria-modal="true"
      aria-label="Example source code"
      @keydown="onKeydown"
    >
      <div class="demo-source__toolbar">
        <nav role="tablist" aria-label="Source framework">
          <button
            v-for="(entry, id) in sources"
            :key="id"
            type="button"
            role="tab"
            class="rv-btn rv-btn-ghost"
            :aria-selected="framework === id"
            :class="{ active: framework === id }"
            @click="selectFramework(id as DemoSourceFramework)"
          >
            {{ entry.label }}
          </button>
        </nav>
        <div class="demo-source__header-actions">
          <button
            class="demo-source__copy rv-btn rv-btn-ghost"
            type="button"
            :aria-label="copyState"
            :title="copyState"
            :disabled="loading || !!error"
            @click="copy(rawSource)"
          >
            <FontAwesomeSvgIcon name="copy" />
          </button>
          <span
            class="demo-source__copy-status"
            role="status"
            aria-live="polite"
            >{{ copyState === 'Copy file' ? '' : copyState }}</span
          >
          <button
            class="demo-source__fullscreen rv-btn rv-btn-ghost"
            type="button"
            :aria-label="
              fullscreen ? 'Exit full screen code' : 'Full screen code'
            "
            :title="fullscreen ? 'Exit full screen' : 'Full screen'"
            @click="toggleFullscreen"
          >
            <FontAwesomeSvgIcon name="expand" /></button
          ><button
            ref="closeRef"
            class="rv-btn rv-btn-ghost"
            type="button"
            aria-label="Back to demo"
            @click="$emit('close')"
          >
            <span class="demo-source__back">Back to demo</span
            ><span class="demo-source__close" aria-hidden="true">×</span>
          </button>
        </div>
      </div>
      <div class="demo-source__resources">
        <label class="demo-source__file">
          <span>File</span>
          <select v-model.number="fileIndex" v-rv-control class="rv-control">
            <option
              v-for="(item, index) in current.files"
              :key="item.path"
              :value="index"
            >
              {{ item.label }}
            </option>
          </select>
        </label>
        <a
          v-if="article"
          class="demo-source__article"
          :href="withBase(article.href)"
          >{{ article.label }}</a
        >
      </div>
      <div class="demo-source__code">
        <p v-if="loading">Loading source…</p>
        <div v-else-if="error">
          <p>{{ error }}</p>
          <button class="rv-btn rv-btn-ghost" type="button" @click="load">
            Retry
          </button>
        </div>
        <pre v-else-if="plainText"><code>{{ rawSource }}</code></pre>
        <div v-else v-html="highlighted"></div>
      </div>
    </aside>
  </Teleport>
</template>
<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue';
import { codeToHtml } from 'shiki';
import { withBase } from 'vitepress';
import type { DemoArticleLink } from './demoPageLayout';
import FontAwesomeSvgIcon from './home-v2/FontAwesomeSvgIcon.vue';
import { vRvControl } from '@revolist/ui/vue-control';
import '@revolist/ui/styles.css';
import {
  loadDemoSource,
  type DemoSourceFramework,
  type DemoSourceEntry,
} from './demoSources';
const props = defineProps<{
  sources: Record<DemoSourceFramework, DemoSourceEntry>;
  article?: DemoArticleLink;
  dark: boolean;
  overlay?: boolean;
}>();
const emit = defineEmits<{
  close: [];
  framework: [value: DemoSourceFramework];
  copy: [];
}>();
const remembered =
  typeof sessionStorage === 'undefined'
    ? null
    : sessionStorage.getItem('revogrid-demo-source-framework');
const framework = ref<DemoSourceFramework>(
  remembered && remembered in props.sources
    ? (remembered as DemoSourceFramework)
    : 'vue',
);
const fileIndex = ref(0);
const rawSource = ref('');
const highlighted = ref('');
const plainText = ref(false);
const loading = ref(true);
const error = ref('');
const copyState = ref('Copy file');
const fullscreen = ref(false);
const mobileFullscreen = ref(false);
const panelRef = ref<HTMLElement>();
const closeRef = ref<HTMLButtonElement>();
const current = computed(() => props.sources[framework.value]);
let sourceRequest = 0;
function selectFramework(value: DemoSourceFramework) {
  framework.value = value;
  fileIndex.value = 0;
  sessionStorage.setItem('revogrid-demo-source-framework', value);
  emit('framework', value);
}
async function load() {
  const request = ++sourceRequest;
  const file = current.value.files[fileIndex.value];
  const theme = props.dark ? 'github-dark-high-contrast' : 'github-light';
  loading.value = true;
  error.value = '';
  plainText.value = false;
  try {
    const source = await loadDemoSource(file);
    if (request !== sourceRequest) return;
    rawSource.value = source;
    try {
      const html = await codeToHtml(source, {
        lang: file.lang,
        theme,
      });
      if (request === sourceRequest) highlighted.value = html;
    } catch {
      if (request === sourceRequest) {
        highlighted.value = '';
        plainText.value = true;
      }
    }
  } catch {
    if (request !== sourceRequest) return;
    rawSource.value = '';
    highlighted.value = '';
    error.value = 'Source could not be loaded.';
  } finally {
    if (request === sourceRequest) loading.value = false;
  }
}
async function copy(value: string) {
  try {
    await navigator.clipboard.writeText(value);
    copyState.value = 'Copied';
    emit('copy');
    setTimeout(() => (copyState.value = 'Copy file'), 1400);
  } catch {
    copyState.value = 'Copy failed';
  }
}
async function toggleFullscreen() {
  if (!panelRef.value) return;
  if (document.fullscreenElement === panelRef.value)
    await document.exitFullscreen();
  else await panelRef.value.requestFullscreen();
}
function syncFullscreen() {
  fullscreen.value = document.fullscreenElement === panelRef.value;
}
function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && !document.fullscreenElement) emit('close');
  if (event.key !== 'Tab') return;
  const focusable = [
    ...(panelRef.value?.querySelectorAll<HTMLElement>('button,a,select') ?? []),
  ].filter((item) => !item.hasAttribute('disabled'));
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable.at(-1)!;
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}
watch([framework, fileIndex, () => props.dark], load, { immediate: true });
onMounted(() => {
  document.addEventListener('fullscreenchange', syncFullscreen);
  mobileFullscreen.value = window.matchMedia('(max-width: 700px)').matches;
  nextTick(() => {
    closeRef.value?.focus();
    if (mobileFullscreen.value && panelRef.value?.requestFullscreen) {
      // Keep the viewport overlay when a mobile browser declines native fullscreen.
      void panelRef.value.requestFullscreen().catch(() => {});
    }
  });
});
onBeforeUnmount(() =>
  document.removeEventListener('fullscreenchange', syncFullscreen),
);
</script>
<style scoped>
.demo-source {
  display: grid;
  grid-template-rows: auto auto minmax(0, 1fr);
  width: 420px;
  min-width: 420px;
  height: 100%;
  border-left: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  font-size: 13px;
  line-height: 20px;
}
.demo-source:fullscreen {
  width: 100%;
  min-width: 0;
  border-left: 0;
}
.demo-source--overlay {
  position: absolute;
  z-index: 3;
  inset: 0 0 0 auto;
  width: min(720px, 100%);
  min-width: 0;
  box-shadow: -8px 0 28px rgb(0 0 0 / 16%);
}
.demo-source.demo-source--mobile-fullscreen {
  position: fixed;
  z-index: 1000;
  inset: 0;
  width: 100%;
  min-width: 0;
  height: 100dvh;
  border: 0;
}
.demo-source nav,
.demo-source__file,
.demo-source__toolbar,
.demo-source__header-actions {
  display: flex;
  align-items: center;
}
.demo-source__toolbar {
  min-width: 0;
  justify-content: space-between;
  gap: 8px;
  padding: 0 18px;
  border-bottom: 1px solid var(--vp-c-divider);
}
.demo-source select {
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  color: inherit;
}
.demo-source button {
  border: 0;
  color: inherit;
}
.demo-source__header-actions {
  position: relative;
  flex: none;
  gap: 8px;
  margin-bottom: 6px;
}
.demo-source__header-actions button {
  height: 34px;
  padding: 0 10px;
  font-size: 13px;
}
.demo-source__header-actions :is(.demo-source__fullscreen, .demo-source__copy) {
  display: inline-flex;
  width: 34px;
  align-items: center;
  justify-content: center;
  padding: 0;
}
.demo-source__header-actions
  :is(.demo-source__fullscreen, .demo-source__copy)
  :deep(.fa-svg-icon) {
  width: 15px;
  height: 15px;
}
.demo-source__back {
  display: none;
}
.demo-source__close {
  font-size: 18px;
}
.demo-source nav {
  min-width: 0;
  overflow-x: auto;
}
.demo-source nav button {
  flex: none;
  height: 38px;
  padding: 0 10px;
  border: 0;
  border-bottom: 2px solid transparent;
  border-radius: 0;
}
.demo-source nav button.active {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}
.demo-source__resources {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 18px;
}
.demo-source__file {
  flex: 1;
  min-width: 0;
  gap: 10px;
}
.demo-source__article {
  flex: none;
  max-width: 45%;
  color: var(--vp-c-brand-1);
  font-size: 13px;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.demo-source__file select {
  height: 34px;
  min-width: 0;
  flex: 1;
  padding: 0 8px;
}
.demo-source__code {
  min-height: 0;
  overflow: auto;
  margin: 0 18px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
}
.demo-source__code :deep(pre) {
  min-height: 100%;
  margin: 0 !important;
  padding: 14px !important;
  border-radius: 0 !important;
  font-size: 12px !important;
  line-height: 19px !important;
}
.demo-source__copy-status {
  position: absolute;
  z-index: 1;
  top: 100%;
  right: 76px;
  padding: 3px 8px;
  border-radius: 6px;
  background: var(--vp-c-text-1);
  color: var(--vp-c-bg);
  font-size: 12px;
  white-space: nowrap;
}
.demo-source__copy-status:empty {
  display: none;
}
@media (max-width: 1099px) {
  .demo-source {
    position: absolute;
    z-index: 2;
    inset: 0;
    width: 100%;
    min-width: 0;
  }
  .demo-source__back {
    display: inline;
  }
  .demo-source__close {
    display: none;
  }
}
.demo-source__code > pre {
  min-height: 100%;
  margin: 0;
  padding: 14px;
  background: var(--vp-code-block-bg);
  font-size: 12px;
  line-height: 19px;
  white-space: pre;
}
</style>
