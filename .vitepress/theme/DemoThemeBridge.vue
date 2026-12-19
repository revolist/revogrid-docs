<script lang="ts" setup>
import { onMounted, watchEffect } from 'vue';
import { useData } from 'vitepress';

const { isDark } = useData();

function applyDemoThemeMarker(dark: boolean) {
  if (typeof document === 'undefined') return;

  const root = document.documentElement;
  const scheme = dark ? 'dark' : 'light';
  root.dataset.theme = scheme;
  // Revo UI uses its own scheme marker for controls and shared surfaces.
  root.dataset.rvColorScheme = scheme;
  root.classList.toggle('dark', dark);
}

onMounted(() => {
  watchEffect(() => {
    applyDemoThemeMarker(isDark.value);
  });
});
</script>

<template>
  <span hidden />
</template>
