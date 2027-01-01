<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import RevoGrid from '@revolist/vue3-datagrid';
import {
  ClipboardPlugin,
  renderGroupCell,
  renderVisualCell,
} from '@revolist/revogrid-pro';
import {
  Button as UiButton,
  IconButton as UiIconButton,
  NumberInput as UiNumberInput,
  SearchInput as UiSearchInput,
  SvgIcon as UiSvgIcon,
  TextInput as UiTextInput,
} from '@revolist/ui/vue';
import undoIcon from '@fortawesome/fontawesome-free/svgs/solid/rotate-left.svg?raw';
import redoIcon from '@fortawesome/fontawesome-free/svgs/solid/rotate-right.svg?raw';
import helpIcon from '@fortawesome/fontawesome-free/svgs/regular/circle-question.svg?raw';
import FinancialSelect from './FinancialSelect.vue';
import FinancialPopover from './FinancialPopover.vue';
import type {
  BeforeRangeSaveDataDetails,
  BeforeSaveDataDetails,
  ColumnData,
  ColumnRegular,
  FocusAfterRenderEvent,
  RangeClipboardPasteEvent,
} from '@revolist/revogrid';
import {
  ACTUAL_THROUGH,
  FORECAST_MONTHS,
  PLAN_ACTUAL_MONTHS,
  SCENARIOS,
  formatValue,
  makeMonth,
  makePeriods,
  reportingCurrency,
} from './finance';
import type {
  FinancialModel,
  PlanningRow,
  ReportOptions,
  ReportRow,
} from './finance';
import {
  adjustForecast,
  applyForecastDriver,
  changeConsolidatedPlan,
  changePlan,
  historyFor,
} from './planning-state';
import type { Overrides } from './planning-state';
import {
  FORECAST_DRIVERS,
  FORECAST_PROFILE_KEY,
  forecastDriverValue,
  forecastScenario,
} from './finance/forecast';

