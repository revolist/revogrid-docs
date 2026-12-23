<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import RevoGrid from '@revolist/vue3-datagrid';
import { Button as UiButton } from '@revolist/ui/vue';
import type {
  BeforeRangeSaveDataDetails,
  BeforeSaveDataDetails,
  ColumnData,
  RangeClipboardPasteEvent,
} from '@revolist/revogrid';
import {
  ACTUAL_THROUGH,
  FORECAST_MONTHS,
  SCENARIOS,
  formatValue,
  makeMonth,
  makePeriods,
  planningKey,
  reportingCurrency,
} from './finance';
import type { FinancialModel, PlanningRow, ReportOptions } from './finance';
import { changePlan, historyFor, increaseAdvertising } from './planning-state';
import type { Overrides } from './planning-state';
import { readLocal, writeLocal } from './report-state';

type GridRow = {
  id: string;
  account: string;
  legalEntity: string;
  currency: string;
} & Record<string, string | number>;

const props = defineProps<{
  model: FinancialModel;
  options: ReportOptions;
  dark: boolean;
  scenario: string;
  overrides: Readonly<Overrides>;
  scenarioOverrides?: Readonly<Record<string, Overrides>>;
}>();
const emit = defineEmits<{
  scenario: [name: string];
  overrides: [changes: Overrides];
}>();
const status = ref('');
const customName = ref('');
const scenarioMenu = ref<HTMLDetailsElement>();
const customNames = ref<string[]>([]);
const forecastOptions = computed(() => ({
  ...props.options,
  scenario: props.scenario,
  overrides: props.overrides,
}));
const history = computed(() =>
  reactive(historyFor(props.model, props.scenario)),
);
const undoAvailable = computed(() => history.value.undo.length > 0);
const redoAvailable = computed(() => history.value.redo.length > 0);
const period = makePeriods('quarterly').find((item) => item.id === 'fy')!;
const planning = computed(() => props.model.planning(forecastOptions.value));
const byId = computed(
  () => new Map(planning.value.map((row) => [row.id, row])),
);
const compare = ref('baseline:Base Case');
const reporting = computed(() => reportingCurrency(props.options));
const monthKeys = [ACTUAL_THROUGH, ...FORECAST_MONTHS];
const availableScenarios = computed(() => [...SCENARIOS, ...customNames.value]);
const comparisonScenarios = computed(() => [
  ...SCENARIOS.map((scenario) => ({
    id: `baseline:${scenario}`,
    label: `${scenario} baseline`,
    scenario,
    saved: false,
  })),
  ...availableScenarios.value
    .filter(
      (name) =>
        customNames.value.includes(name) ||
        Object.hasOwn(props.scenarioOverrides ?? {}, name),
    )
    .map((scenario) => ({
      id: `scenario:${scenario}`,
      label: scenario,
      scenario,
      saved: true,
    })),
]);
const hasAdvertising = computed(() =>
  planning.value.some((row) => row.accountId === 'advertising'),
);
const forecastTotals = computed(() => totalRows(forecastOptions.value));
const comparisonTotals = computed(() => {
  const choice = comparisonScenarios.value.find(
    ({ id }) => id === compare.value,
  );
  const scenario = choice?.scenario ?? 'Base Case';
  return totalRows({
    ...props.options,
    scenario,
    overrides: choice?.saved ? props.scenarioOverrides?.[scenario] : undefined,
  });
});
const money = (value: number | null) =>
  formatValue(value, {
    currency: reporting.value,
    scale: 'millions',
    decimals: 2,
  });

function totalRows(options: ReportOptions) {
  return props.model
    .report('profit-loss', [period], options)
    .filter((row) =>
      ['operating-expenses', 'ebitda', 'net-income'].includes(row.id),
    )
    .map((row) => ({
      id: row.id,
      label: row.label,
      amount: row.cells[period.id].actual,
    }));
}

const source = computed<GridRow[]>(() =>
  planning.value.map((row) => ({
    id: row.id,
    account: row.account,
    legalEntity: row.entityName,
    currency: row.currency,
    ...Object.fromEntries(
      monthKeys.map(
        (month) =>
          [
            month,
            (row.values[month] ?? row.historical[month] ?? 0) / 100,
          ] as const,
      ),
    ),
  })),
);

const columns: ColumnData = [
  {
    prop: 'account',
    name: 'Account',
    pin: 'colPinStart',
    size: 205,
    readonly: true,
  },
  { prop: 'legalEntity', name: 'Legal entity', size: 176, readonly: true },
  { prop: 'currency', name: 'Currency', size: 86, readonly: true },
  ...monthKeys.map((month) => {
    const historical = month === ACTUAL_THROUGH;
    return {
      prop: month,
      name: `${makeMonth(month).label}${historical ? ' actual' : ''}`,
      readonly: historical,
      size: historical ? 142 : 124,
      cellTemplate: (h, { model }) =>
        h(
          'span',
          { class: historical ? 'fr-plan-amount locked' : 'fr-plan-amount' },
          formatValue(Number(model[month]) * 100, { decimals: 2 }),
        ),
    } satisfies ColumnData[number];
  }),
];

