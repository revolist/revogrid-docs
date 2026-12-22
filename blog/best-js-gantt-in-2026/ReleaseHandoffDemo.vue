<script setup lang="ts">
import { Button as UiButton } from '@revolist/ui/vue';
import { useData } from 'vitepress';
import { onMounted, ref, watch } from 'vue';

const { isDark } = useData();
const host = ref<HTMLElement>();
const ready = ref(false);
const failed = ref(false);
let mount: typeof import('./release-handoff').mountReleaseHandoff;
let grid: HTMLRevoGridElement | undefined;

function reset() {
  if (!host.value) return;
  grid = mount(host.value, isDark.value);
}

onMounted(async () => {
  try {
    ({ mountReleaseHandoff: mount } = await import('./release-handoff'));
    reset();
    ready.value = true;
  } catch {
    failed.value = true;
  }
});

watch(isDark, (dark) => {
  if (grid) grid.theme = dark ? 'darkCompact' : 'compact';
});
</script>

<template>
  <section
    class="blog-demo-card release-handoff"
    aria-label="Interactive release handoff"
  >
    <p v-if="failed" role="alert">
      The example could not load. Use the source below to run it locally.
    </p>
    <div v-else ref="host">
      <p role="status">Loading the release plan…</p>
    </div>
    <UiButton v-if="ready" type="button" :on-click="reset"
      >Reset project</UiButton
    >
  </section>
</template>

<style scoped>
.release-handoff {
  padding: clamp(10px, 2vw, 18px);
  margin-block: 20px;
}

.release-handoff > div {
  margin-bottom: 12px;
}

.release-handoff :deep(revo-grid) {
  min-height: 0;
  min-width: 0;
  width: 100%;
}
</style>
