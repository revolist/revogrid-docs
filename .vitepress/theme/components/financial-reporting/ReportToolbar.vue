<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import {
  Badge as UiBadge,
  Button as UiButton,
  Checkbox as UiCheckbox,
  IconButton as UiIconButton,
  Input as UiInput,
  NumberStepper as UiNumberStepper,
  SearchActionBar as UiSearchActionBar,
  SegmentedControl as UiSegmentedControl,
  SvgIcon as UiSvgIcon,
  Switch as UiSwitch,
} from '@revolist/ui/vue';
import { filterIcon } from '@revolist/ui/icons/filter';
import expandIcon from '@fortawesome/fontawesome-free/svgs/solid/angles-down.svg?raw';
import collapseIcon from '@fortawesome/fontawesome-free/svgs/solid/angles-up.svg?raw';
import { ICON_TOOLBAR_ICONS } from '@revolist/ui/icon-toolbar';
import {
  layersIcon,
  slidersIcon,
  tableCellsIcon,
} from '@revolist/revogrid-pro';
import Icon from '../../home-v2/FontAwesomeSvgIcon.vue';
import {
  ENTITIES,
  DEPARTMENTS,
  type Comparison,
  type Currency,
} from './finance';
import {
  MEASURES,
  VARIANCE_MODES,
  reportComparison,
  type Measure,
  type Preferences,
  type StatementId,
  type ViewOption,
} from './report-state';
import { COMPARISON_LABELS, measureLabel } from './statement-grid';
import FinancialSelect from './FinancialSelect.vue';
import FinancialPopover from './FinancialPopover.vue';

const prefs = defineModel<Preferences>({ required: true });
const props = defineProps<{
  views: ViewOption[];
  activeView: string | null;
  currency: Currency;
  view?: StatementId;
  fixedPlanning: boolean;
  compact: boolean;
  hiddenMeasures: Measure[];
  allAccountsExpanded: boolean;
  hidePeriod?: boolean;
  closeCalendar?: boolean;
  status: string;
  saveView: (name: string) => boolean;
  scenario: string;
  scenarioNames: string[];
}>();
const expansionLabel = computed(() =>
  props.allAccountsExpanded ? 'Collapse all accounts' : 'Expand all accounts',
);
const settingsInPopover = computed(() => props.compact || Boolean(props.view));
const comparison = computed<Comparison>({
  get: () => reportComparison(prefs.value, props.view),
  set: (value) => {
    if (props.view === 'profit-loss') prefs.value.comparison = value;
    else if (value === 'previous-period' || value === 'previous-year') {
      if (props.view === 'balance-sheet') prefs.value.balanceComparison = value;
      if (props.view === 'cash-flow') prefs.value.cashComparison = value;
    }
  },
});
const comparisonChoices = computed(() => {
  const choices: Comparison[] =
    props.view === 'profit-loss'
      ? (Object.keys(COMPARISON_LABELS) as Comparison[])
      : ['previous-period', 'previous-year'];
  return choices.map((value) => ({
    value,
    label:
      value === 'previous-period' && props.view === 'balance-sheet'
        ? 'Opening balance'
        : COMPARISON_LABELS[value],
  }));
});
const periodChoices = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'annual', label: 'Annual' },
  { value: 'ytd', label: 'Year to date' },
  { value: 'rolling', label: 'Rolling 12 months' },
] as const;
const scaleChoices = [
  { value: 'units', label: 'Units' },
  { value: 'thousands', label: 'Thousands' },
  { value: 'millions', label: 'Millions' },
] satisfies { value: Preferences['scale']; label: string }[];
const displayUnit = computed(() =>
  prefs.value.scale === 'units'
    ? props.currency
    : `${props.currency} ${prefs.value.scale}`,
);
function setScale(value: unknown) {
  const choice = scaleChoices.find((option) => option.value === value);
  if (choice) prefs.value.scale = choice.value;
}
const varianceModes = [...VARIANCE_MODES];
function setVarianceMode(value: unknown) {
  const selected = varianceModes.find((mode) => mode.value === value);
  if (selected) prefs.value.varianceMode = selected.value;
}
function columnLabel(measure: Measure) {
  const balance = props.view === 'balance-sheet';
  if (measure === 'actual') return balance ? 'Closing' : 'Actual / forecast';
  if (measure === 'variancePercent') return balance ? 'Change %' : 'Variance %';
  return measureLabel(
    measure,
    { ...prefs.value, comparison: comparison.value },
    false,
    props.view,
  );
}
function choices<T extends string | number>(values: readonly T[]) {
  return values.map((value) => ({ value, label: String(value) }));
}
function setChecked<T>(selection: T[], value: T, checked: boolean) {
  return checked
    ? [...selection, value]
    : selection.filter((item) => item !== value);
}
const emit = defineEmits<{
  apply: [string];
  reset: [];
  expand: [boolean];
  'column-visibility': [Measure, boolean];
  scenario: [string];
}>();
const active = computed(
  () =>
    prefs.value.entities.length +
    Number(!!prefs.value.region) +
    (props.closeCalendar
      ? 0
      : prefs.value.departments.length + Number(!!prefs.value.query)),
);
const regions = [...new Set(ENTITIES.map((entity) => entity.region))];
const entityList = computed(() =>
  ENTITIES.filter(
    (entity) => !prefs.value.region || entity.region === prefs.value.region,
  ),
);
const canUseLocal = computed(
  () =>
    entityList.value.filter(
      (entity) =>
        !prefs.value.entities.length ||
        prefs.value.entities.includes(entity.id),
    ).length === 1,
);
const currencyChoices = computed<
  {
    value: Preferences['currency'];
    label: string;
    disabled?: boolean;
    title?: string;
  }[]
