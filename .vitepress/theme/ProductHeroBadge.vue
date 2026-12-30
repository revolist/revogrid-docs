<template>
  <span
    class="product-hero-badge"
    :style="{ '--product-color': productColors[view] }"
  >
    <span class="product-hero-badge__icon"
      ><ShowcaseViewIcon :view="view"
    /></span>
    <span><slot /></span>
  </span>
</template>
<script setup lang="ts">
import ShowcaseViewIcon from './home-v2/hero/showcase/ShowcaseViewIcon.vue';
import { productColors } from './productColors';
defineProps<{ view: keyof typeof productColors }>();
</script>
<style scoped>
.product-hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--product-color);
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.product-hero-badge__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  color: var(--product-color);
  background: color-mix(in srgb, var(--product-color) 10%, var(--vp-c-bg-elv));
}
.product-hero-badge__icon :deep(svg) {
  width: 19px;
  height: 19px;
}
</style>
