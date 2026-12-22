<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import '@revolist/ui/styles.css';
import { hasAnalyticsConsent } from '../.vitepress/theme/analyticsConsent';
import { trackSiteAnalytics } from '../.vitepress/theme/siteAnalytics';
import { vRvControl } from '@revolist/ui/vue-control';

const props = defineProps<{ project: 'react' | 'vue' | 'angular' | 'scale' }>();
const host = ref<HTMLElement>();
const error = ref('');
const downloading = ref(false);
const directory = '../examples/gantt-starters/' + props.project + '/';
const entries = import.meta.glob<{ mount: (root: HTMLElement) => () => void }>(
  '../examples/gantt-starters/*/src/starter.{ts,tsx}',
);
let dispose: (() => void) | undefined;

onMounted(async () => {
  try {
    const entry = Object.keys(entries).find((path) =>
      path.startsWith(directory),
    )!;
    const { mount } = await entries[entry]();
    if (host.value) dispose = mount(host.value);
  } catch (cause) {
    error.value =
      'Preview unavailable. Download the project to run it locally.';
    console.error(cause);
  }
});
onBeforeUnmount(() => dispose?.());

function track(
  event: 'demo_action' | 'demo_implementation_open',
  action: string,
) {
  if (hasAnalyticsConsent(document.cookie)) {
    trackSiteAnalytics(event, {
      demo_id: 'gantt-starter-' + props.project,
      action_id: action,
    });
  }
}

async function download() {
  downloading.value = true;
  try {
    const { strToU8, zipSync } = await import('fflate');
    const files = import.meta.glob<string>(
      [
        '../examples/gantt-starters/*/{index.html,package.json,tsconfig.json,vite.config.ts}',
        '../examples/gantt-starters/*/src/*.{ts,tsx,vue,css}',
      ],
      { query: '?raw', import: 'default' },
    );
    // Only public source files belong in the download. Never include a developer's registry config.
    const sources = await Promise.all(
      Object.entries(files)
        .filter(([path]) => path.startsWith(directory))
        .map(
          async ([path, read]) =>
            [path.slice(directory.length), strToU8(await read())] as const,
        ),
    );
    const project = Object.fromEntries(sources);
    project['.npmrc'] = strToU8(
      '@revolist:registry=https://trial.rv-grid.com\n',
    );
    if (props.project === 'scale') {
      const fixture =
        await import('../revogrid-demos/pro-advanced-gantt/src/examples/big-data/gantt-big-data-data.ts?raw');
      project['src/fixture.ts'] = strToU8(fixture.default);
    } else {
      const [model, styles] = await Promise.all([
        import('../examples/gantt-starters/shared/project.ts?raw'),
        import('../examples/gantt-starters/shared/style.css?raw'),
      ]);
      project['src/project.ts'] = strToU8(model.default);
      project['src/style.css'] = strToU8(styles.default);
    }
    const zip = new Blob([new Uint8Array(zipSync(project))], {
      type: 'application/zip',
    });
    const url = URL.createObjectURL(zip);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'gantt-' + props.project + '.zip';
    link.click();
    track('demo_implementation_open', 'download_project');
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (cause) {
    error.value = 'Download failed. Reload the page and try again.';
    console.error(cause);
  } finally {
    downloading.value = false;
  }
}
</script>

<template>
  <section class="starter-frame" aria-label="Interactive Gantt starter">
    <div
      ref="host"
      class="starter-host"
      @gantt-project-commit.capture="track('demo_action', 'edit_project')"
    ></div>
    <p v-if="error" role="alert">{{ error }}</p>
    <div class="starter-download">
      <button
        v-rv-control
        type="button"
        class="rv-choice-chip"
        :disabled="downloading"
        @click="download"
      >
        {{ downloading ? 'Preparing ZIP…' : 'Download project (.zip)' }}
      </button>
      <span>Source code and trial setup</span>
    </div>
  </section>
</template>

<style scoped>
.starter-frame {
  margin: 20px 0;
  padding: clamp(10px, 2vw, 18px);
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
}
.starter-host {
  overflow-x: auto;
  min-height: 200px;
}
.starter-download {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  align-items: center;
  border-top: 1px solid var(--vp-c-divider);
  margin-top: 12px;
  padding-top: 14px;
  font-size: 13px;
  color: var(--vp-c-text-2);
}
</style>
