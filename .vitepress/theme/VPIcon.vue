<template>
  <component :is="icon" class="fill-current" />
</template>
<script lang="ts" setup>
import { defineAsyncComponent, computed } from 'vue';
import GithubIcon from './images/github.svg?component';

const props = defineProps({
  src: {
    type: String,
    required: true,
  },
});

const modules = import.meta.glob(['./images/*.svg', '!./images/github.svg'], {
  query: '?component',
});

// feel free to update this with an svg directory of your choice
const icon = computed(() => {
  const namme = props.src.replace('.svg', '');
  const path = `./images/${namme}.svg`;
  if (path === './images/github.svg') return GithubIcon;
  if (!modules[path]) {
    return;
  }
  return defineAsyncComponent(
    // @ts-ignore
    () => modules[path](),
  );
});
</script>
