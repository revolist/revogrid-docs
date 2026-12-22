<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import '@revolist/ui/styles.css';
import { VueSegmentedSwitch as SegmentedSwitch } from '@revolist/ui/vue-segmented-switch';
import { vRvControl } from '@revolist/ui/vue-control';
import { hasAnalyticsConsent } from '../.vitepress/theme/analyticsConsent';
import { trackSiteAnalytics } from '../.vitepress/theme/siteAnalytics';

const frameworks = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'angular', label: 'Angular' },
] as const;
type Framework = (typeof frameworks)[number]['value'];

const framework = ref<Framework>('javascript');
const frameworkOptions = [...frameworks];
function selectFramework(value: string | number) {
  const selected = frameworks.find((option) => option.value === value);
  if (selected) framework.value = selected.value;
}
const host = ref<HTMLElement>();
const previewError = ref('');
const downloadError = ref('');
const downloading = ref(false);
const entries = import.meta.glob<{ mount: (root: HTMLElement) => () => void }>(
  '../examples/resource-gantt/*/src/starter.{ts,tsx}',
);
let dispose: (() => void) | undefined;
let previewRequest = 0;

async function showPreview() {
  const request = ++previewRequest;
  dispose?.();
  dispose = undefined;
  host.value?.replaceChildren();
  previewError.value = '';

  try {
    const directory = '../examples/resource-gantt/' + framework.value + '/';
    const entry = Object.keys(entries).find((path) =>
      path.startsWith(directory),
    )!;
    const { mount } = await entries[entry]();
    if (request === previewRequest && host.value) dispose = mount(host.value);
  } catch (cause) {
    if (request === previewRequest)
      previewError.value =
        'Preview unavailable. Download the project to run it locally.';
    console.error(cause);
  }
}

onMounted(showPreview);
watch(framework, (selected) => {
  track('demo_action', 'change_framework', selected);
  void showPreview();
});
onBeforeUnmount(() => {
  previewRequest++;
  dispose?.();
});

function track(
  event: 'demo_action' | 'demo_implementation_open',
  action: string,
  selected: Framework,
) {
  if (hasAnalyticsConsent(document.cookie)) {
    trackSiteAnalytics(event, {
      demo_id: 'gantt-resource-planner-' + selected,
      action_id: action,
    });
  }
}

async function download() {
  const selected = framework.value;
  const directory = '../examples/resource-gantt/' + selected + '/';
  const shared = '../examples/resource-gantt/shared/';
  downloading.value = true;
  downloadError.value = '';

  try {
    const { strToU8, zipSync } = await import('fflate');
    const files = import.meta.glob<string>(
      [
        '../examples/resource-gantt/*/{index.html,package.json,tsconfig.json,vite.config.ts}',
        '../examples/resource-gantt/*/src/*.{ts,tsx,vue,css}',
        '../examples/resource-gantt/shared/*.{ts,css}',
        '!../examples/resource-gantt/shared/*.test.ts',
        '!../examples/resource-gantt/shared/*.spec.ts',
      ],
      { query: '?raw', import: 'default' },
    );
    const sources = await Promise.all(
      Object.entries(files)
        .filter(
          ([path]) => path.startsWith(directory) || path.startsWith(shared),
        )
        .map(async ([path, read]) => {
          const content = await read();
          if (path.startsWith(shared))
            return [
              'shared/' + path.slice(shared.length),
              strToU8(content),
            ] as const;
          return [
            path.slice(directory.length),
            strToU8(content.replaceAll('../../shared/', '../shared/')),
          ] as const;
        }),
    );
    const project = Object.fromEntries(sources);
    const portraits = import.meta.glob<string>(
      '../examples/resource-gantt/shared/*.webp',
      { query: '?url', import: 'default' },
    );
    await Promise.all(
      Object.entries(portraits).map(async ([path, read]) => {
        const response = await fetch(await read());
        if (!response.ok) throw new Error('Could not load planner portrait');
        project['shared/' + path.slice(shared.length)] = new Uint8Array(
          await response.arrayBuffer(),
        );
      }),
    );
    project['.npmrc'] = strToU8(
      '@revolist:registry=https://trial.rv-grid.com\n',
    );
    const zip = new Blob([new Uint8Array(zipSync(project))], {
      type: 'application/zip',
    });
    const url = URL.createObjectURL(zip);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'resource-gantt-' + selected + '.zip';
    link.click();
    track('demo_implementation_open', 'download_project', selected);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (cause) {
    downloadError.value = 'Download failed. Reload the page and try again.';
    console.error(cause);
  } finally {
    downloading.value = false;
  }
}
</script>

<template>
  <section
    class="resource-planner-frame blog-demo-card blog-demo-card--padded"
    aria-label="Interactive resource Gantt planner"
  >
    <div class="resource-planner-frameworks">
      <span aria-hidden="true">Framework</span>
      <div class="resource-planner-switch">
        <SegmentedSwitch
          :value="framework"
          :options="frameworkOptions"
          aria-label="Framework"
          role="radiogroup"
          :on-change="selectFramework"
        />
      </div>
    </div>
    <div
      ref="host"
      class="resource-planner-preview"
      :data-framework="framework"
    ></div>
    <p v-if="previewError" role="alert">{{ previewError }}</p>
    <div class="resource-planner-download">
      <button
        v-rv-control
        type="button"
        class="rv-choice-chip"
        :disabled="downloading"
        @click="download"
      >
        {{ downloading ? 'Preparing ZIP…' : 'Download project (.zip)' }}
      </button>
    </div>
    <p v-if="downloadError" role="alert">{{ downloadError }}</p>
  </section>
</template>

<style scoped>
:global(html:not(.dark) .resource-planner-frame .resource-planner-switch) {
  --rv-segmented-bg: var(--resource-planner-control-bg, rgb(0 0 0 / 8%));
}
:global(html:not(.dark) .resource-planner-download .rv-choice-chip) {
  --rv-ui-surface-sunken: var(--resource-planner-control-bg, rgb(0 0 0 / 8%));
  --rv-ui-surface-hover: var(
    --resource-planner-control-hover-bg,
    rgb(0 0 0 / 12%)
  );
}

.resource-planner-frame {
  margin: 20px 0;
}
.resource-planner-frameworks {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 18px;
}
.resource-planner-switch {
  display: inline-flex;
  max-width: 100%;
  --rv-segmented-bg: color-mix(in srgb, var(--rv-ui-surface-sunken) 94%, black);
}
.resource-planner-preview {
  min-height: 200px;
}
.resource-planner-download {
  margin-top: 20px;
}
</style>
