<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import RevoGrid from '@revolist/vue3-datagrid';
import { Button as UiButton } from '@revolist/ui/vue';
import type { ColumnData } from '@revolist/revogrid';
import {
  formatValue,
  type Currency,
  type createFinancialModel,
  type ReportOptions,
  type ReportPeriod,
  type ReportRow,
} from './finance';
import type { Measure, Preferences, StatementId } from './report-state';
import { financialFormat, measureLabel } from './statement-grid';

const props = defineProps<{
  model: ReturnType<typeof createFinancialModel>;
  row: ReportRow;
  period: ReportPeriod;
  measure: Measure;
  options: ReportOptions;
  prefs: Preferences;
  currency: Currency;
  dark: boolean;
  view: StatementId;
}>();
const emit = defineEmits<{ close: [] }>();
const query = ref('');
const department = ref('');
const journal = ref('');
const basis = ref<'actual' | 'comparison'>('actual');

watch(basis, () => {
  journal.value = '';
});
const panel = ref<HTMLElement>();
const isDelta = computed(
  () => props.measure === 'variance' || props.measure === 'variancePercent',
);
watch(
  () => [props.row.id, props.period.id, props.measure],
  () => {
    basis.value = props.measure === 'comparison' ? 'comparison' : 'actual';
    journal.value = '';
    query.value = '';
    department.value = '';
  },
  { immediate: true },
);
watch(panel, async () => {
  await nextTick();
  panel.value?.focus();
});
const details = computed(() =>
  props.model.drill(
    props.row.id,
    props.period,
    props.options,
    basis.value,
    props.view,
  ),
);
const journalRows = computed(() =>
  journal.value
    ? props.model
        .ledger({ currency: props.currency })
        .filter((entry) => entry.journalId === journal.value)
    : [],
);
const departments = computed(() =>
  [...new Set(details.value.rows.map((row) => row.department))].sort(),
);
const matches = computed(() => {
  if (journal.value) return journalRows.value;
  const needle = query.value.trim().toLocaleLowerCase();
  return details.value.rows.filter(
    (row) =>
      (!department.value || row.department === department.value) &&
      (!needle ||
        [row.counterparty, row.description, row.reference, row.journalId].some(
          (value) => String(value).toLocaleLowerCase().includes(needle),
        )),
  );
});
const signedAmount = (
  value: number | null,
  kind: 'money' | 'percent' = 'money',
) =>
  formatValue(value, {
    currency: props.currency,
    scale: 'units',
    decimals: 2,
    kind,
  });
const filteredTotal = computed(() =>
  matches.value.reduce((sum, row) => sum + row.reportingAmount, 0),
);
const journalColumns: ColumnData = [
  { prop: 'date', name: 'Date', size: 103, sortable: true },
  {
    prop: 'journalId',
    name: 'Journal entry',
    size: 144,
    sortable: true,
    cellTemplate: (h, { model }) =>
      h(
        'button',
        {
          type: 'button',
          class: 'fr-text-button fr-journal-link',
          onclick: () => {
            journal.value = model.journalId;
          },
        },
        model.journalId,
      ),
  },
  { prop: 'entity', name: 'Entity', size: 112, sortable: true },
  { prop: 'department', name: 'Department', size: 145, sortable: true },
  { prop: 'account', name: 'Account', size: 170 },
  {
    prop: 'counterparty',
    name: 'Vendor / customer',
    size: 164,
    sortable: true,
  },
  { prop: 'description', name: 'Description', size: 206 },
  { prop: 'currency', name: 'Currency', size: 92 },
  {
    prop: 'localAmount',
    name: 'Local amount',
    size: 125,
    sortable: true,
    cellTemplate: (h, { model }) =>
      h(
        'span',
        { class: 'fr-number' },
        formatValue(model.localAmount, {
          currency: model.currency,
          scale: 'units',
          decimals: 2,
        }),
      ),
  },
  {
    prop: 'reportingAmount',
    name: 'Reporting amount',
    size: 145,
    sortable: true,
    cellTemplate: (h, { model }) =>
      h('span', { class: 'fr-number' }, signedAmount(model.reportingAmount)),
  },
  { prop: 'costCenter', name: 'Cost center', size: 110 },
  { prop: 'type', name: 'Transaction type', size: 143 },
  { prop: 'reference', name: 'Reference', size: 128 },
];
</script>

<template>
  <aside
    ref="panel"
    class="fr-inspector"
    tabindex="-1"
    aria-label="Financial value details"
    @keydown.esc.stop="emit('close')"
  >
    <header class="fr-inspector-header">
      <div>
        <p>
          {{ period.label }} ·
          {{
            measureLabel(
              measure,
              prefs,
              row.cells[period.id]?.basis === 'forecast',
            )
          }}
        </p>
        <h2>{{ row.label }}</h2>
      </div>
      <UiButton size="compact" aria-label="Close details" @click="emit('close')"
        >Close</UiButton
      >
    </header>
    <div class="fr-inspector-content">
      <p class="fr-inspector-value">
        {{
          financialFormat(
            row,
            period.id,
            measure,
            { ...prefs, scale: 'units' },
            currency,
          )
        }}
      </p>
      <template v-if="details.opening !== undefined">
        <p>Opening balance {{ signedAmount(details.opening) }}</p>
      </template>
      <div v-if="isDelta" class="fr-delta-details">
        <button
          v-for="side in ['actual', 'comparison'] as const"
          :key="side"
          type="button"
          :aria-pressed="basis === side"
          @click="basis = side"
        >
          {{
            measureLabel(
              side,
              prefs,
              row.cells[period.id]?.basis === 'forecast',
            )
          }}
          <strong>{{
            financialFormat(
              row,
              period.id,
              side,
              { ...prefs, scale: 'units' },
              currency,
            )
          }}</strong>
        </button>
      </div>
      <template v-if="details.breakdown.length">
        <h3>Calculation breakdown</h3>
        <dl class="fr-breakdown">
          <template v-for="(line, index) in details.breakdown" :key="index"
            ><dt>{{ line.label }}</dt>
            <dd>{{ signedAmount(line.value) }}</dd></template
          >
        </dl>
      </template>
      <template v-if="details.rows.length">
        <div class="fr-drill-controls">
          <UiButton v-if="journal" size="compact" @click="journal = ''"
            >Back to transactions</UiButton
          >
          <template v-else>
            <label
              >Vendor, reference or journal
              <input v-model="query" placeholder="Search transactions"
            /></label>
            <label
              >Department
              <select v-model="department">
                <option value="">All departments</option>
                <option v-for="item in departments" :key="item">
                  {{ item }}
                </option>
              </select>
            </label>
          </template>
        </div>
        <p v-if="journal" role="status">
          Journal {{ journal }} · {{ matches.length }} posting lines
        </p>
        <p v-else role="status">
          {{ matches.length.toLocaleString() }} of
          {{ details.rows.length.toLocaleString() }} postings ·
          {{ query || department ? 'Filtered movement' : 'Statement movement' }}
          {{ signedAmount(filteredTotal) }}
        </p>
      </template>
      <p v-if="!details.rows.length && !details.breakdown.length">
        No posted transactions for this value and reporting context.
      </p>
    </div>
    <RevoGrid
      v-if="matches.length"
      class="fr-drill-grid"
      :source="matches"
      :columns="journalColumns"
      :theme="dark ? 'darkCompact' : 'compact'"
      :row-size="29"
      hide-attribution
      readonly
      range
      resize
    />
    <p v-else-if="details.rows.length" class="fr-drill-grid-empty">
      No postings match this filter.
    </p>
  </aside>
</template>
