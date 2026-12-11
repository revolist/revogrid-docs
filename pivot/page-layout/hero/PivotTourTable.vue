<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useData } from 'vitepress';
import Icon from '../../../.vitepress/theme/home-v2/FontAwesomeSvgIcon.vue';
import PivotFieldStrip from './PivotFieldStrip.vue';
import { useShowcaseFormatting } from '../../../.vitepress/theme/home-v2/hero/showcase/showcaseData';
import {
  budgetYear,
  matrix,
  overruns,
  quarters,
  records,
  regions,
  total,
  totals,
  workstreams,
} from './budget';
import type { Scene, TourCopy } from './copy';

const props = defineProps<{
  scene: Scene;
  copy: TourCopy['table'];
  cursorView: string;
}>();
const { lang } = useData();
const { money, shortMoney } = useShowcaseFormatting();
const date = computed(
  () =>
    new Intl.DateTimeFormat(lang.value, {
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }),
);
const signedMoney = computed(
  () =>
    new Intl.NumberFormat(lang.value, {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
      signDisplay: 'exceptZero',
    }),
);
const signed = computed(
  () =>
    new Intl.NumberFormat(lang.value, {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1,
      signDisplay: 'exceptZero',
    }),
);
const month = computed(
  () =>
    new Intl.DateTimeFormat(lang.value, {
      month: 'short',
      timeZone: 'UTC',
    }),
);
const quarterRanges = computed(() =>
  quarters.map((_, index) =>
    month.value.formatRange(
      new Date(Date.UTC(budgetYear, index * 3, 1)),
      new Date(Date.UTC(budgetYear, index * 3 + 2, 1)),
    ),
  ),
);
const grandBudget = computed(() =>
  new Intl.NumberFormat(lang.value, {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 2,
  }).format(total.budget),
);
const isVariance = computed(
  () => props.scene === 'variance' || props.scene === 'answers',
);
const collapsed = ref(new Set(['Operations']));

function toggleGroup(id: string) {
  if (collapsed.value.has(id)) {
    collapsed.value.delete(id);
  } else {
    collapsed.value.add(id);
  }
}
const answer = overruns[0];
const viewport = ref<HTMLElement>();

onMounted(() => {
  if (props.scene !== 'answers' || !viewport.value) return;
  const cell = viewport.value.querySelector('.answer-cell');
  if (!cell) return;
  const offset =
    cell.getBoundingClientRect().bottom -
    viewport.value.getBoundingClientRect().bottom;
  if (offset > 0) viewport.value.scrollTop += offset + 16;
});
const columns = [...quarters, 'total'];
const tableRows = matrix.flatMap((stream) => [
  {
    id: stream.id,
    stream: stream.id,
    color: stream.color,
    summary: true,
    rowCount: stream.rowCount,
    quarters: [...stream.quarters, stream.total],
  },
  ...stream.regions.map((region) => ({
    ...region,
    stream: stream.id,
    color: stream.color,
    summary: false,
    rowCount: 0,
    quarters: [...region.quarters, region.total],
  })),
]);
tableRows.push({
  id: 'total',
  stream: 'total',
  color: '',
  summary: true,
  rowCount: 0,
  quarters: [...totals, total],
});

const visibleRows = computed(() =>
  tableRows.filter((row) => row.summary || !collapsed.value.has(row.stream)),
);
const groupTotals = matrix.map((stream) => stream.total);
const regionTotals = matrix.flatMap((stream) =>
  stream.regions.map((region) => region.total),
);

function maxTotal(rows: typeof groupTotals, field: 'budget' | 'variance') {
  return Math.max(...rows.map((row) => Math.abs(row[field])));
}
const barLimits = {
  groups: {
    budget: maxTotal(groupTotals, 'budget'),
    variance: maxTotal(groupTotals, 'variance'),
  },
  regions: {
    budget: maxTotal(regionTotals, 'budget'),
    variance: maxTotal(regionTotals, 'variance'),
  },
};

function totalBar(value: typeof total, summary: boolean) {
  const size = isVariance.value ? Math.abs(value.variance) : value.budget;
  const limits = summary ? barLimits.groups : barLimits.regions;
  const limit = isVariance.value ? limits.variance : limits.budget;
  return { '--bar-size': `${(size / limit) * (isVariance.value ? 50 : 100)}%` };
}

function cellStyle(value: typeof total) {
  const scale = isVariance.value
    ? Math.abs(value.variance) / 22_700
    : value.budget / 84_000;
  return { '--heat': `${Math.round(Math.min(scale, 1) * 31 + 4)}%` };
}
</script>