>(() => [
  ...choices(['USD', 'EUR', 'GBP'] as const),
  {
    value: 'local',
    label: 'Local',
    disabled: !canUseLocal.value,
    title: !canUseLocal.value
      ? 'Select a single legal entity to report in local currency'
      : undefined,
  },
]);
function setCurrency(value: unknown) {
  const choice = currencyChoices.value.find((option) => option.value === value);
  if (choice && !choice.disabled) prefs.value.currency = choice.value;
}
const newView = ref('');
const viewPopover = ref<InstanceType<typeof FinancialPopover>>();
const viewsOpen = ref(false);
const namingView = ref(false);
const saveForm = ref<HTMLFormElement>();
watch(viewsOpen, (open) => {
  if (!open) {
    namingView.value = false;
    newView.value = '';
  }
});
async function beginSave() {
  namingView.value = true;
  await nextTick();
  const input = saveForm.value?.elements.namedItem('viewName');
  if (input instanceof HTMLInputElement) input.focus();
}
function save() {
  const name = newView.value.trim();
  if (name && props.saveView(name)) viewPopover.value?.closeWithFocus();
}
function applyView(name: string) {
  emit('apply', name);
  viewPopover.value?.closeWithFocus();
}
function resetView() {
  emit('reset');
  viewPopover.value?.closeWithFocus();
}
function clearFilters() {
  prefs.value.entities = [];
  prefs.value.region = '';
  if (!props.closeCalendar) {
    prefs.value.departments = [];
    prefs.value.query = '';
  }
}
</script>

