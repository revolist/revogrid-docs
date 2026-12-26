<template>
  <svg
    class="showcase-view-icon"
    :data-view="view"
    viewBox="0 0 20 20"
    width="1.25em"
    height="1.25em"
    fill="none"
    aria-hidden="true"
  >
    <g v-if="view === 'grid'" fill="var(--view-icon-ink)">
      <rect x="2.5" y="2.5" width="4" height="4" rx="1" />
      <rect
        x="8"
        y="2.5"
        width="4"
        height="4"
        rx="1"
        fill="var(--view-icon-detail)"
      />
      <rect x="13.5" y="2.5" width="4" height="4" rx="1" />
      <rect
        x="2.5"
        y="8"
        width="4"
        height="4"
        rx="1"
        fill="var(--view-icon-detail)"
      />
      <rect x="8" y="8" width="4" height="4" rx="1" opacity=".42" />
      <rect
        x="13.5"
        y="8"
        width="4"
        height="4"
        rx="1"
        fill="var(--view-icon-detail)"
      />
      <rect x="2.5" y="13.5" width="4" height="4" rx="1" />
      <rect
        x="8"
        y="13.5"
        width="4"
        height="4"
        rx="1"
        fill="var(--view-icon-detail)"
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
        fill="var(--view-icon-ink)"
      />
      <rect
        x="2.5"
        y="8"
        width="4"
        height="9.5"
        rx="1.2"
        fill="var(--view-icon-detail)"
      />
      <rect
        x="8"
        y="8"
        width="9.5"
        height="4"
        rx="1.2"
        fill="var(--view-icon-ink)"
        opacity=".65"
      />
      <rect
        x="8"
        y="13.5"
        width="6"
        height="4"
        rx="1.2"
        fill="var(--view-icon-detail)"
        opacity=".66"
      />
    </g>
    <g v-else-if="view === 'charts'">
      <path d="M9 2.5A7.5 7.5 0 1 0 17.5 11H9Z" fill="var(--view-icon-ink)" />
      <path
        d="M10.5 2.5A7.7 7.7 0 0 1 17.5 9.5H10.5Z"
        fill="var(--view-icon-detail)"
      />
    </g>
    <g v-else-if="view === 'financial-reporting'">
      <path
        d="M4 8.5h12V16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z"
        fill="var(--view-icon-ink)"
        opacity=".28"
      />
      <rect
        x="4"
        y="2"
        width="12"
        height="16"
        rx="2"
        stroke="var(--view-icon-ink)"
        stroke-width="1.5"
      />
      <rect
        x="6"
        y="4"
        width="8"
        height="3"
        rx=".65"
        fill="var(--view-icon-detail)"
      />
      <path d="M4.5 8.5h11" stroke="var(--view-icon-ink)" stroke-width="1.25" />
      <g fill="var(--view-icon-ink)">
        <circle cx="7" cy="11.25" r=".85" />
        <circle cx="10" cy="11.25" r=".85" />
        <circle cx="13" cy="11.25" r=".85" />
        <circle cx="7" cy="14.75" r=".85" />
        <circle cx="10" cy="14.75" r=".85" />
        <circle cx="13" cy="14.75" r=".85" />
      </g>
    </g>
    <g v-else-if="view === 'workbook'">
      <rect
        x="2.5"
        y="3.5"
        width="15"
        height="13"
        rx="2"
        fill="var(--view-icon-detail)"
        opacity=".23"
      />
      <path
        d="M2.5 7.5v-2a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v2Z"
        fill="var(--view-icon-ink)"
      />
      <rect
        x="2.5"
        y="3.5"
        width="15"
        height="13"
        rx="2"
        stroke="var(--view-icon-ink)"
        stroke-width="1.5"
      />
      <path
        d="M7.5 7.5v9m5-9v9m-10-4.5h15"
        stroke="var(--view-icon-ink)"
        stroke-width="1.25"
      />
    </g>
    <g
      v-else-if="view === 'planning' || view === 'dashboard'"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <rect
        x="2.5"
        y="3"
        width="15"
        height="11"
        rx="2"
        stroke="var(--view-icon-ink)"
      />
      <path
        d="m8.3 14-.5 3m3.9-3 .5 3M6.2 17h7.6"
        stroke="var(--view-icon-ink)"
      />
      <path
        v-if="view === 'planning'"
        d="m8.3 7-1.6 1.6 1.6 1.6m3.4-3.2 1.6 1.6-1.6 1.6"
        stroke="var(--view-icon-detail)"
      />
      <path
        v-else
        d="m5.2 11 2.7-2.7 2.6 2.5 4.3-4.3m-2.6 0h2.6v2.6"
        stroke="var(--view-icon-detail)"
      />
    </g>
    <g v-else-if="view === 'gantt'">
      <path
        d="M3 3v12.5c0 .8.7 1.5 1.5 1.5H17"
        stroke="var(--view-icon-ink)"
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
        fill="var(--view-icon-ink)"
      />
      <rect
        x="8.2"
        y="7.6"
        width="8.1"
        height="2.5"
        rx="1.25"
        fill="var(--view-icon-detail)"
      />
      <rect
        x="12.2"
        y="11.7"
        width="5.3"
        height="2.5"
        rx="1.25"
        fill="var(--view-icon-ink)"
      />
    </g>
    <g v-else-if="view === 'scheduler'">
      <rect
        x="3"
        y="4.3"
        width="14"
        height="13"
        rx="2.2"
        fill="var(--view-icon-detail)"
        opacity=".24"
      />
      <rect
        x="3"
        y="4.3"
        width="14"
        height="13"
        rx="2.2"
        stroke="var(--view-icon-ink)"
        stroke-width="1.5"
      />
      <path
        d="M6.5 2.5v4M13.5 2.5v4M3 8.5h14"
        stroke="var(--view-icon-ink)"
        stroke-width="1.5"
        stroke-linecap="round"
      />
      <path
        d="M6 11h2.3v2.3H6zM9 11h2.3v2.3H9zM12 11h2.3v2.3H12z"
        fill="var(--view-icon-detail)"
      />
    </g>
    <g v-else-if="view === 'kanban'">
      <rect
        x="2.5"
        y="3"
        width="4.2"
        height="14"
        rx="1.3"
        fill="var(--view-icon-ink)"
      />
      <rect
        x="7.9"
        y="3"
        width="4.2"
        height="10.7"
        rx="1.3"
        fill="var(--view-icon-detail)"
      />
      <rect
        x="13.3"
        y="3"
        width="4.2"
        height="13"
        rx="1.3"
        fill="var(--view-icon-ink)"
        opacity=".65"
      />
      <path
        d="M4 6.8h1.2m4.2 0h1.2m4.2 0H16M4 10h1.2m4.2 0h1.2m4.2 0H16m-12 3.2h1.2"
        stroke="var(--preview-surface, var(--vp-c-bg, #fff))"
        stroke-width="1.15"
        stroke-linecap="round"
      />
    </g>
  </svg>
