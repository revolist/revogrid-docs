<template>
  <svg
    class="showcase-view-icon"
    viewBox="0 0 20 20"
    fill="none"
    aria-hidden="true"
  >
    <g v-if="view === 'grid'" fill="var(--tab-icon-primary)">
      <rect x="2.5" y="2.5" width="4" height="4" rx="1" />
      <rect
        x="8"
        y="2.5"
        width="4"
        height="4"
        rx="1"
        fill="var(--tab-icon-detail)"
      />
      <rect x="13.5" y="2.5" width="4" height="4" rx="1" />
      <rect
        x="2.5"
        y="8"
        width="4"
        height="4"
        rx="1"
        fill="var(--tab-icon-detail)"
      />
      <rect x="8" y="8" width="4" height="4" rx="1" opacity=".42" />
      <rect
        x="13.5"
        y="8"
        width="4"
        height="4"
        rx="1"
        fill="var(--tab-icon-detail)"
      />
      <rect x="2.5" y="13.5" width="4" height="4" rx="1" />
      <rect
        x="8"
        y="13.5"
        width="4"
        height="4"
        rx="1"
        fill="var(--tab-icon-detail)"
      />
      <rect x="13.5" y="13.5" width="4" height="4" rx="1" />
    </g>
    <g v-else-if="view === 'pivot'">
      <rect
        x="2.5"
        y="3"
        width="15"
        height="3.5"
        rx="1.2"
        fill="var(--tab-icon-primary)"
      />
      <rect
        x="2.5"
        y="8"
        width="4"
        height="9.5"
        rx="1.2"
        fill="var(--tab-icon-detail)"
      />
      <rect
        x="8"
        y="8"
        width="9.5"
        height="4"
        rx="1.2"
        fill="var(--tab-icon-primary)"
        opacity=".65"
      />
      <rect
        x="8"
        y="13.5"
        width="6"
        height="4"
        rx="1.2"
        fill="var(--tab-icon-detail)"
        opacity=".66"
      />
    </g>
    <g v-else-if="view === 'charts'">
      <path
        d="M9 2.5A7.5 7.5 0 1 0 17.5 11H9Z"
        fill="var(--tab-icon-primary)"
      />
      <path
        d="M10.5 2.5A7.7 7.7 0 0 1 17.5 9.5H10.5Z"
        fill="var(--tab-icon-detail)"
      />
    </g>
    <g v-else-if="view === 'gantt'">
      <path
        d="M3 3v12.5c0 .8.7 1.5 1.5 1.5H17"
        stroke="var(--tab-icon-primary)"
        stroke-width="1.5"
        stroke-linecap="round"
        opacity=".64"
      />
      <rect
        x="5.6"
        y="3.5"
        width="7.5"
        height="2.5"
        rx="1.25"
        fill="var(--tab-icon-primary)"
      />
      <rect
        x="8.2"
        y="7.6"
        width="8.1"
        height="2.5"
        rx="1.25"
        fill="var(--tab-icon-detail)"
      />
      <rect
        x="12.2"
        y="11.7"
        width="5.3"
        height="2.5"
        rx="1.25"
        fill="var(--tab-icon-primary)"
      />
    </g>
    <g v-else-if="view === 'scheduler'">
      <rect
        x="3"
        y="4.3"
        width="14"
        height="13"
        rx="2.2"
        fill="var(--tab-icon-detail)"
        opacity=".24"
      />
      <rect
        x="3"
        y="4.3"
        width="14"
        height="13"
        rx="2.2"
        stroke="var(--tab-icon-primary)"
        stroke-width="1.5"
      />
      <path
        d="M6.5 2.5v4M13.5 2.5v4M3 8.5h14"
        stroke="var(--tab-icon-primary)"
        stroke-width="1.5"
        stroke-linecap="round"
      />
      <path
        d="M6 11h2.3v2.3H6zM9 11h2.3v2.3H9zM12 11h2.3v2.3H12z"
        fill="var(--tab-icon-detail)"
      />
    </g>
    <g v-else-if="view === 'kanban'">
      <rect
        x="2.5"
        y="3"
        width="4.2"
        height="14"
        rx="1.3"
        fill="var(--tab-icon-primary)"
      />
      <rect
        x="7.9"
        y="3"
        width="4.2"
        height="10.7"
        rx="1.3"
        fill="var(--tab-icon-detail)"
      />
      <rect
        x="13.3"
        y="3"
        width="4.2"
        height="13"
        rx="1.3"
        fill="var(--tab-icon-primary)"
        opacity=".65"
      />
      <path
        d="M4 6.8h1.2m4.2 0h1.2m4.2 0H16M4 10h1.2m4.2 0h1.2m4.2 0H16m-12 3.2h1.2"
        stroke="var(--preview-surface)"
        stroke-width="1.15"
        stroke-linecap="round"
      />
    </g>
  </svg>
</template>

<script setup lang="ts">
defineProps<{ view: string }>();
</script>
