<script setup lang="ts">
import { computed, onMounted, ref, shallowRef, watch } from 'vue';
import RevoGrid from '@revolist/vue3-datagrid';
import { PivotPlugin, type PivotConfig } from '@revolist/pivot';
import '@revolist/pivot/styles.css';
import { vRvControl } from '@revolist/ui/vue-control';
import { reportingCurrency, type createFinancialModel } from './finance';
import type { ReportOptions, ReportPeriod } from './finance/types';
import {
  createPivotLayout,
  formatPivotLayout,
  pivotFields,
  pivotPresets,
  type PivotLayout,
  type PivotPreset,
} from './pivot-config';

const props = defineProps<{
  model: ReturnType<typeof createFinancialModel>;
  options: ReportOptions;
  period?: ReportPeriod;
  dark: boolean;
}>();

const storageKey = 'meridian-pivot-layout-v1';
const preset = ref<PivotPreset>('Revenue by Region');
const layout = shallowRef<PivotLayout>();
const activeLayout = shallowRef<PivotLayout>();
const grid = ref<{ $el: HTMLRevoGridElement }>();
const fieldsHost = ref<HTMLElement>();
const showingFields = ref(false);
const announcement = ref('');
const plugins = [PivotPlugin];
const source = computed(() => props.model.pivot(props.options, props.period));
const currency = computed(() => reportingCurrency(props.options));
watch(currency, () => {
  layout.value = activeLayout.value ?? layout.value;
});

const pivot = computed<PivotConfig>(() => ({
  ...formatPivotLayout(
    layout.value ?? createPivotLayout(preset.value, currency.value),
    currency.value,
  ),
  dimensions: pivotFields,
  aggregationSemantics: 'local',
  collapsed: true,
  groupAggregations: true,
  totals: { grandTotal: true, subtotals: true },
  hasConfigurator: showingFields.value,
  mountTo: showingFields.value ? fieldsHost.value : undefined,
}));

function applyPreset(event: Event) {
  preset.value = (event.target as HTMLSelectElement).value as PivotPreset;
  layout.value = undefined;
  activeLayout.value = undefined;
  announcement.value = '';
}

function updateLayout(event: CustomEvent<PivotConfig>) {
  const { rows, columns, values, filters, filterSelections, expanded } =
    event.detail;
  activeLayout.value = {
    rows,
    columns,
    values,
    filters,
    filterSelections,
    expanded,
  };
}

function toggleFields() {
  layout.value = activeLayout.value ?? layout.value;
  showingFields.value = !showingFields.value;
}

function saveLayout() {
  try {
    const { rows, columns, values, filters, filterSelections, expanded } =
      activeLayout.value ?? pivot.value;
    localStorage.setItem(
      storageKey,
      JSON.stringify({
        preset: preset.value,
        layout: { rows, columns, values, filters, filterSelections, expanded },
      }),
    );
    announcement.value = 'Pivot layout saved on this browser.';
  } catch {
    announcement.value = 'The browser could not save this layout.';
  }
}

async function exportPivot() {
  try {
    const plugins = await grid.value?.$el.getPlugins();
    const plugin = plugins?.find((item) => item instanceof PivotPlugin);
    if (!plugin) throw new Error('Pivot unavailable');
    const result = Uint8Array.from(plugin.exportXlsx());
    const url = URL.createObjectURL(
      new Blob([result], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      }),
    );
    const anchor = Object.assign(document.createElement('a'), {
      href: url,
      download: 'meridian-pivot.xlsx',
    });
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    announcement.value = 'The current Pivot view could not be exported.';
  }
}

onMounted(() => {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    if (!saved || !Object.hasOwn(pivotPresets, saved.preset)) return;
    if (
      !Array.isArray(saved.layout?.rows) ||
      !Array.isArray(saved.layout?.values)
    )
      return;
    preset.value = saved.preset;
    const { rows, columns, values, filters, filterSelections, expanded } =
      saved.layout;
    layout.value = {
      rows,
      columns,
      values,
      filters,
      filterSelections,
      expanded,
    };
  } catch {
    announcement.value = 'The saved layout could not be loaded.';
  }
});
</script>

<template>
  <section class="financial-pivot-workspace" aria-label="Pivot analysis">
    <div class="workspace-controls">
      <label>
        Layout
        <select v-rv-control :value="preset" @change="applyPreset">
          <option v-for="(_, name) in pivotPresets" :key="name" :value="name">
            {{ name }}
          </option>
        </select>
      </label>
      <button
        v-rv-control
        type="button"
        :aria-expanded="showingFields"
        @click="toggleFields"
      >
        Pivot fields
      </button>
      <button v-rv-control type="button" @click="saveLayout">
        Save layout
      </button>
      <button v-rv-control type="button" @click="exportPivot">
        Export pivot XLSX
      </button>
      <span role="status">{{ announcement }}</span>
    </div>
    <p class="pivot-scope">
      Actuals through June 2026. Budget and forecast cover the selected period.
    </p>
    <div class="pivot-body">
      <RevoGrid
        ref="grid"
        class="pivot-grid"
        :theme="dark ? 'darkCompact' : 'compact'"
        :source="source"
        :plugins="plugins"
        :pivot.prop="pivot"
        :row-size="32"
        :col-size="132"
        hide-attribution
        readonly
        range
        resize
        @pivot-config-update="updateLayout"
      />
      <aside
        v-show="showingFields"
        ref="fieldsHost"
        class="pivot-fields"
        aria-label="Configure pivot fields"
      />
    </div>
  </section>
</template>

<style scoped>
.financial-pivot-workspace {
  display: flex;
  flex-direction: column;
  min-height: 390px;
  height: 100%;
}
.workspace-controls {
  display: flex;
  gap: 8px;
  align-items: center;
  padding: 8px;
  flex-wrap: wrap;
}
.workspace-controls label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}
.workspace-controls :is(select, button) {
  border: 1px solid var(--vp-c-divider);
  padding: 5px 8px;
}
.workspace-controls button {
  cursor: pointer;
}
.workspace-controls [role='status'] {
  font-size: 12px;
}
.pivot-scope {
  color: var(--fr-muted);
  font-size: 11px;
  padding: 0 8px 5px !important;
}
.pivot-grid {
  --revo-grid-cell-padding: 0 8px;
  --revo-grid-header-padding: 0 8px;
}
.pivot-body {
  display: flex;
  flex: 1;
  min-height: 330px;
}
.pivot-grid {
  flex: 1;
  min-width: 0;
  min-height: 330px;
}
.pivot-fields {
  flex: 0 0 min(300px, 42%);
  max-height: 60vh;
  overflow: auto;
}
@media (max-width: 600px) {
  .pivot-body {
    flex-direction: column;
  }
  .pivot-fields {
    flex: 0 0 auto;
    max-height: 18rem;
  }
}
</style>
