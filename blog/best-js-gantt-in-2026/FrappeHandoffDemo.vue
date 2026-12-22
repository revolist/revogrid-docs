<script setup lang="ts">
import { useData } from 'vitepress';
import { onMounted, ref, watch } from 'vue';
import source from './frappe-release-handoff.html?raw';
import scriptUrl from '../../node_modules/frappe-gantt/dist/frappe-gantt.es.js?url';
// Emitting a second CSS asset via ?url makes VitePress pick it as the site stylesheet.
import stylesheet from '../../node_modules/frappe-gantt/dist/frappe-gantt.css?raw';

const { isDark } = useData();
const frame = ref<HTMLIFrameElement>();
const html = ref<string>();

onMounted(() => {
  html.value = source
    .replace('./node_modules/frappe-gantt/dist/frappe-gantt.es.js', scriptUrl)
    .replace(
      /<link\s+rel="stylesheet"[^>]+>/,
      () => '<style>' + stylesheet + '</style>',
    );
});

function setTheme() {
  const root = frame.value?.contentDocument?.documentElement;
  if (root) root.dataset.theme = isDark.value ? 'dark' : 'light';
}

watch(isDark, setTheme);
</script>

<template>
  <section
    class="blog-demo-card frappe-handoff"
    aria-label="Interactive Frappe release handoff"
  >
    <iframe
      v-if="html"
      ref="frame"
      title="Frappe Gantt release handoff"
      :srcdoc="html"
      @load="setTheme"
    />
  </section>
</template>

<style scoped>
.frappe-handoff {
  padding: clamp(10px, 2vw, 18px);
  margin-block: 20px;
}

iframe {
  display: block;
  width: 100%;
  height: 190px;
  border: 0;
}
</style>
