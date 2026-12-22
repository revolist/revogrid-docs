<template>
  <div
    ref="preview"
    class="video-preview"
    :style="{ inset, '--preview-fit': fit ?? (inset ? 'contain' : undefined) }"
  >
    <img :src="poster" :alt="alt" loading="lazy" decoding="async" />
    <video
      v-if="visible && motionPreference !== 'reduce'"
      :src="src"
      :poster="poster"
      autoplay
      muted
      loop
      playsinline
      aria-hidden="true"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import {
  useIntersectionObserver,
  usePreferredReducedMotion,
} from '@vueuse/core';

defineProps<{
  src: string;
  poster: string;
  alt: string;
  fit?: 'cover' | 'contain';
  inset?: string;
}>();

const preview = ref<HTMLElement>();
const visible = ref(false);
const motionPreference = usePreferredReducedMotion();

useIntersectionObserver(
  preview,
  ([entry]) => {
    visible.value = Boolean(
      entry?.isIntersecting && entry.intersectionRatio >= 0.5,
    );
  },
  { threshold: 0.5 },
);
</script>

<style scoped>
.video-preview,
.video-preview > * {
  position: absolute;
  inset: 0;
}

.video-preview > * {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: var(--preview-fit, cover);
  margin: 0;
}
</style>