onMounted(() => {
  const saved = readLocal<unknown>('custom-scenarios', []);
  customNames.value = Array.isArray(saved)
    ? saved
        .filter((name): name is string => typeof name === 'string')
        .slice(0, 20)
    : [];
});

function commit(next: Overrides, message: string) {
  if (
    Object.entries(next).length === Object.entries(props.overrides).length &&
    Object.entries(next).every(([key, value]) => props.overrides[key] === value)
  )
    return;
  history.value.undo.push({ ...props.overrides });
  if (history.value.undo.length > 40) history.value.undo.shift();
  history.value.redo = [];
  emit('overrides', next);
  status.value = message;
}

function restore(direction: 'undo' | 'redo') {
  const previous = history.value[direction].pop();
  if (!previous) return;
  const destination = direction === 'undo' ? 'redo' : 'undo';
  history.value[destination].push({ ...props.overrides });
  emit('overrides', previous);
  status.value =
    direction === 'undo' ? 'Previous amounts restored.' : 'Change reapplied.';
}

function apply(
  edits: { row: PlanningRow; month: string; value: unknown }[],
  label: string,
) {
  try {
    commit(changePlan(props.overrides, edits), label);
  } catch (error) {
    status.value =
      error instanceof Error
        ? error.message
        : 'The forecast edit could not be applied.';
  }
}

function editCell(event: CustomEvent<BeforeSaveDataDetails>) {
  event.preventDefault();
  const { model, prop, val } = event.detail;
  const row = byId.value.get(String(model.id));
  if (row)
    apply([{ row, month: String(prop), value: val }], 'Forecast updated.');
}

function editRange(event: CustomEvent<BeforeRangeSaveDataDetails>) {
  event.preventDefault();
  const { models, data } = event.detail;
  const edits = Object.entries(data).flatMap(([index, changes]) => {
    const row = byId.value.get(String(models[Number(index)]?.id));
    return row
      ? Object.entries(changes).map(([month, value]) => ({ row, month, value }))
      : [];
  });
  if (edits.length) apply(edits, `${edits.length} forecast cells updated.`);
}

function validatePaste(event: CustomEvent<RangeClipboardPasteEvent>) {
  const { range, colType } = event.detail;
  // The main region starts with Legal entity, Currency, and June actual.
  if (range && (colType === 'colPinStart' || range.x < 3)) {
    event.preventDefault();
    status.value =
      'The paste crosses protected cells. Start in an editable forecast month.';
  }
}

function addScenario() {
  const name = customName.value.trim();
  const duplicate = availableScenarios.value.some(
    (scenario) => scenario.toLowerCase() === name.toLowerCase(),
  );
  if (!name || duplicate || customNames.value.length >= 20) {
    status.value =
      'Use a distinct scenario name. This browser can store up to 20 custom scenarios.';
    return;
  }
  customNames.value = [...customNames.value, name];
  writeLocal('custom-scenarios', customNames.value);
  const source = Object.fromEntries(
    props.model
      .planning({
        ...forecastOptions.value,
        entities: [],
        regions: [],
        departments: [],
      })
      .flatMap((row) =>
        FORECAST_MONTHS.map((month) => [
          planningKey(row.id, month),
          row.values[month],
        ]),
      ),
  );
  emit('scenario', name);
  emit('overrides', source);
  customName.value = '';
  if (scenarioMenu.value) scenarioMenu.value.open = false;
  status.value = `Scenario ${name} saved on this browser.`;
}

function applyAdvertising() {
  try {
    commit(
      increaseAdvertising(props.overrides, planning.value),
      'Advertising forecast increased 15% for the remaining months.',
    );
  } catch (error) {
    status.value =
      error instanceof Error
        ? error.message
        : 'The forecast update could not be applied.';
  }
}

function keyboard(event: KeyboardEvent) {
  const key = event.key.toLowerCase();
  if (!(event.metaKey || event.ctrlKey) || (key !== 'z' && key !== 'y')) return;
  const input = event
    .composedPath()
    .some(
      (target) =>
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement,
    );
  if (input) return;
  event.preventDefault();
  restore(key === 'y' || event.shiftKey ? 'redo' : 'undo');
}
</script>