import { DEFAULT_COLLAPSED, readLocal, writeLocal } from './report-state';
import { visibleRows } from './statement-grid';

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
const plugins = [ClipboardPlugin];
const layout = ref<'consolidated' | 'entity'>('consolidated');
const layouts = [
  { value: 'consolidated' as const, label: 'Consolidated statement' },
  { value: 'entity' as const, label: 'Legal entity accounts' },
];
const collapsed = ref([...DEFAULT_COLLAPSED]);
const query = ref('');
const customName = ref('');
const scenarioMenu = ref(false);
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
const canReset = computed(() =>
  Object.keys(props.overrides).some((key) => key !== FORECAST_PROFILE_KEY),
);
const period = makePeriods('quarterly').find((item) => item.id === 'fy')!;
const planning = computed(() => props.model.planning(forecastOptions.value));
const byId = computed(
  () => new Map(planning.value.map((row) => [row.id, row])),
);
const compare = ref('baseline:Base Case');
const reporting = computed(() => reportingCurrency(props.options));
const monthKeys = [...PLAN_ACTUAL_MONTHS, ...FORECAST_MONTHS];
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
const adjustmentMenu = ref(false);
const targetedRow = ref<string>();
const targetedMonth = ref<string>();
const adjustmentPercent = ref<number | undefined>(15);
const comparisonOptions = computed(() => {
  const choice = comparisonScenarios.value.find(
    ({ id }) => id === compare.value,
  );
  const scenario = choice?.scenario ?? 'Base Case';
  return {
    ...props.options,
    scenario,
    overrides: choice?.saved ? props.scenarioOverrides?.[scenario] : undefined,
  };
});
const statementPeriods = [...monthKeys.map(makeMonth), period];
const statement = computed(() =>
  props.model.report('profit-loss', statementPeriods, forecastOptions.value),
);
const statementById = computed(
  () => new Map(statement.value.map((row) => [row.id, row])),
);
const statementParents = computed(
  () => new Set(statement.value.map(({ parentId }) => parentId)),
);
const originalPlan = computed(
  () =>
    new Map(
      props.model
        .report('profit-loss', statementPeriods, {
          ...props.options,
          scenario: 'Base Case',
          overrides: undefined,
        })
        .map((row) => [row.id, row]),
    ),
);
const comparedPlan = computed(() =>
  compare.value === 'baseline:Base Case'
    ? originalPlan.value
    : new Map(
        props.model
          .report('profit-loss', [period], comparisonOptions.value)
          .map((row) => [row.id, row]),
      ),
);
const entitiesByAccount = computed(() => {
  const entries = new Map<string, PlanningRow[]>();
  for (const row of planning.value) {
    const group = entries.get(row.accountId) ?? [];
    group.push(row);
    entries.set(row.accountId, group);
  }
  return entries;
});
function underAccount(account: string, ancestor: string) {
  for (
    let entry = statementById.value.get(account);
    entry;
    entry = statementById.value.get(entry.parentId ?? '')
  ) {
    if (entry.id === ancestor) return true;
  }
  return false;
}
const adjustmentRows = computed(() => {
  const id = targetedRow.value;
  if (!id)
    return planning.value.filter((row) => row.accountId === 'advertising');
  if (layout.value === 'consolidated') {
    return planning.value.filter(
      (row) => canEditAccount(row.accountId) && underAccount(row.accountId, id),
    );
  }
  const selected = byId.value.get(id);
  return selected && canEditAccount(selected.accountId) ? [selected] : [];
});
const adjustmentLabel = computed(() => {
  const first = adjustmentRows.value[0];
  if (!first) return 'Choose a forecast account';
  const selected =
    layout.value === 'consolidated' &&
    statementById.value.get(targetedRow.value ?? '');
  if (selected) return selected.label;
  return adjustmentRows.value.length === 1
    ? `${first.account} · ${first.entityName}`
    : `${first.account} · ${adjustmentRows.value.length} entities`;
});
const forecastTotals = computed(() => totalRows(forecastOptions.value));
const comparisonTotals = computed(() => totalRows(comparisonOptions.value));
const selectedForecast = computed(() => {
  const month = targetedMonth.value;
  const row = source.value.find(({ id }) => id === targetedRow.value) as
    (GridRow & { kind?: string }) | undefined;
  if (!row || !month || typeof row[month] !== 'number') return;
  const isPercent = row.kind === 'ratio' || row.kind === 'driver';
  return {
    name: row.account,
    label: `${makeMonth(month).label}, ${month <= ACTUAL_THROUGH ? 'actual' : 'forecast'}`,
    amount: formatValue(
      Math.round(row[month] * (row.kind === 'ratio' ? 10_000 : 100)),
      {
        currency:
          layout.value === 'entity'
            ? (row.currency as typeof reporting.value)
            : reporting.value,
        kind: isPercent ? 'percent' : 'money',
        decimals: 2,
      },
    ),
  };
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

const sum = (values: Record<string, number>) =>
  Object.values(values).reduce((total, amount) => total + amount, 0);
const comparisonEntities = computed(
  () =>
    new Map(
      props.model.planning(comparisonOptions.value).map((row) => [row.id, row]),
    ),
);
const comparisonColumnName = computed(() =>
  compare.value === 'baseline:Base Case' && props.scenario === 'Base Case'
    ? 'Original'
    : 'Comparison',
);
const entitySource = computed<GridRow[]>(() =>
  planning.value.map((row) => {
    const actual = sum(row.historical);
    const scenario = actual + sum(row.values);
    const baseline =
      actual +
      sum(comparisonEntities.value.get(row.id)?.values ?? row.baseline);
    return {
      id: row.id,
      account: row.account,
      accountId: row.accountId,
      legalEntity: row.entityName,
      currency: row.currency,
      annualScenario: scenario / 100,
      annualBaseline: baseline / 100,
      annualVariance: (scenario - baseline) / 100,
      ...Object.fromEntries(
        monthKeys.map(
          (month) =>
            [
              month,
              (row.values[month] ?? row.historical[month] ?? 0) / 100,
            ] as const,
        ),
      ),
    };
  }),
);

function planningColumn(
  prop: string,
  name: string,
  readonly: boolean,
  size = 94,
): ColumnData[number] {
  return {
    prop,
    name,
    size,
    readonly: ({ model }) => readonly || !canEditAccount(model.accountId),
    cellTemplate: (h, { model }) =>
      renderVisualCell(h, {
        kind: 'text',
        className:
          readonly || !canEditAccount(model.accountId)
            ? 'fr-plan-amount locked'
            : 'fr-plan-amount',
        text: formatValue(Math.round(Number(model[prop]) * 100), {
          decimals: 2,
        }),
      }),
  };
}
const entityColumns = computed<ColumnData>(() => [
  {
    prop: 'account',
    name: 'Account',
    pin: 'colPinStart',
    size: 185,
    readonly: true,
  },
  { prop: 'legalEntity', name: 'Legal entity', size: 156, readonly: true },
  { prop: 'currency', name: 'Currency', size: 74, readonly: true },
  {
    name: 'Closed actuals',
    children: PLAN_ACTUAL_MONTHS.map((month) =>
      planningColumn(month, makeMonth(month).label.split(' ')[0], true),
    ),
  },
  {
    name: 'Editable forecast',
    children: FORECAST_MONTHS.map((month) =>
      planningColumn(month, makeMonth(month).label.split(' ')[0], false),
    ),
  },
  {
    name: 'FY 2026 · Local currency',
    children: [
      planningColumn('annualScenario', 'Scenario', true, 116),
      planningColumn('annualBaseline', comparisonColumnName.value, true, 116),
      planningColumn('annualVariance', 'Variance', true, 116),
    ],
  },
]);

const consolidatedSource = computed(() =>
  visibleRows(statement.value, collapsed.value, query.value).map((row) => {
    const divisor = row.kind === 'ratio' ? 10_000 : 100;
    const amount = (line: ReportRow | undefined, id: string) => {
      const cents = line?.cells[id]?.actual;
      return cents == null ? null : cents / divisor;
    };
    const actual = amount(row, period.id);
    const comparison = amount(comparedPlan.value.get(row.id), period.id);
    return {
      ...row,
      account: row.label,
      annualScenario: actual,
      annualBaseline: comparison,
      annualVariance:
        actual == null || comparison == null ? null : actual - comparison,
      ...Object.fromEntries(
        monthKeys.map((month) => [month, amount(row, month)]),
      ),
    };
  }),
);
const drivers = computed(() =>
  FORECAST_DRIVERS.filter(({ label }) =>
    label.toLocaleLowerCase().includes(query.value.trim().toLocaleLowerCase()),
  ).map(({ id, label }) => ({
    id,
    account: label,
    depth: 1,
    kind: 'driver',
    annualScenario: null,
    annualBaseline: null,
    annualVariance: null,
    ...Object.fromEntries(
      monthKeys.map((month) => [
        month,
        FORECAST_MONTHS.includes(month)
          ? forecastDriverValue(props.overrides, id, month) / 100
          : null,
      ]),
    ),
  })),
);
const source = computed(() =>
  layout.value === 'entity'
    ? entitySource.value
    : [...drivers.value, ...consolidatedSource.value],
);

function canEditAccount(id: string) {
  return id !== 'income-tax' && entitiesByAccount.value.has(id);
}

function canEditConsolidated(id: string) {
  return (
    canEditAccount(id) || FORECAST_DRIVERS.some((driver) => driver.id === id)
  );
}

function consolidatedColumn(
  prop: string,
  name: string,
  forecast = false,
  size = 74,
): ColumnRegular {
  return {
    prop,
    name,
    size,
    readonly: ({ model }) => !forecast || !canEditConsolidated(model.id),
    cellProperties: ({ model }) => ({
      class: {
        'fr-group-cell': model.kind === 'group',
        'fr-calculated-cell': model.kind === 'calculated',
        'fr-plan-editable': forecast && canEditConsolidated(model.id),
      },
    }),
    cellTemplate: (h, { model }) => {
      const value = model[prop] as number | null;
      const ratio = model.kind === 'ratio';
      const driver = model.kind === 'driver';
      if (driver)
        return renderVisualCell(h, {
          kind: 'text',
          className: 'fr-plan-amount fr-plan-driver',
          text: formatValue(value === null ? null : Math.round(value * 100), {
            kind: 'percent',
            decimals: 2,
          }),
        });

      return renderVisualCell(h, {
        kind: 'text',
        className:
          forecast && canEditConsolidated(model.id)
            ? 'fr-plan-amount'
            : 'fr-plan-amount locked',
        title:
          value === null
            ? undefined
            : ratio
              ? formatValue(Math.round(value * 10000), { kind: 'percent' })
              : formatValue(Math.round(value * 100), {
                  currency: reporting.value,
                  decimals: 2,
                }),
        text: formatValue(
          value === null ? null : Math.round(value * (ratio ? 10000 : 100)),
          {
            scale: 'thousands',
            kind: ratio
              ? prop === 'annualVariance'
                ? 'points'
                : 'percent'
              : 'money',
            zeroAsDash: true,
          },
        ),
      });
    },
  };
}

const consolidatedColumns = computed<ColumnData>(() => [
  {
    prop: 'account',
    name: `Account · ${reporting.value} thousands`,
    pin: 'colPinStart',
    size: 252,
    readonly: true,
    cellTemplate: (h, { model }) => {
      const expandable =
        statementParents.value.has(model.id) && !query.value.trim();
      const expanded =
        !collapsed.value.includes(model.id) || Boolean(query.value.trim());
      return h(
        'div',
        {
          class: 'fr-plan-account',
          style: { paddingInlineStart: `${8 + model.depth * 15}px` },
          title: model.account,
        },
        renderGroupCell(h, {
          variant: 'tree',
          expandIcon: 'chevron',
          label: model.account,
          labelClassName: 'fr-account-label',
          actionClassName: 'fr-tree-button',
          actionLabel: `${expanded ? 'Collapse' : 'Expand'} ${model.account}`,
          expanded,
          onActivate: expandable
            ? (event) => {
                event.stopPropagation();
                collapsed.value = expanded
                  ? [...collapsed.value, model.id]
                  : collapsed.value.filter((id) => id !== model.id);
              }
            : undefined,
          leading: expandable
            ? undefined
            : (h) => h('span', { class: 'fr-tree-spacer' }),
        }),
      );
    },
  },
  {
    name: 'Actual',
    children: PLAN_ACTUAL_MONTHS.map((month) =>
      consolidatedColumn(month, makeMonth(month).label.split(' ')[0]),
    ),
  },
  {
    name: 'Forecast',
    children: FORECAST_MONTHS.map((month) =>
      consolidatedColumn(month, makeMonth(month).label.split(' ')[0], true),
    ),
  },
  {
    name: 'FY 2026',
    children: [
      consolidatedColumn('annualScenario', props.scenario, false, 88),
      consolidatedColumn(
        'annualBaseline',
        comparisonColumnName.value,
        false,
        88,
      ),
      consolidatedColumn('annualVariance', 'Change', false, 84),
    ],
  },
]);
const columns = computed(() =>
  layout.value === 'entity' ? entityColumns.value : consolidatedColumns.value,
);

watch(layout, (value) => writeLocal('planning-layout', value));
watch(collapsed, (value) => writeLocal('planning-collapsed', value));
onMounted(() => {
  if (readLocal<string>('planning-layout', '') === 'entity')
    layout.value = 'entity';
  const expanded = readLocal<unknown>('planning-collapsed', null);
  if (Array.isArray(expanded))
    collapsed.value = expanded.filter(
      (id): id is string => typeof id === 'string',
    );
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
  edits: { id: string; month: string; value: unknown }[],
  label: string,
) {
  try {
    if (layout.value === 'entity') {
      const local = edits.map(({ id, month, value }) => {
        const row = byId.value.get(id);
        if (!row || !canEditAccount(row.accountId))
          throw new RangeError(
            'Select an editable forecast account and month.',
          );
        return { row, month, value };
      });
      commit(changePlan(props.overrides, local), label);
      return;
    }
    const pending = { ...props.overrides };
    const accounts = edits.filter(({ id, month, value }) => {
      const driver = FORECAST_DRIVERS.find((item) => item.id === id);
      if (!driver) return true;
      applyForecastDriver(pending, driver.id, month, value);
      return false;
    });
    const targetRows =
      accounts.length === edits.length || !accounts.length
        ? planning.value
        : props.model.planning({
            ...forecastOptions.value,
            overrides: pending,
          });
    const cells = accounts.map(({ id, month, value }) => {
      const entityRows = targetRows.filter((row) => row.accountId === id);
      const original = originalPlan.value.get(id);
      if (
        !canEditAccount(id) ||
        !entityRows.length ||
        !original ||
        !FORECAST_MONTHS.includes(month)
      )
        throw new RangeError(
          'Closed months and calculated rows are protected.',
        );
      return {
        entities: entityRows,
        month,
        value,
        inputs: {
          baseline: { [month]: original.cells[month].actual ?? 0 },
          historical: {
            [ACTUAL_THROUGH]: original.cells[ACTUAL_THROUGH].actual ?? 0,
          },
        },
      };
    });
    const result = changeConsolidatedPlan(
      props.model,
      pending,
      cells,
      reporting.value,
    );
    commit(
      result.changes,
      result.rounded
        ? `${label} Currency rounding affected the final amount.`
        : label,
    );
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
  apply(
    [{ id: String(model.id), month: String(prop), value: val }],
    'Forecast updated.',
  );
}

function editRange(event: CustomEvent<BeforeRangeSaveDataDetails>) {
  event.preventDefault();
  const { models, data } = event.detail;
  const edits = Object.entries(data).flatMap(([index, changes]) =>
    Object.entries(changes).map(([month, value]) => ({
      id: String(models[Number(index)]?.id),
      month,
      value,
    })),
  );
  if (edits.length) apply(edits, `${edits.length} forecast cells updated.`);
}

function validatePaste(event: CustomEvent<RangeClipboardPasteEvent>) {
  const { range, colType } = event.detail;
  const firstForecast =
    (layout.value === 'entity' ? 2 : 0) + PLAN_ACTUAL_MONTHS.length;
  const lastForecast = firstForecast + FORECAST_MONTHS.length - 1;
  if (!range) return;
  if (
    colType !== 'rgCol' ||
    range.x < firstForecast ||
    range.x1 > lastForecast
  ) {
    event.preventDefault();
    status.value =
      'The paste crosses protected cells. Start in an editable forecast month.';
    return;
  }
  const spansProtectedRow = source.value
    .slice(range.y, range.y1 + 1)
    .some((row) =>
      'accountId' in row
        ? !canEditAccount(String(row.accountId))
        : !canEditConsolidated(String(row.id)),
    );
  if (spansProtectedRow) {
    event.preventDefault();
    status.value =
      'The paste crosses protected rows. Select editable forecast accounts or assumptions.';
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
  const profile = SCENARIOS.indexOf(forecastScenario(forecastOptions.value));
  emit('scenario', name);
  emit('overrides', { ...props.overrides, [FORECAST_PROFILE_KEY]: profile });
  customName.value = '';
  scenarioMenu.value = false;
  status.value = `Scenario ${name} saved on this browser.`;
}

function resetScenario() {
  const profile = props.overrides[FORECAST_PROFILE_KEY];
  commit(
    profile === undefined ? {} : { [FORECAST_PROFILE_KEY]: profile },
    'Scenario reset to its modeled values.',
  );
}

function focusAccount(event: CustomEvent<FocusAfterRenderEvent>) {
  targetedRow.value = String(event.detail.model?.id ?? '');
  const prop = String(event.detail.column?.prop ?? '');
  targetedMonth.value = monthKeys.includes(prop) ? prop : undefined;
}

function applyAdjustment(percent: number | undefined) {
  if (percent === undefined || !adjustmentRows.value.length) return;
  try {
    commit(
      adjustForecast(
        props.overrides,
        adjustmentRows.value,
        Math.round(percent * 100),
      ),
      `${adjustmentLabel.value.split(' · ')[0]} forecast ${percent < 0 ? 'decreased' : 'increased'} ${Math.abs(percent)}% for the remaining months.`,
    );
    adjustmentMenu.value = false;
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
      <div class="fr-field">
        Scenario
        <FinancialSelect
          :model-value="scenario"
          label="Forecast scenario"
          borderless
          :source="availableScenarios.map((value) => ({ value, label: value }))"
          @update:model-value="emit('scenario', $event)"
        />
      </div>
      <div class="fr-field">
        Compare to
        <FinancialSelect
          v-model="compare"
          label="Compare forecast to"
          borderless
          :source="
            comparisonScenarios.map(({ id, label }) => ({ value: id, label }))
          "
        />
      </div>
      <FinancialPopover v-model:open="adjustmentMenu" label="Adjust" borderless>
        <div class="fr-menu-content fr-adjustment-popover">
          <strong>{{ adjustmentLabel }}</strong>
          <p>Changes every open month, Jul to Dec</p>
          <div class="fr-adjustment-presets">
            <UiButton
              v-for="preset in [-10, -5, 5, 15]"
              :key="preset"
              size="compact"
              :aria-label="`${preset > 0 ? '+' : '−'}${Math.abs(preset)}%`"
              :disabled="!adjustmentRows.length"
              @click="applyAdjustment(preset)"
              >{{
                preset < 0 ? `(${Math.abs(preset)}%)` : `${preset}%`
              }}</UiButton
            >
          </div>
          <form
            class="fr-adjustment-presets"
            @submit.prevent="applyAdjustment(adjustmentPercent)"
          >
            <label class="fr-adjustment-input">
              <UiNumberInput
                :value="adjustmentPercent"
                :on-value-change="(value) => (adjustmentPercent = value)"
                min="-100"
                max="1000"
                step="0.01"
                required
                aria-label="Percent change"
              />
              <span aria-hidden="true">%</span>
            </label>
            <UiButton
              type="submit"
              size="compact"
              variant="primary"
              :disabled="!adjustmentRows.length"
              >Apply</UiButton
            >
          </form>
        </div>
      </FinancialPopover>
      <UiIconButton
        size="compact"
        variant="ghost"
        label="Undo"
        title="Undo"
        :disabled="!undoAvailable"
        @click="restore('undo')"
        ><UiSvgIcon :svg="undoIcon" :size="13"
      /></UiIconButton>
      <UiIconButton
        size="compact"
        variant="ghost"
        label="Redo"
        title="Redo"
        :disabled="!redoAvailable"
        @click="restore('redo')"
        ><UiSvgIcon :svg="redoIcon" :size="13"
      /></UiIconButton>
      <FinancialPopover
        v-model:open="scenarioMenu"
        label="Manage scenario"
        borderless
      >
        <div class="fr-menu-content">
          <form class="fr-plan-create" @submit.prevent="addScenario">
            <label class="fr-popover-field"
              >New scenario name
              <UiTextInput
                :value="customName"
                :on-value-change="(value) => (customName = value)"
                :maxlength="45"
                required
                aria-label="New scenario name"
            /></label>
            <UiButton type="submit" size="compact">Save a copy</UiButton>
          </form>
          <UiButton size="compact" :disabled="!canReset" @click="resetScenario"
            >Reset scenario</UiButton
          >
        </div>
      </FinancialPopover>
      <FinancialPopover label="Editing help">
        <template #control="{ open, toggle }">
          <UiIconButton
            size="compact"
            variant="ghost"
            label="Editing help"
            title="Editing help"
            :icon="helpIcon"
            aria-haspopup="dialog"
            :aria-expanded="open"
            @click="toggle"
          />
        </template>
        <div class="fr-menu-content fr-plan-help">
          <p>
            Enter full amounts in the currency shown, paste rectangular ranges,
            or drag the fill handle. The consolidated view allocates edits by
            each entity’s share of the forecast. Closed months and full-year
            totals are protected.
          </p>
          <p>
            Formula inputs use the RevoGrid evaluator and save the result in
            cents. Try <code>=ROUND(BASELINE*1.15,2)</code>.
            <code>BASELINE</code> refers to the same account and forecast month
            in the original Base Case. <code>ACTUAL</code> refers to the
            account’s June close.
          </p>
          <p>
            Subscription growth applies to subscription accounts. Cost inflation
            applies to operating costs. Explicit account edits take precedence
            in the edited month.
          </p>
        </div>
      </FinancialPopover>
      <div class="fr-field">
        View
        <FinancialSelect
          v-model="layout"
          label="Planning layout"
          borderless
          :source="layouts"
          @update:model-value="targetedRow = undefined"
        />
      </div>
      <UiSearchInput
        v-if="layout === 'consolidated'"
        v-model="query"
        type="search"
        aria-label="Find planning account"
        placeholder="Find an account"
      />
    </div>
    <div class="fr-plan-context">
      <div v-if="selectedForecast" class="fr-plan-selection">
        <strong>{{ selectedForecast.name }}</strong>
        <span>{{ selectedForecast.label }}</span>
        <strong>{{ selectedForecast.amount }}</strong>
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
            <strong>{{ money(total.amount) }}m</strong
            ><small>vs {{ money(comparisonTotals[index].amount) }}m</small>
          </dd>
        </div>
      </dl>
    </div>
    <RevoGrid
      v-if="source.length"
      class="fr-plan-grid"
      :aria-label="
        layout === 'entity'
          ? 'Editable local-currency forecast by account'
          : 'Consolidated forecast statement'
      "
      :source="source"
      :columns="columns"
      :plugins="plugins"
      :theme="dark ? 'darkCompact' : 'compact'"
      :row-size="26"
      :frame-size="3"
      :use-clipboard="{ rangeFill: true }"
      range
      resize
      hide-attribution
      @afterfocus="focusAccount"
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
        (layout === 'entity'
          ? 'Local currency · Closed actuals locked · Edits saved on this browser'
          : `${reporting} thousands · Enter full amounts when editing · Edits allocated across selected entities`)
      }}
    </footer>
  </section>
</template>

<style scoped>
.fr-adjustment-popover {
  width: min(280px, 85vw);
}
.fr-adjustment-popover p {
  margin: 0;
  color: var(--fr-muted);
}
.fr-adjustment-presets {
  display: flex;
  gap: 6px;
  align-items: end;
}
.fr-adjustment-presets input {
  width: 108px;
}
.fr-adjustment-input {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-inline-end: auto;
  color: var(--fr-muted);
}
.fr-planning {
  display: grid;
  grid-template-rows: auto auto minmax(0, 1fr) auto;
  height: 100%;
}
.fr-plan-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
  padding: 5px 8px;
}
.fr-plan-toolbar .fr-menu {
  margin-bottom: 1px;
}
.fr-plan-totals {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 14px;
  margin: 0;
  margin-inline-start: auto;
}
.fr-plan-context {
  display: flex;
  gap: 4px 12px;
  flex-wrap: wrap;
  align-items: center;
  min-height: 34px;
  padding: 4px 9px;
  border-block: 1px solid var(--vp-c-divider);
}
.fr-plan-selection {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
}
.fr-plan-selection span {
  color: var(--fr-muted);
}
.fr-plan-totals div {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px;
  min-width: 0;
  font-size: 12px;
}
.fr-plan-totals dt small {
  display: none;
}
.fr-plan-context strong,
.fr-adjustment-popover strong {
  font-weight: 500;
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
  font-size: 12px;
  --revo-grid-cell-padding: 0 5px;
  --revo-grid-header-padding: 0 6px;
  --revo-grid-header-height: 23px;
  --revo-grid-header-bg: var(--fr-sheet);
  --revo-grid-header-color: var(--fr-muted);
}
.fr-plan-grid :deep(.fr-plan-editable) {
  background-color: color-mix(in srgb, var(--fr-accent) 4%, var(--fr-surface));
}
.fr-plan-grid :deep(.fr-plan-account) {
  display: flex;
  align-items: center;
  height: 100%;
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
