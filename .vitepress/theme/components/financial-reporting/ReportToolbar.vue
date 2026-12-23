<script setup lang="ts">
import { computed, ref } from 'vue';
import { Button as UiButton } from '@revolist/ui/vue';
import { ENTITIES, DEPARTMENTS } from './finance';
import { MEASURES, type Preferences } from './report-state';
import { COMPARISON_LABELS } from './statement-grid';

const prefs = defineModel<Preferences>({ required: true });
const props = defineProps<{
  viewNames: string[];
  statement: boolean;
  fixedPlanning: boolean;
  status: string;
  scenario: string;
  scenarioNames: string[];
}>();
const emit = defineEmits<{
  apply: [string];
  save: [string];
  reset: [];
  expand: [boolean];
  scenario: [string];
}>();
const active = computed(
  () =>
    prefs.value.entities.length +
    prefs.value.departments.length +
    Number(!!prefs.value.region) +
    Number(!!prefs.value.query),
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
const newView = ref('');
function save() {
  if (!newView.value.trim()) return;
  emit('save', newView.value);
  newView.value = '';
}
function clearFilters() {
  prefs.value.entities = [];
  prefs.value.departments = [];
  prefs.value.region = '';
  prefs.value.query = '';
}
</script>

<template>
  <div class="fr-toolbar" aria-label="Report settings">
    <label v-if="!fixedPlanning" class="fr-field"
      >Period
      <select v-model="prefs.mode" aria-label="Reporting period">
        <option value="monthly">Monthly</option>
        <option value="quarterly">Quarterly</option>
        <option value="annual">Annual</option>
        <option value="ytd">Year to date</option>
        <option value="rolling">Rolling 12 months</option>
      </select>
    </label>
    <label v-if="!fixedPlanning" class="fr-field"
      >Year
      <select v-model.number="prefs.year" aria-label="Fiscal year">
        <option v-for="year in [2026, 2025, 2024]" :key="year" :value="year">
          {{ year }}
        </option>
      </select>
    </label>
    <label v-if="statement" class="fr-field"
      >Compare
      <select v-model="prefs.comparison" aria-label="Compare against">
        <option
          v-for="(label, value) in COMPARISON_LABELS"
          :key="value"
          :value="value"
        >
          {{ label }}
        </option>
      </select>
    </label>
    <label v-if="statement" class="fr-field"
      >Scenario
      <select
        :value="props.scenario"
        aria-label="Reporting scenario"
        @change="emit('scenario', ($event.target as HTMLSelectElement).value)"
      >
        <option v-for="name in props.scenarioNames" :key="name">
          {{ name }}
        </option>
      </select>
    </label>
    <label class="fr-field"
      >Currency
      <select v-model="prefs.currency" aria-label="Reporting currency">
        <option>USD</option>
        <option>EUR</option>
        <option>GBP</option>
        <option value="local" :disabled="!canUseLocal">Local</option>
      </select>
    </label>
    <label v-if="statement" class="fr-field"
      >Scale
      <select v-model="prefs.scale" aria-label="Display scale">
        <option value="units">Units</option>
        <option value="thousands">Thousands</option>
        <option value="millions">Millions</option>
      </select>
    </label>
    <details class="fr-menu">
      <summary>
        Filters<span v-if="active" class="fr-filter-count">{{ active }}</span>
      </summary>
      <div class="fr-popover">
        <label class="fr-popover-field"
          >Region
          <select v-model="prefs.region" @change="prefs.entities = []">
            <option value="">All regions</option>
            <option v-for="region in regions" :key="region">
              {{ region }}
            </option>
          </select>
        </label>
        <fieldset>
          <legend>Legal entities</legend>
          <label v-for="entity in entityList" :key="entity.id" class="fr-check">
            <input
              v-model="prefs.entities"
              type="checkbox"
              :value="entity.id"
            />
            {{ entity.name }}
          </label>
        </fieldset>
        <fieldset>
          <legend>Departments</legend>
          <label v-for="dept in DEPARTMENTS" :key="dept" class="fr-check"
            ><input v-model="prefs.departments" type="checkbox" :value="dept" />
            {{ dept }}</label
          >
        </fieldset>
        <label v-if="statement" class="fr-popover-field"
          >Find account
          <input v-model="prefs.query" placeholder="Search account names"
        /></label>
        <UiButton size="compact" @click="clearFilters">Clear filters</UiButton>
      </div>
    </details>
    <details v-if="statement" class="fr-menu">
      <summary>Display</summary>
      <div class="fr-popover">
        <label class="fr-check"
          ><input v-model="prefs.heat" type="checkbox" /> Highlight
          variances</label
        >
        <label class="fr-check"
          ><input v-model="prefs.zeroAsDash" type="checkbox" /> Zero as
          dash</label
        >
        <label class="fr-popover-field"
          >Decimal places
          <select v-model.number="prefs.decimals">
            <option v-for="places in [0, 1, 2, 3]" :key="places">
              {{ places }}
            </option>
          </select>
        </label>
        <label class="fr-popover-field"
          >Variance threshold (% or pp)
          <input
            v-model.number="prefs.threshold"
            type="number"
            min="0"
            max="100"
          />
        </label>
        <label
          v-if="prefs.mode === 'quarterly' || prefs.mode === 'ytd'"
          class="fr-check"
        >
          <input v-model="prefs.pinSummary" type="checkbox" /> Pin YTD actual
        </label>
        <fieldset>
          <legend>Hide columns</legend>
          <label v-for="measure in MEASURES" :key="measure" class="fr-check">
            <input
              v-model="prefs.hidden"
              type="checkbox"
              :value="measure"
              :disabled="
                prefs.hidden.length >= 3 && !prefs.hidden.includes(measure)
              "
            />{{
              {
                actual: 'Actual / forecast',
                comparison: 'Comparison',
                variance: 'Variance',
                variancePercent: 'Variance % / pp',
              }[measure]
            }}
          </label>
        </fieldset>
        <div class="fr-actions">
          <UiButton size="compact" @click="emit('expand', true)"
            >Expand all</UiButton
          >
          <UiButton size="compact" @click="emit('expand', false)"
            >Collapse all</UiButton
          >
        </div>
      </div>
    </details>
    <details class="fr-menu fr-view-menu">
      <summary>Saved views</summary>
      <div class="fr-popover">
        <UiButton
          v-for="name in props.viewNames"
          :key="name"
          size="compact"
          @click="emit('apply', name)"
          >{{ name }}</UiButton
        >
        <form class="fr-actions" @submit.prevent="save">
          <input
            v-model="newView"
            aria-label="Name this view"
            maxlength="48"
            placeholder="Name this view"
            required
          />
          <UiButton type="submit" size="compact">Save</UiButton>
        </form>
        <UiButton size="compact" @click="emit('reset')">Reset report</UiButton>
        <span v-if="props.status" role="status">{{ props.status }}</span>
      </div>
    </details>
    <div v-if="active" class="fr-active-filters" aria-label="Active filters">
      <span v-if="prefs.region">{{ prefs.region }}</span><span
        v-for="entity in prefs.entities"
        :key="entity"
        >{{
          ENTITIES.find((entry) => entry.id === entity)?.name ?? entity
        }}</span
      >
      <span v-for="department in prefs.departments" :key="department">{{
        department
      }}</span><span v-if="prefs.query">{{ prefs.query }}</span>
      <button type="button" class="fr-text-button" @click="clearFilters">
        Clear filters
      </button>
    </div>
  </div>
</template>