<template>
  <div class="table-wrap" :data-table-scene="scene">
    <PivotFieldStrip
      v-if="scene !== 'grid'"
      :copy="copy"
      :variance="isVariance"
      :cursor-view="scene === 'answers' ? undefined : cursorView"
    />
    <div ref="viewport" class="table-scroll">
      <table
        v-if="scene === 'grid'"
        class="showcase-table raw-table"
        :aria-label="copy.raw"
      >
        <thead>
          <tr>
            <th scope="col">{{ copy.project }}</th>
            <th scope="col">{{ copy.workstream }}</th>
            <th scope="col">{{ copy.region }}</th>
            <th scope="col">{{ copy.month }}</th>
            <th scope="col" class="number">{{ copy.budget }}</th>
            <th scope="col" class="number">{{ copy.spent }}</th>
            <th scope="col" class="number">{{ copy.varianceColumn }}</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(row, index) in records"
            :key="row.project + row.month"
            :style="index < 16 ? { '--row-entry': index } : undefined"
          >
            <th scope="row">{{ row.project }}</th>
            <td>
              <span class="stream"
                ><i
                  :style="{ background: workstreams[row.workstream].color }"
                />{{ workstreams[row.workstream].id }}</span
              >
            </td>
            <td>{{ regions[row.region].id }}</td>
            <td>{{ date.format(Date.UTC(budgetYear, row.month, 1)) }}</td>
            <td class="number">{{ money(row.budget / 1000) }}</td>
            <td
              class="number"
              :data-showcase-focus="row === records[0] ? cursorView : undefined"
            >
              <span class="spent-value">
                <span
                  class="total-track spend-track"
                  :class="{ over: row.variance > 0 }"
                  :style="{
                    '--bar-size':
                      Math.min(100, (row.spent / row.budget) * 77) + '%',
                  }"
                  aria-hidden="true"
                  ><i
                /></span>
                <span>{{ money(row.spent / 1000) }}</span>
              </span>
            </td>
            <td
              class="number raw-variance"
              :class="{ over: row.variance > 0, under: row.variance < 0 }"
            >
              {{ signedMoney.format(row.variance) }}
            </td>
          </tr>
        </tbody>
      </table>

      <table
        v-else
        class="showcase-table matrix-table"
        :aria-label="isVariance ? copy.variance : copy.pivot"
      >
        <thead>
          <tr>
            <th scope="col">{{ copy.workstream }} › {{ copy.region }}</th>
            <th
              v-for="(column, index) in columns"
              :key="column"
              scope="col"
              class="number"
            >
              <span>{{ column === 'total' ? copy.total : column }}</span>
              <small>{{
                column === 'total' ? budgetYear : quarterRanges[index]
              }}</small>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(row, index) in visibleRows"
            :key="row.stream + row.id"
            :style="{ '--row-entry': index }"
            :class="{
              summary: row.summary,
              'grand-total': row.id === 'total',
              'answer-row':
                scene === 'answers' &&
                row.stream === answer.workstream &&
                row.id === answer.region,
            }"
          >
            <th scope="row">
              <span v-if="row.id === 'total'">{{ copy.grandTotal }}</span>
              <button
                v-else-if="row.summary"
                class="workstream-toggle"
                type="button"
                :aria-expanded="!collapsed.has(row.id)"
                @click="toggleGroup(row.id)"
              >
                <Icon
                  :name="collapsed.has(row.id) ? 'chevronRight' : 'chevronDown'"
                />
                <span class="stream"
                  ><i :style="{ background: row.color }" />{{ row.id }}</span
                >
                <span class="row-count">{{
                  copy.rowCount.replace('{count}', String(row.rowCount))
                }}</span>
              </button>
              <span v-else class="region"
                ><i aria-hidden="true" />{{ row.id }}</span
              >
            </th>
            <td
              v-for="(value, index) in row.quarters"
              :key="index"
              class="number"
              :class="{
                'heat-cell': !row.summary && index < quarters.length,
                over: isVariance && value.variance > 0,
                under: isVariance && value.variance < 0,
                budget: !isVariance,
                'answer-cell':
                  scene === 'answers' &&
                  row.stream === answer.workstream &&
                  row.id === answer.region &&
                  index === answer.quarter,
              }"
              :data-showcase-focus="
                scene === 'answers' &&
                row.stream === answer.workstream &&
                row.id === answer.region &&
                index === answer.quarter
                  ? cursorView
                  : undefined
              "
              :style="{ ...cellStyle(value), '--column-entry': index }"
            >
              <div
                v-if="index === quarters.length && row.id !== 'total'"
                class="total-value"
              >
                <span
                  class="total-track"
                  :class="{
                    'variance-track': isVariance,
                    negative: value.variance < 0,
                  }"
                  :style="totalBar(value, row.summary)"
                  aria-hidden="true"
                  ><i
                /></span>
                <span>{{
                  isVariance
                    ? signed.format(value.variance)
                    : shortMoney(value.budget / 1000)
                }}</span>
              </div>
              <span v-else class="matrix-value">
                {{
                  isVariance
                    ? signed.format(value.variance)
                    : index === quarters.length
                      ? grandBudget
                      : shortMoney(value.budget / 1000)
                }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped src="./pivot-tour-table.css"></style>