<template>
  <div
    class="fr-toolbar"
    :class="{ 'fr-toolbar--close': props.closeCalendar }"
    aria-label="Report settings"
  >
    <strong v-if="props.closeCalendar" class="fr-field">Close calendar</strong>
    <FinancialPopover
      v-if="!props.closeCalendar"
      ref="viewPopover"
      v-model:open="viewsOpen"
      label="Saved views"
      borderless
      :description="props.activeView ?? undefined"
      class="fr-views-menu"
    >
      <template #trigger>
        <UiSvgIcon :svg="layersIcon" :size="12" />
        <span class="fr-view-name">{{
          props.activeView ?? 'Saved views'
        }}</span>
      </template>
      <div class="fr-menu-content fr-views-content">
        <UiButton
          v-for="option in props.views"
          :key="option.name"
          size="compact"
          variant="ghost"
          class="fr-view-option"
          :aria-label="option.name"
          :aria-description="option.description"
          :aria-pressed="props.activeView === option.name"
          @click="applyView(option.name)"
        >
          <span class="fr-view-check">
            <Icon v-if="props.activeView === option.name" name="check" />
          </span>
          <span>{{ option.name }}</span>
          <small>{{ option.description }}</small>
        </UiButton>
        <div class="fr-view-actions">
          <UiButton
            v-if="!namingView"
            size="compact"
            variant="ghost"
            @click="beginSave"
          >
            <UiSvgIcon :svg="ICON_TOOLBAR_ICONS.plus" :size="12" />
            Save current view
          </UiButton>
          <form v-else ref="saveForm" class="fr-actions" @submit.prevent="save">
            <UiInput
              :value="newView"
              @input="
                newView = ($event.currentTarget as HTMLInputElement).value
              "
              name="viewName"
              aria-label="Name this view"
              :maxlength="48"
              placeholder="Name this view"
              required
            />
            <UiButton type="submit" size="compact">Save</UiButton>
          </form>
          <UiButton size="compact" variant="ghost" @click="resetView"
            >Reset report</UiButton
          >
        </div>
        <span v-if="props.status && namingView" role="status">{{
          props.status
        }}</span>
      </div>
    </FinancialPopover>
    <label
      v-if="!fixedPlanning && !props.hidePeriod && !props.closeCalendar"
      class="fr-field"
      >Period
      <FinancialSelect
        v-model="prefs.mode"
        label="Reporting period"
        borderless
        :source="periodChoices"
      />
    </label>
    <label v-if="view" class="fr-field"
      >Compare
      <FinancialSelect
        v-model="comparison"
        label="Compare against"
        borderless
        :source="comparisonChoices"
      />
    </label>
    <component
      :is="settingsInPopover ? FinancialPopover : 'div'"
      v-bind="settingsInPopover ? { label: 'Settings', borderless: true } : {}"
      class="fr-extra-settings"
    >
      <div :class="settingsInPopover ? 'fr-menu-content' : 'fr-extra-fields'">
        <label v-if="!fixedPlanning" class="fr-field"
          >Year
          <FinancialSelect
            v-model="prefs.year"
            label="Fiscal year"
            :borderless="!settingsInPopover"
            :source="choices([2026, 2025, 2024])"
          />
        </label>
        <label v-if="view" class="fr-field"
          >Scenario
          <FinancialSelect
            :model-value="scenario"
            label="Reporting scenario"
            :source="choices(scenarioNames)"
            @update:model-value="emit('scenario', $event)"
          />
        </label>
        <label v-if="!view && !props.closeCalendar" class="fr-field"
          >Currency
          <FinancialSelect
            v-model="prefs.currency"
            label="Reporting currency"
            :borderless="!settingsInPopover"
            :source="currencyChoices"
          />
        </label>
      </div>
    </component>
    <FinancialPopover
      v-if="view"
      label="Display"
      borderless
      :description="displayUnit"
      class="fr-display-menu"
    >
      <template #trigger>
        <UiSvgIcon
          :svg="slidersIcon"
          :size="10"
          className="rv-svg-icon fr-format-icon"
        />
        {{ displayUnit }}
      </template>
      <div class="fr-menu-content fr-display-controls">
        <div v-if="!props.closeCalendar" class="fr-display-row">
          <span>Currency</span>
          <UiSegmentedControl
            :value="prefs.currency"
            :options="currencyChoices"
            ariaLabel="Reporting currency"
            role="radiogroup"
            @change="setCurrency"
          />
        </div>
        <div class="fr-display-row">
          <span>Show in</span>
          <UiSegmentedControl
            :value="prefs.scale"
            :options="scaleChoices"
            ariaLabel="Display scale"
            role="radiogroup"
            @change="setScale"
          />
        </div>
        <div class="fr-display-row">
          <span>Decimals</span>
          <UiNumberStepper
            v-model="prefs.decimals"
            label="Decimal places"
            decreaseLabel="Fewer decimals"
            increaseLabel="More decimals"
            :min="0"
            :max="3"
          />
        </div>
        <UiSwitch
          v-model="prefs.zeroAsDash"
          label="Zero as a dash"
          labelPosition="before"
        />
        <div class="fr-display-row fr-variance-mode-row">
          <span>Variances</span>
          <UiSegmentedControl
            :value="prefs.varianceMode"
            :options="varianceModes"
            ariaLabel="Variance display"
            role="radiogroup"
            @change="setVarianceMode"
          />
        </div>
        <div class="fr-display-row">
          <span>Highlight from (% or pp)</span>
          <UiNumberStepper
            v-model="prefs.threshold"
            label="Variance threshold"
            decreaseLabel="Lower threshold"
            increaseLabel="Raise threshold"
            :min="0"
            :max="100"
            :disabled="
              prefs.varianceMode === 'off' || prefs.varianceMode === 'bars'
            "
          />
        </div>
      </div>
    </FinancialPopover>
    <FinancialPopover
      label="Filters"
      borderless
      :class="{ 'fr-toolbar-tools': view }"
    >
      <template v-if="view" #control="{ open, toggle }">
        <UiSearchActionBar
          v-model="prefs.query"
          className="fr-account-search"
          type="search"
          aria-label="Find account"
          placeholder="Find an account"
        >
          <template #actions>
            <UiIconButton
              class="fr-search-action fr-expand-action"
              size="compact"
              :label="expansionLabel"
              :title="expansionLabel"
              :icon="allAccountsExpanded ? collapseIcon : expandIcon"
              :disabled="Boolean(prefs.query.trim())"
              @click="emit('expand', !allAccountsExpanded)"
            />
            <UiIconButton
              class="fr-search-action"
              size="compact"
              label="Filters"
              title="Filters"
              :icon="filterIcon"
              aria-haspopup="dialog"
              :aria-expanded="open"
              :aria-description="
                active ? `${active} active filters` : undefined
              "
              @click="toggle"
            />
            <FinancialPopover label="Columns" class="fr-columns-menu">
              <template #control="{ open, toggle }">
                <UiIconButton
                  class="fr-search-action"
                  size="compact"
                  label="Columns"
                  title="Grid settings"
                  :icon="tableCellsIcon"
                  aria-haspopup="dialog"
                  :aria-expanded="open"
                  @click="toggle"
                />
              </template>
              <div class="fr-menu-content fr-display-controls">
                <UiSwitch
                  v-for="measure in MEASURES"
                  :key="measure"
                  :checked="!hiddenMeasures.includes(measure)"
                  :label="columnLabel(measure)"
                  labelPosition="before"
                  :disabled="
                    hiddenMeasures.length >= MEASURES.length - 1 &&
                    !hiddenMeasures.includes(measure)
                  "
                  @change="emit('column-visibility', measure, $event)"
                />
                <UiSwitch
                  v-if="!compact"
                  v-model="prefs.pinLastPeriod"
                  className="fr-pin-period"
                  label="Pin the last period"
                  labelPosition="before"
                />
              </div>
            </FinancialPopover>
            <slot name="export" />
          </template>
        </UiSearchActionBar>
      </template>
      <template #trigger>
        Filters
        <UiBadge v-if="active" variant="accent" shape="rounded">
          {{ active }}
        </UiBadge>
      </template>
      <div class="fr-menu-content">
        <label class="fr-popover-field"
          >Region
          <FinancialSelect
            v-model="prefs.region"
            label="Region"
            :source="[{ value: '', label: 'All regions' }, ...choices(regions)]"
            @update:model-value="prefs.entities = []"
          />
        </label>
        <fieldset>
          <legend>Legal entities</legend>
          <label v-for="entity in entityList" :key="entity.id" class="fr-check">
            <UiCheckbox
              :checked="prefs.entities.includes(entity.id)"
              @change="
                prefs.entities = setChecked(prefs.entities, entity.id, $event)
              "
            />
            {{ entity.name }}
          </label>
        </fieldset>
        <fieldset v-if="!props.closeCalendar">
          <legend>Departments</legend>
          <label v-for="dept in DEPARTMENTS" :key="dept" class="fr-check"
            ><UiCheckbox
              :checked="prefs.departments.includes(dept)"
              @change="
                prefs.departments = setChecked(prefs.departments, dept, $event)
              "
            />
            {{ dept }}</label
          >
        </fieldset>
        <UiButton size="compact" @click="clearFilters">Clear filters</UiButton>
      </div>
    </FinancialPopover>
    <slot name="summary" />
    <div v-if="active" class="fr-active-filters" aria-label="Active filters">
      <UiBadge v-if="prefs.region" variant="accent" shape="rounded">
        {{ prefs.region }}
      </UiBadge>
      <UiBadge
        v-for="entity in prefs.entities"
        :key="entity"
        variant="accent"
        shape="rounded"
        >{{
          ENTITIES.find((entry) => entry.id === entity)?.name ?? entity
        }}</UiBadge
      >
      <UiBadge
        v-for="department in props.closeCalendar ? [] : prefs.departments"
        :key="department"
        variant="accent"
        shape="rounded"
        >{{ department }}</UiBadge
      >
      <UiBadge
        v-if="!props.closeCalendar && prefs.query"
        variant="accent"
        shape="rounded"
      >
        {{ prefs.query }}
      </UiBadge>
      <UiButton
        size="compact"
        type="button"
        variant="link"
        @click="clearFilters"
      >
        Clear filters
      </UiButton>
    </div>
  </div>