<template>
  <section
    class="fr-planning"
    aria-label="Budget and forecast workspace"
    @keydown.capture="keyboard"
  >
    <div class="fr-plan-toolbar">
      <label class="fr-field"
        >Scenario
        <select
          :value="scenario"
          aria-label="Forecast scenario"
          @change="emit('scenario', ($event.target as HTMLSelectElement).value)"
        >
          <option v-for="name in availableScenarios" :key="name" :value="name">
            {{ name }}
          </option>
        </select>
      </label>
      <label class="fr-field"
        >Compare to
        <select v-model="compare" aria-label="Compare forecast to">
          <option
            v-for="choice in comparisonScenarios"
            :key="choice.id"
            :value="choice.id"
          >
            {{ choice.label }}
          </option>
        </select>
      </label>
      <UiButton
        size="compact"
        :disabled="!hasAdvertising"
        @click="applyAdvertising"
        >Increase advertising 15%</UiButton
      >
      <UiButton
        size="compact"
        :disabled="!undoAvailable"
        @click="restore('undo')"
        >Undo</UiButton
      >
      <UiButton
        size="compact"
        :disabled="!redoAvailable"
        @click="restore('redo')"
        >Redo</UiButton
      >
      <details ref="scenarioMenu" class="fr-menu">
        <summary>Manage scenario</summary>
        <div class="fr-popover">
          <form class="fr-plan-create" @submit.prevent="addScenario">
            <label class="fr-popover-field"
              >New scenario name
              <input v-model="customName" maxlength="45" required
            /></label>
            <UiButton type="submit" size="compact">Save a copy</UiButton>
          </form>
          <UiButton
            size="compact"
            :disabled="!Object.keys(overrides).length"
            @click="commit({}, 'Scenario reset to its modeled values.')"
            >Reset scenario</UiButton
          >
        </div>
      </details>
      <details class="fr-menu">
        <summary>Editing help</summary>
        <div class="fr-popover fr-plan-help">
          <p>
            Enter local-currency amounts, paste rectangular ranges, or drag the
            fill handle. June actuals are protected.
          </p>
          <p>
            Formula inputs use the RevoGrid evaluator and save the result in
            cents. Try <code>=ROUND(BASELINE*1.15,2)</code>.
            <code>BASELINE</code> refers to the same account and forecast month
            in the original Base Case. <code>ACTUAL</code> refers to the
            account’s June close.
          </p>
        </div>
      </details>
    </div>
    <dl
      class="fr-plan-totals"
      aria-label="FY 2026 forecast in reporting currency, millions"
    >
      <div v-for="(total, index) in forecastTotals" :key="total.id">
        <dt>
          {{ total.label }} <small>FY26 · {{ reporting }}m</small>
        </dt>
        <dd>
          <strong>{{ money(total.amount) }}</strong><small
            >vs {{ money(comparisonTotals[index].amount) }}</small
          >
        </dd>
      </div>
    </dl>
    <RevoGrid
      v-if="source.length"
      class="fr-plan-grid"
      aria-label="Editable local-currency forecast by account"
      :source="source"
      :columns="columns"
      :theme="dark ? 'darkCompact' : 'compact'"
      :row-size="32"
      :frame-size="3"
      :use-clipboard="{ rangeFill: true }"
      range
      resize
      hide-attribution
      @beforeedit="editCell"
      @beforerangeedit="editRange"
      @clipboardrangepaste="validatePaste"
    />
    <p v-else class="fr-plan-empty">
      No planning accounts match the report filters.
    </p>
    <footer class="fr-plan-status" aria-live="polite">
      {{
        status ||
        'Local currency · June actuals locked · Edits saved on this browser'
      }}
    </footer>
  </section>
</template>

<style scoped>
.fr-planning {
  display: grid;
  grid-template-rows: auto auto minmax(0, 1fr) auto;
  height: 100%;
}
.fr-plan-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: flex-end;
  padding: 10px 12px;
}
.fr-plan-toolbar .fr-menu {
  margin-bottom: 1px;
}
.fr-plan-totals {
  display: flex;
  flex-wrap: wrap;
  margin: 0;
  border-block: 1px solid var(--vp-c-divider);
}
.fr-plan-totals div {
  padding: 8px 14px;
  min-width: 154px;
  border-inline-end: 1px solid var(--vp-c-divider);
}
.fr-plan-totals dt,
.fr-plan-status {
  font-size: 12px;
  color: var(--vp-c-text-2);
}
.fr-plan-totals dd {
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  align-items: baseline;
  font-variant-numeric: tabular-nums;
}
.fr-plan-totals small {
  color: var(--vp-c-text-2);
  font-weight: normal;
  font-size: 11px;
}
.fr-plan-grid {
  height: 100%;
  width: 100%;
  min-width: 0;
}
.fr-plan-grid :deep(.fr-plan-amount) {
  display: block;
  width: 100%;
  text-align: right;
  font-variant-numeric: tabular-nums;
}
.fr-plan-grid :deep(.fr-plan-amount.locked) {
  color: var(--vp-c-text-2);
}
.fr-plan-status {
  padding: 4px 12px;
  min-height: 28px;
  border-top: 1px solid var(--vp-c-divider);
}
.fr-plan-empty {
  padding: 12px;
}
.fr-plan-create {
  display: grid;
  gap: 6px;
  margin-bottom: 8px;
}
.fr-plan-help {
  width: min(320px, 85vw);
  line-height: 1.5;
  font-size: 12px;
}
.fr-plan-help p + p {
  margin-top: 8px;
}
</style>
