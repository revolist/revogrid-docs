<template>
  <span class="showcase-assistant-avatar" aria-hidden="true">
    <i
      v-for="(dot, index) in dots"
      :key="index"
      :style="{
        '--dot-x': dot.x + 'px',
        '--dot-y': dot.y + 'px',
        '--dot-size': dot.size + 'px',
        '--dot-drift': dot.drift + 'px',
        '--dot-delay': -index * 370 + 'ms',
      }"
    />
  </span>
</template>

<script setup lang="ts">
const dots = [
  { x: -6, y: -17, size: 4, drift: 3.5 },
  { x: 9, y: -14, size: 7, drift: 4 },
  { x: 19, y: -3, size: 5, drift: 3 },
  { x: -17, y: -7, size: 7, drift: 3.5 },
  { x: 0, y: -1, size: 12, drift: 4 },
  { x: -9, y: 10, size: 9, drift: 4.5 },
  { x: 12, y: 10, size: 8, drift: 4 },
  { x: -21, y: 11, size: 4, drift: 2.5 },
  { x: 1, y: 19, size: 4, drift: 3 },
];
</script>

<style scoped>
.showcase-assistant-avatar {
  --avatar-cycle: 3.6s;
  position: relative;
  display: block;
  width: 58px;
  height: 52px;
}
.showcase-assistant-avatar i {
  position: absolute;
  top: calc(50% + var(--dot-y));
  left: calc(50% + var(--dot-x));
  width: var(--dot-size);
  height: var(--dot-size);
  border-radius: 50%;
  background: var(--hero-selection-ink);
  translate: -50% -50%;
}
.showcase-assistant-avatar i:nth-child(odd):not(:nth-child(5)) {
  background: var(--hero-product-icon-detail);
}
.showcase-assistant-avatar i:nth-child(5) {
  box-shadow: 0 0 10px 1px
    color-mix(in srgb, var(--hero-product-icon-detail) 23%, transparent);
}
.showcase-assistant-avatar {
  animation: assistant-cluster-float var(--avatar-cycle) ease-in-out infinite;
}
.showcase-assistant-avatar i {
  animation:
    assistant-dot-drift var(--avatar-cycle) linear var(--dot-delay) infinite,
    assistant-dot-pulse var(--avatar-cycle) ease-in-out var(--dot-delay)
      infinite;
}
.showcase-assistant-avatar i:nth-child(even) {
  animation-direction: reverse, normal;
}
@media (prefers-reduced-motion: reduce) {
  .showcase-assistant-avatar:not([data-animate-avatar]),
  .showcase-assistant-avatar:not([data-animate-avatar]) i {
    animation: none;
  }
  @layer __vitepress_base {
    .showcase-assistant-avatar[data-animate-avatar],
    .showcase-assistant-avatar[data-animate-avatar] i {
      animation-duration: var(--avatar-cycle) !important;
      animation-iteration-count: infinite !important;
      animation-delay: var(--dot-delay, 0s) !important;
    }
  }
}
@keyframes assistant-cluster-float {
  0%,
  100% {
    translate: -1px 1px;
    rotate: -5deg;
  }
  50% {
    translate: 1px -2px;
    rotate: 6deg;
  }
}
@keyframes assistant-dot-drift {
  from {
    transform: rotate(0turn) translateX(var(--dot-drift));
  }
  to {
    transform: rotate(1turn) translateX(var(--dot-drift));
  }
}
@keyframes assistant-dot-pulse {
  0%,
  100% {
    opacity: 0.68;
    scale: 0.8;
  }
  50% {
    opacity: 1;
    scale: 1.12;
  }
}
</style>