</template>

<style scoped>
.fr-toolbar {
  padding-block: 6px;
}

.fr-toolbar:has(.fr-toolbar-tools),
.fr-toolbar--close {
  flex-wrap: wrap;
  overflow: visible;
}

.fr-toolbar :deep(.fr-format-icon) {
  color: var(--fr-muted);
}

.fr-toolbar--close .fr-extra-settings {
  order: 0;
}

.fr-toolbar-tools {
  margin-inline-start: auto;
}

.fr-toolbar :deep(.fr-account-search) {
  --rv-search-action-height: 26px;
  --rv-search-action-bg: var(--fr-surface);
  --rv-search-action-border: var(--fr-line);
  width: 294px;
}

.fr-toolbar :deep(.fr-account-search .fr-search-action) {
  height: 100%;
  min-width: 26px;
  border: 0;
  border-radius: 0;
  background: transparent;
}

.fr-toolbar :deep(.fr-account-search .fr-search-action:not(:disabled):hover) {
  background: var(--rv-ui-surface-hover);
}

.fr-toolbar :deep(.fr-account-search .fr-expand-action svg) {
  width: 12px;
  height: 12px;
}

.fr-toolbar :deep(.fr-account-search .fr-export-menu .fr-search-action) {
  border-radius: 0 8px 8px 0;
}

@media (max-width: 640px) {
  .fr-toolbar-tools {
    order: 6;
  }

  .fr-active-filters {
    order: 7;
  }
}

.fr-view-name {
  max-width: min(185px, 42vw);
  overflow: hidden;
  text-overflow: ellipsis;
}

.fr-views-menu :deep(.fr-menu-surface) {
  width: 404px;
  max-width: calc(100vw - 24px);
}

.fr-views-content {
  gap: 2px;
}

.fr-views-content :deep(.fr-view-option) {
  display: grid;
  grid-template-columns: 14px minmax(0, 1fr) auto;
  justify-items: start;
  width: 100%;
  text-align: start;
  white-space: normal;
}

.fr-view-option small {
  justify-self: end;
  text-align: end;
  color: var(--fr-muted);
  font-size: 11px;
}

.fr-view-check {
  display: inline-flex;
  width: 12px;
  color: var(--fr-accent);
}

.fr-view-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 4px;
  margin-top: 5px;
  padding-top: 5px;
  border-top: 1px solid var(--fr-line);
}
</style>
