<script setup lang="ts">
import { createElement, type ComponentType } from 'react';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useData } from 'vitepress';

const examples = {
  hr: () =>
    import('@revogrid-demos/core-free/src/hr.react').then(
      (module) => module.default,
    ),
  start: () => import('./react-datagrid').then((module) => module.default),
  cell: () => import('./react.cell').then((module) => module.default),
  editor: () => import('./react.editor').then((module) => module.default),
  grouping: () =>
    import('./ReactFeatureExamples').then((module) => module.GroupingExample),
  multiselect: () =>
    import('./ReactFeatureExamples').then(
      (module) => module.MultiselectExample,
    ),
  'core-tree': () =>
    import('./ReactFeatureExamples').then((module) => module.CoreTreeExample),
  'pro-tree': () =>
    import('@revogrid-demos/pro-tree-data/src/tree.react').then(
      (module) => () => createElement(module.default),
    ),
} satisfies Record<string, () => Promise<ComponentType<{ isDark?: boolean }>>>;

const props = withDefaults(
  defineProps<{
    example: keyof typeof examples;
    label: string;
    height?: number;
  }>(),
  { height: 320 },
);
const { isDark } = useData();
const colorScheme = computed(() => {
  if (props.example === 'hr' || props.example === 'pro-tree') {
    return isDark.value ? 'dark' : 'light';
  }
});
const host = ref<HTMLElement>();
const error = ref(false);
let root: import('react-dom/client').Root | undefined;
let render: (() => void) | undefined;

watch(isDark, () => render?.());
onMounted(async () => {
  try {
    const [{ createRoot }, Example] = await Promise.all([
      import('react-dom/client'),
      examples[props.example](),
    ]);
    if (!host.value) return;
    root = createRoot(host.value);
    const Component: ComponentType<{ isDark?: boolean }> = Example;
    render = () =>
      root?.render(createElement(Component, { isDark: isDark.value }));
    render();
  } catch {
    error.value = true;
  }
});
onBeforeUnmount(() => root?.unmount());
</script>

<template>
  <div
    class="react-docs-demo"
    :class="{
      'react-docs-demo--hr': example === 'hr',
      'react-docs-demo--pro-tree': example === 'pro-tree',
    }"
    :data-rv-color-scheme="colorScheme"
    role="region"
    :aria-label="label"
    :style="{ height: `${height}px` }"
  >
    <p v-if="error" role="alert">This React demo could not load.</p>
    <div v-else ref="host" class="react-docs-demo__host">
      <p role="status">Loading React demo…</p>
    </div>
  </div>
</template>

<style scoped>
.react-docs-demo {
  box-sizing: border-box;
  min-width: 0;
  overflow: hidden;
  margin-block: 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
}
.react-docs-demo__host {
  height: 100%;
  min-width: 0;
}
.react-docs-demo__host > :deep(revo-grid) {
  display: block;
  width: 100%;
  height: 100%;
}
.react-docs-demo--hr {
  container-type: inline-size;
  padding: 12px;
}
.react-docs-demo--hr :deep(.hr-demo) {
  padding-top: 0;
}
.react-docs-demo--hr :deep(.hr-toolbar) {
  display: grid;
  grid-template-columns: max-content max-content minmax(0, 1fr) max-content;
  justify-items: start;
  gap: 8px 12px;
  padding: 0;
}
.react-docs-demo--hr :deep(.hr-field--source) {
  grid-column: span 3;
}
.react-docs-demo--hr :deep(.hr-performance) {
  display: none;
}
.react-docs-demo--hr :deep(.hr-grid-wrapper) {
  flex: 1 1 auto;
}
.react-docs-demo--hr :deep(.hr-workspace-status) {
  grid-column: span 2;
  color: var(--rv-ui-text-muted);
  white-space: normal;
}
.react-docs-demo--pro-tree :deep(.tree-toolbar) {
  padding: 12px;
}
@container (max-width: 520px) {
  .react-docs-demo--hr :deep(.hr-field) {
    grid-column: 1 / -1;
  }
}
.react-docs-demo p {
  margin: 0;
  padding: 16px;
}
</style>
