<template>
  <span class="capability-icon" :data-icon="name" aria-hidden="true">
    <svg v-if="name === 'parachute'" viewBox="0 0 24 24" fill="none">
      <path
        class="icon-detail"
        d="M3 11.5 9 17h6l6-5.5M12 11.5V17"
        stroke-width="1.5"
        stroke-linejoin="round"
      />
      <path
        fill="currentColor"
        d="M2 11.5a10 10 0 0 1 5.7-9c-1.6 1.9-2.6 5-2.7 9H2Zm4.7 0C6.9 6.2 9.1 2 12 2s5.1 4.2 5.3 9.5H6.7Zm12.3 0c-.1-4-1.1-7.1-2.7-9a10 10 0 0 1 5.7 9h-3Z"
      />
      <rect x="8.5" y="16" width="7" height="6" rx="1" fill="currentColor" />
    </svg>
    <svg v-else-if="name === 'users'" viewBox="0 0 24 24">
      <g fill="currentColor" opacity=".42">
        <circle cx="4.8" cy="8" r="2.3" />
        <circle cx="19.2" cy="8" r="2.3" />
        <path
          d="M1 17a4 4 0 0 1 6.8-2.9A7 7 0 0 0 5.5 19H2a1 1 0 0 1-1-1v-1Zm22 0a4 4 0 0 0-6.8-2.9 7 7 0 0 1 2.3 4.9H22a1 1 0 0 0 1-1v-1Z"
        />
      </g>
      <circle cx="12" cy="7" r="3.1" fill="currentColor" />
      <path
        d="M6.5 19a5.5 5.5 0 0 1 11 0v.5a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V19Z"
        fill="currentColor"
      />
    </svg>
    <ShowcaseViewIcon v-else :view="name === 'pivot' ? 'pivot' : 'grid'" />
  </span>
</template>

<script setup lang="ts">
import ShowcaseViewIcon from '../.vitepress/theme/home-v2/hero/showcase/ShowcaseViewIcon.vue';

defineProps<{ name: string }>();
</script>

<style scoped lang="scss">
.capability-icon {
  display: grid;
  flex: 0 0 36px;
  width: 36px;
  height: 36px;
  place-items: center;
  color: var(--vp-c-green-1);
  background: var(--vp-c-green-soft);
  border-radius: 9px;

  svg {
    width: 22px;
    height: 22px;
  }
}

.capability-icon[data-icon='pivot'] {
  background: var(--vp-c-purple-soft);
}

.capability-icon[data-icon='parachute'] {
  color: var(--vp-c-indigo-1);
  background: var(--vp-c-indigo-soft);
}

.capability-icon[data-icon='users'] {
  color: var(--rg-text-2);
  background: var(--vp-c-default-soft);
}

.icon-detail {
  stroke: currentColor;
  opacity: 0.52;
}
</style>
