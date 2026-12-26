<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useData } from 'vitepress';
import { DEMOS_PORTAL_ORIGIN } from '../configs/demoPortal';
import { installEmbeddedDemoAnalytics } from './embeddedDemoAnalytics';

type DemoWidgetTheme = 'dark' | 'light' | 'auto';
type DemoWidgetView = 'preview' | 'code' | 'split';
type DemoWidgetFramework = 'ts' | 'js' | 'react' | 'vue' | 'angular';

type DemoWidgetResizeMessage = {
  source: 'revogrid-demos';
  type: 'revogrid-demo-widget:resize';
  demo: string;
  framework: DemoWidgetFramework;
  view: DemoWidgetView;
  height: number;
};

const props = withDefaults(
  defineProps<{
    demo: string;
    framework?: string;
    view?: string;
    theme?: DemoWidgetTheme;
    origin?: string;
    title?: string;
    initialHeight?: number;
    minHeight?: number;
    maxHeight?: number;
  }>(),
  {
    framework: 'ts',
    theme: 'auto',
    origin: DEMOS_PORTAL_ORIGIN,
    initialHeight: 320,
    minHeight: 240,
    maxHeight: 900,
  },
);

const iframeRef = ref<HTMLIFrameElement>();
const iframeHeight = ref(clampHeight(props.initialHeight));
const widgetView = ref(props.view);
const iframeSrc = ref('');
const { isDark } = useData();
let widgetAnalytics:
  | ReturnType<typeof installEmbeddedDemoAnalytics>
  | undefined;

const resolvedTheme = computed(() => {
  if (props.theme !== 'auto') {
    return props.theme;
  }

  return isDark.value ? 'dark' : 'light';
});

function buildIframeSrc() {
  const url = new URL('/demo.html', props.origin);
  url.searchParams.set('demo', props.demo);
  url.searchParams.set('framework', props.framework);
  url.searchParams.set('widget', '1');
  url.searchParams.set('theme', resolvedTheme.value);

  if (widgetView.value) {
    url.searchParams.set('view', widgetView.value);
  }

  return url.toString();
}

function updateIframeSrc() {
  iframeSrc.value = buildIframeSrc();
}

const frameTitle = computed(() => props.title || `RevoGrid ${props.demo} demo`);

function clampHeight(height: number) {
  return Math.min(Math.max(height, props.minHeight), props.maxHeight);
}

function isResizeMessage(data: unknown): data is DemoWidgetResizeMessage {
  if (!data || typeof data !== 'object') {
    return false;
  }

  const message = data as Partial<DemoWidgetResizeMessage>;
  return (
    message.source === 'revogrid-demos' &&
    message.type === 'revogrid-demo-widget:resize' &&
    message.demo === props.demo &&
    (message.framework === 'ts' ||
      message.framework === 'js' ||
      message.framework === 'react' ||
      message.framework === 'vue' ||
      message.framework === 'angular') &&
    (message.view === 'preview' ||
      message.view === 'split' ||
      message.view === 'code') &&
    typeof message.height === 'number' &&
    Number.isFinite(message.height) &&
    message.height > 0
  );
}

function handleMessage(event: MessageEvent) {
  // A WindowProxy stays the same when its iframe navigates; check the origin
  // as well as the window before accepting any state from the hosted demo.
  if (
    !iframeSrc.value ||
    !iframeRef.value?.contentWindow ||
    event.source !== iframeRef.value.contentWindow ||
    event.origin !== new URL(iframeSrc.value).origin
  ) {
    return;
  }

  if (!isResizeMessage(event.data)) {
    return;
  }

  iframeHeight.value = clampHeight(Math.ceil(event.data.height));

  widgetView.value = event.data.view;
}

watch(
  () => props.initialHeight,
  (height) => {
    iframeHeight.value = clampHeight(height);
  },
);

watch([() => props.minHeight, () => props.maxHeight], () => {
  iframeHeight.value = clampHeight(iframeHeight.value);
});

watch(
  () => props.view,
  (view) => {
    widgetView.value = view;
    updateIframeSrc();
  },
);

watch(
  [() => props.demo, () => props.framework, () => props.origin, resolvedTheme],
  updateIframeSrc,
  { immediate: true },
);

onMounted(() => {
  window.addEventListener('message', handleMessage);
  widgetAnalytics = installEmbeddedDemoAnalytics({
    getFrame: () => iframeRef.value,
    getDemo: () => props.demo,
    getOrigin: () => props.origin,
  });
});

onBeforeUnmount(() => {
  widgetAnalytics?.stop();
  widgetAnalytics = undefined;
  window.removeEventListener('message', handleMessage);
});
</script>

<template>
  <ClientOnly>
    <iframe
      ref="iframeRef"
      @load="widgetAnalytics?.onLoad()"
      :src="iframeSrc"
      :title="frameTitle"
      class="demo-widget-frame"
      :style="{ height: `${iframeHeight}px` }"
      loading="lazy"
      referrerpolicy="strict-origin-when-cross-origin"
      allowfullscreen
    ></iframe>
  </ClientOnly>
</template>

<style scoped>
.demo-widget-frame {
  display: block;
  width: 100%;
  border: 0;
  border-radius: 24px;
  overflow: hidden;
  transition: height 160ms ease;
}
</style>