</template>

<script setup lang="ts">
defineProps<{ view: string }>();
</script>

<style scoped>
.showcase-view-icon {
  display: block;
  flex: none;
  --view-icon-ink: var(--tab-icon-primary, var(--product-icon-ink));
  --view-icon-detail: var(--tab-icon-detail, var(--product-icon-detail));
  --product-icon-ink: var(--product-icon-color);
}
:global(.dark) .showcase-view-icon {
  --product-icon-ink: color-mix(
    in srgb,
    var(--product-icon-color) 65%,
    var(--vp-c-text-1)
  );
}
[data-view='grid'] {
  --product-icon-color: #087f55;
  --product-icon-detail: #14a782;
}
[data-view='pivot'] {
  --product-icon-color: #6245cb;
  --product-icon-detail: #a166e4;
}
[data-view='charts'] {
  --product-icon-color: #266fc2;
  --product-icon-detail: #0e9fb7;
}
[data-view='financial-reporting'] {
  --product-icon-color: #967116;
  --product-icon-detail: #14a782;
}
[data-view='planning'] {
  --product-icon-color: #7650c5;
  --product-icon-detail: #df741d;
}
[data-view='workbook'] {
  --product-icon-color: #147c48;
  --product-icon-detail: #35b878;
}
[data-view='dashboard'] {
  --product-icon-color: #266fc2;
  --product-icon-detail: #e03b45;
}
[data-view='gantt'] {
  --product-icon-color: #a85513;
  --product-icon-detail: #e98536;
}
[data-view='scheduler'] {
  --product-icon-color: #ae307d;
  --product-icon-detail: #d65b9f;
}
[data-view='kanban'] {
  --product-icon-color: #176a91;
  --product-icon-detail: #15a69d;
}
</style>
