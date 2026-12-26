<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useData } from 'vitepress';
import { buildCrossTab, facts } from './cross-tab.mjs';
import { applyReport, fields } from './pivot-report.mjs';

const props = defineProps({ pro: Boolean });
const { isDark } = useData();
const host = ref();
const ready = ref(false);
const busy = ref(true);
const error = ref('');
const region = ref('');
const transpose = ref(false);
const activeFacts = computed(() =>
  facts.filter((fact) => !region.value || fact.region === region.value),
);
const format = new Intl.NumberFormat('en-US');

let grid;
let pivot;
let disposed = false;

function setTheme() {
  if (grid) grid.theme = isDark.value ? 'darkCompact' : 'compact';
}

async function render(nextRegion, nextTranspose) {
  if (pivot) {
    await applyReport(pivot, nextRegion, nextTranspose);
  } else {
    const report = buildCrossTab(
      facts.filter((fact) => !nextRegion || fact.region === nextRegion),
    );
    grid.columns = report.columns;
    grid.source = report.rows;
    grid.pinnedBottomSource = report.pinnedBottomSource;
  }
  region.value = nextRegion;
  transpose.value = nextTranspose;
}

async function start() {
  busy.value = true;
  error.value = '';
  try {
    const { defineCustomElements } = await import('@revolist/revogrid/loader');
    await defineCustomElements();
    const PivotPlugin = props.pro
      ? (await import('@revolist/pivot')).PivotPlugin
      : undefined;
    if (PivotPlugin) await import('@revolist/pivot/styles.css');
    if (disposed || !host.value) return;

    grid = document.createElement('revo-grid');
    grid.readonly = true;
    grid.hideAttribution = true;
    grid.style.height = props.pro ? '210px' : '148px';
    grid.style.minHeight = '0';
    grid.colSize = 84;
    setTheme();
    if (PivotPlugin) {
      grid.plugins = [PivotPlugin];
      grid.columns = fields.map(({ id }) => ({ prop: id, name: id }));
      grid.source = facts.map((fact) => ({ ...fact }));
    }
    host.value.replaceChildren(grid);
    await grid.componentOnReady();
    if (disposed) return;
    if (PivotPlugin) {
      pivot = await grid.getPlugin(PivotPlugin);
      if (!pivot) throw new Error('Pivot could not initialize.');
    }

    await render('', false);
    ready.value = true;
  } catch {
    pivot = undefined;
    grid?.remove();
    grid = undefined;
    if (!disposed) error.value = 'The report could not load.';
  } finally {
    busy.value = false;
  }
}

async function change(nextRegion, nextTranspose = transpose.value) {
  if (busy.value) return;
  busy.value = true;
  error.value = '';
  try {
    await render(nextRegion, nextTranspose);
  } catch {
    if (!disposed) error.value = 'The report could not update. Try again.';
  } finally {
    busy.value = false;
  }
}

watch(isDark, setTheme);
onMounted(start);
onBeforeUnmount(() => {
  disposed = true;
  grid?.remove();
});
</script>

<template>
  <section
    class="blog-demo-card pivot-example"
    :aria-label="
      pro ? 'Live RevoGrid Pivot example' : 'Live RevoGrid Core example'
    "
  >
    <header class="pivot-toolbar">
      <div>
        <strong>{{ pro ? 'RevoGrid Pivot' : 'Custom cross-tab' }}</strong>
        <p>
          {{
            transpose
              ? 'Revenue by product and region'
              : 'Revenue by region and product'
          }}
        </p>
      </div>
      <button
        v-if="pro"
        type="button"
        class="pivot-button"
        :aria-disabled="!ready || busy"
        :aria-pressed="transpose"
        :data-demo-action="
          ready && !busy ? 'pivot-tutorial-swap-axes' : undefined
        "
        @click="ready && change(region, !transpose)"
      >
        Swap rows and columns
      </button>
    </header>
    <div class="pivot-filters">
      <div role="group" aria-label="Region filter" class="pivot-region-group">
        <button
          v-for="(label, value) in {
            all: 'All regions',
            Europe: 'Europe',
            US: 'US',
          }"
          :key="value"
          type="button"
          class="pivot-button"
          :aria-pressed="region === (value === 'all' ? '' : value)"
          :data-demo-action="
            ready && !busy
              ? pro
                ? 'pivot-tutorial-pro-filter'
                : 'pivot-tutorial-core-filter'
              : undefined
          "
          :aria-disabled="!ready || busy"
          @click="ready && change(value === 'all' ? '' : value)"
        >
          {{ label }}
        </button>
      </div>
      <span role="status" class="pivot-status">
        {{
          ready
            ? `${activeFacts.length} of ${facts.length} source records`
            : busy
              ? 'Loading report…'
              : ''
        }}
      </span>
    </div>
    <div v-if="error" class="pivot-error">
      <span role="alert">{{ error }}</span>
      <button v-if="!ready" type="button" class="pivot-button" @click="start">
        Try again
      </button>
    </div>
    <div class="blog-demo-grid-frame pivot-grid" :aria-busy="busy">
      <div
        ref="host"
        class="pivot-grid-host"
        :class="{ 'pivot-grid-host--pro': pro }"
      ></div>
    </div>
    <details class="pivot-source">
      <summary>Source records in this view</summary>
      <ul>
        <li v-for="fact in activeFacts" :key="`${fact.region}-${fact.product}`">
          {{ fact.region }} · {{ fact.product }} ·
          {{ format.format(fact.revenue) }}
        </li>
      </ul>
    </details>
  </section>
</template>

<style scoped>
.pivot-example {
  overflow: hidden;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  margin: 20px 0 28px;
}

.pivot-toolbar,
.pivot-filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 16px;
  padding: 10px 14px;
}

.pivot-toolbar {
  background: var(--vp-c-bg-soft);
  border-bottom: 1px solid var(--vp-c-divider);
}

.pivot-toolbar p {
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 13px;
  line-height: 1.4;
}

.pivot-region-group {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 4px;
}

.pivot-button {
  border-radius: 6px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  padding: 5px 9px;
  font-size: 13px;
  line-height: 20px;
}

.pivot-button[aria-pressed='true'] {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}

.pivot-button:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}

.pivot-button[aria-disabled='true'] {
  cursor: wait;
  opacity: 0.6;
}

.pivot-status,
.pivot-source {
  color: var(--vp-c-text-2);
  font-size: 13px;
}

.pivot-error {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 14px 10px;
  color: var(--vp-c-danger-1);
}

.pivot-grid {
  border-radius: 0;
  border-inline: 0;
  overflow: hidden;
}

.pivot-grid :deep(revo-grid) {
  display: block;
  width: 100%;
  margin: 0;
}

.pivot-grid-host {
  min-height: 148px;
}

.pivot-grid-host--pro {
  min-height: 210px;
}

.pivot-source {
  padding: 8px 14px;
}

.pivot-source summary {
  cursor: pointer;
}

.pivot-source ul {
  margin: 4px 0 0;
}
</style>
