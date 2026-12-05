<template>
  <div
    v-if="view === 'grid'"
    class="showcase-panel grid-sheet"
    :data-range-selected="rangeSelected ? 'true' : undefined"
  >
    <table class="showcase-table">
      <thead>
        <tr>
          <th scope="col" class="row-index">#</th>
          <th scope="col">{{ labels.project }}</th>
          <th scope="col" class="stream-col">{{ labels.workstream }}</th>
          <th scope="col" class="owner-col">{{ labels.owner }}</th>
          <th scope="col" class="status-col">{{ labels.status }}</th>
          <th scope="col" class="progress-col">{{ labels.progress }}</th>
          <th scope="col" class="number budget-heading">{{ labels.budget }}</th>
          <th scope="col" class="due-col">{{ labels.dueDate }}</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(row, index) in projects"
          :key="row.id"
          :style="{ '--mark': row.color, '--entry-order': index }"
        >
          <td class="row-index">{{ index + 1 }}</td>
          <th
            scope="row"
            :data-showcase-edit="row === mobileProject ? 'grid' : undefined"
            :data-grid-edited="
              row === mobileProject && gridEdited ? 'true' : undefined
            "
          >
            <span class="showcase-project grid-project-name">
              <span class="grid-symbol"
                ><FontAwesomeSvgIcon :name="projectIcons[row.id]"
              /></span>
              <span class="grid-project-text"
                ><span>{{
                  row === mobileProject && gridEdited
                    ? labels.gridRenamedProject
                    : row.name
                }}</span
                ><small>{{ labels[row.stream] }}</small></span
              >
            </span>
            <span class="showcase-id project-key">{{ row.id }}</span>
          </th>
          <td class="stream-col">{{ labels[row.stream] }}</td>
          <td class="owner-col">
            <span class="showcase-owner"
              ><img :src="row.photo" alt="" width="22" height="22" />{{
                row.owner
              }}</span
            >
          </td>
          <td class="status-col">
            <ShowcaseStatus
              :group="groupFor(row)"
              :label="labels[row.status]"
            />
          </td>
          <td class="progress-col">
            <span class="showcase-progress"
              ><i :style="{ '--progress': row.progress + '%' }" />{{
                percent(row.progress)
              }}</span
            >
          </td>
          <td
            class="number budget-cell"
            :data-showcase-focus="index === 0 ? 'grid' : undefined"
            :data-showcase-range="
              index === projects.length - 1 ? 'grid' : undefined
            "
            :style="{ '--selection-delay': index * 29 + 'ms' }"
          >
            <span class="grid-cell-resolve">{{ money(row.budget) }}</span>
            <span
              v-if="rangeSelected && index === projects.length - 1"
              class="grid-selection-action"
              data-showcase-selection="grid"
            >
              <FontAwesomeSvgIcon name="grid" class="grid-selection-icon" />
              {{ labels.summarizeSelection }}
              <FontAwesomeSvgIcon
                name="arrowRight"
                class="grid-selection-arrow"
              />
            </span>
          </td>
          <td class="due-col">
            <span class="grid-cell-resolve">{{
              dateAt(row.start + row.duration - 1)
            }}</span>
          </td>
        </tr>
      </tbody>
    </table>
    <div class="showcase-panel-foot">
      <span class="grid-selection-caption">
        <FontAwesomeSvgIcon :name="rangeSelected ? 'grid' : 'listCheck'" />
        {{ rangeCaption }}
      </span>
      <div class="grid-selection-totals">
        <span v-if="rangeSelected" class="grid-selection-average">
          {{ labels.average }}
          <strong>{{ money(portfolioTotals.budget / projects.length) }}</strong>
        </span>
        <span>
          {{ rangeSelected ? labels.sum : labels.budget }}
          <strong>{{ money(portfolioTotals.budget) }}</strong>
        </span>
      </div>
    </div>
  </div>

  <div v-else-if="view === 'pivot'" class="showcase-panel pivot-sheet">
    <table class="showcase-table">
      <thead>
        <tr>
          <th scope="col">{{ labels.status }}</th>
          <th scope="col" class="number">{{ labels.projects }}</th>
          <th scope="col" class="number">{{ labels.avgProgress }}</th>
          <th scope="col" class="number">{{ labels.budget }}</th>
        </tr>
      </thead>
      <tbody>
        <template v-for="(group, index) in groups" :key="group.status">
          <tr
            class="pivot-group"
            :style="{ '--mark': group.color, '--entry-order': index }"
          >
            <th scope="row">
              <i class="pivot-chevron" aria-hidden="true" />
              <ShowcaseStatus
                class="showcase-status--solid"
                :group="group"
                :label="labels[group.status]"
              />
            </th>
            <td class="number">{{ group.members.length }}</td>
            <td class="number">
              <span class="showcase-progress pivot-progress">
                <i :style="{ '--progress': group.progress + '%' }" />{{
                  percent(group.progress)
                }}
              </span>
            </td>
            <td class="number">
              <span class="pivot-total">{{ money(group.budget) }}</span>
            </td>
          </tr>
          <tr
            v-for="stream in group.workstreams"
            :key="stream.stream"
            class="pivot-subrow"
            :style="{ '--entry-order': index + 1 }"
          >
            <th scope="row"><i />{{ labels[stream.stream] }}</th>
            <td class="number">{{ stream.members.length }}</td>
            <td class="number">{{ percent(stream.progress) }}</td>
            <td class="number">{{ money(stream.budget) }}</td>
          </tr>
        </template>
      </tbody>
      <tfoot>
        <tr>
          <th scope="row">{{ labels.grandTotal }}</th>
          <td class="number">{{ projects.length }}</td>
          <td class="number">{{ percent(portfolioTotals.progress) }}</td>
          <td
            class="number"
            data-showcase-focus="pivot"
            :data-cell-focused="pivotCellFocused ? 'true' : undefined"
          >
            {{ money(portfolioTotals.budget) }}
          </td>
        </tr>
      </tfoot>
    </table>
  </div>

  <ShowcaseBudget v-else :labels="labels" />
</template>

<script setup lang="ts">
import { computed } from 'vue';
import {
  groupFor,
  groups,
  mobileProject,
  projects,
  portfolioTotals,
  useShowcaseFormatting,
  type ShowcaseLabels,
} from './showcaseData';

import FontAwesomeSvgIcon from '../../FontAwesomeSvgIcon.vue';
import ShowcaseBudget from './ShowcaseBudget.vue';
import ShowcaseStatus from './ShowcaseStatus.vue';

const props = defineProps<{
  view: string;
  labels: ShowcaseLabels;
  rangeSelected: boolean;
  gridEdited: boolean;
  pivotCellFocused: boolean;
}>();
const { money, percent, dateAt } = useShowcaseFormatting();
const rangeCaption = computed(() => {
  const label = props.rangeSelected
    ? props.labels.selectedBudget
    : props.labels.projectCount;
  return label.replace('{count}', String(projects.length));
});
const projectIcons: Record<string, string> = {
  COM: 'code',
  MOB: 'app',
  DAT: 'server',
  CPT: 'users',
  DSY: 'palette',
  RSH: 'pulse',
  BIL: 'money',
  ACL: 'lock',
  SRH: 'tree',
  RPT: 'chartColumn',
  PAR: 'links',
  AUD: 'listCheck',
};
</script>

<style scoped src="./analysis.css"></style>
