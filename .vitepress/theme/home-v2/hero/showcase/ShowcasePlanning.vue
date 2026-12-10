<template>
  <ShowcaseTimeline
    v-if="view === 'gantt'"
    :labels="labels"
    :rows="projects"
    :pairs="dependencyPairs"
  />
  <div
    v-else-if="view === 'scheduler'"
    class="showcase-panel schedule"
    :class="{ 'schedule--holding': holding, 'schedule--resized': dragApplied }"
  >
    <div
      class="schedule-week"
      :style="{ '--hour-count': scheduleHours.length }"
    >
      <div class="schedule-hours">
        <small>UTC</small>
        <span v-for="hour in scheduleHours" :key="hour">{{ clock(hour) }}</span>
      </div>
      <div
        v-for="(day, index) in weekdays"
        :key="day"
        class="schedule-day"
        :class="{ 'schedule-day--focus': index === 2 }"
      >
        <strong>{{ day }}</strong>
        <div class="schedule-events">
          <div
            v-if="index === portalProject.day"
            class="schedule-resize-guide"
            :style="{
              '--target': schedulePercent(resizedStart - scheduleStart),
            }"
            data-showcase-drop="scheduler"
          >
            <span>{{ clock(resizedStart) }}</span>
          </div>
          <div
            v-for="row in scheduleDays[index]"
            :key="row.id"
            class="schedule-card"
            :class="{ 'schedule-card--resizable': row.id === portalProject.id }"
            :style="{
              '--mark': row.color,
              '--start': schedulePercent(row.hour - scheduleStart),
              '--height': schedulePercent(row.hours),
              '--lane': row.lane,
              '--lanes': row.lanes,
              '--entry-order': index,
              '--resize': schedulePercent(portalStartAdjustment),
            }"
          >
            <span
              v-if="row.id === portalProject.id"
              class="schedule-resize-grip"
              data-showcase-focus="scheduler"
            />
            <strong>{{ row.name }}</strong>
            <span class="schedule-time">
              {{
                clock(
                  row.id === portalProject.id && showResizedTime
                    ? resizedStart
                    : row.hour,
                )
              }}<wbr />–{{ clock(row.hour + row.hours) }}
            </span>
            <div class="schedule-meta">
              <img :src="row.photo" alt="" width="15" height="15" />
              <span>{{ row.owner.split(' ')[0] }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <ul class="schedule-agenda" :style="{ '--agenda-count': agenda.length }">
      <li
        v-for="(row, index) in agenda"
        :key="row.id"
        :style="{ '--mark': row.color, '--entry-order': index }"
      >
        <span>{{ weekdays[row.day] }}</span>
        <strong
          class="showcase-project"
          :data-showcase-focus="row.id === 'CPT' ? 'scheduler' : undefined"
          ><i class="showcase-dot" />{{ row.name }}</strong
        >
        <span
          v-if="row.id === portalProject.id"
          class="agenda-resize-time"
          data-showcase-drop="scheduler"
        >
          {{ clock(showResizedTime ? resizedStart : row.hour) }}–{{
            clock(row.hour + row.hours)
          }}
        </span>
        <span v-else>{{ clock(row.hour) }}</span>
        <img :src="row.photo" alt="" width="20" height="20" />
      </li>
    </ul>
  </div>

  <div
    v-else
    class="showcase-panel board"
    :class="{ 'board--reordered': dragApplied, 'board--holding': holding }"
  >
    <div class="board-lanes">
      <div
        v-for="group in groups"
        :key="group.status"
        class="board-lane"
        :style="{ '--mark': group.color, '--progress': group.progress + '%' }"
      >
        <h3>
          <ShowcaseStatus
            class="showcase-status--solid"
            :group="group"
            :label="labels[group.status]"
          />
          <span class="board-count">{{ group.members.length }}</span>
        </h3>
        <div
          v-for="(row, index) in boardCards(group)"
          :key="row.id"
          class="board-slot"
          :class="{ 'board-slot--moves': row.id === portalProject.id }"
          :data-showcase-drop="
            row.id === portalProject.id ? 'kanban' : undefined
          "
          :style="{
            '--mark': row.color,
            '--shift': group.members.indexOf(row) - index,
            '--progress': row.progress + '%',
          }"
        >
          <div
            class="board-card"
            :data-showcase-focus="
              row.id === portalProject.id ? 'kanban' : undefined
            "
          >
            <strong class="board-card-title">{{ row.name }}</strong>
            <span class="board-owner"
              ><img :src="photos.get(row.id)" alt="" width="20" height="20" />{{
                row.owner
              }}</span
            >
            <div class="board-meta">
              <span class="board-due"
                ><FontAwesomeSvgIcon name="calendarDays" />{{
                  dateAt(row.start + row.duration - 1)
                }}</span
              >
              <span class="board-budget">{{ shortMoney(row.budget) }}</span>
              <span class="showcase-progress"
                ><i />{{ percent(row.progress) }}</span
              >
            </div>
          </div>
        </div>
        <div class="board-lane-total">
          <div>
            <span>{{ labels.avgProgress }}</span
            ><strong>{{ percent(group.progress) }}</strong>
          </div>
          <i aria-hidden="true" />
          <div>
            <span>{{ labels.budget }}</span
            ><strong>{{ money(group.budget) }}</strong>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import ShowcaseTimeline from './ShowcaseTimeline.vue';
import FontAwesomeSvgIcon from '../../FontAwesomeSvgIcon.vue';
import {
  portalProject,
  groups,
  projects,
  useShowcaseFormatting,
  type ShowcaseLabels,
} from './showcaseData';
import { portalStartAdjustment } from './showcasePortfolio';
import ShowcaseStatus from './ShowcaseStatus.vue';

const props = defineProps<{
  view: string;
  labels: ShowcaseLabels;
  dragApplied: boolean;
  holding: boolean;
}>();
const { clock, dateAt, percent, money, shortMoney } = useShowcaseFormatting();
const weekdays = computed(() => props.labels.calendarDays.split('|'));
const photos = new Map(projects.map((row) => [row.id, row.photo]));
const agenda = projects
  .slice()
  .sort((a, b) => a.day - b.day || a.hour - b.hour);
const showResizedTime = computed(() => props.dragApplied && !props.holding);
const resizedStart = portalProject.hour + portalStartAdjustment;
const scheduleStart = 9;
const scheduleEnd = 18;
const scheduleHours = Array.from(
  { length: scheduleEnd - scheduleStart },
  (_, hour) => scheduleStart + hour,
);
const schedulePercent = (hours: number) =>
  (hours / scheduleHours.length) * 100 + '%';

function layoutDay(day: number) {
  const events = agenda.filter((project) => project.day === day);
  const clusters: (typeof events)[] = [];
  let clusterEnd = 0;
  for (const event of events) {
    if (event.hour >= clusterEnd) {
      clusters.push([]);
    }
    clusters.at(-1)!.push(event);
    clusterEnd = Math.max(clusterEnd, event.hour + event.hours);
  }
  return clusters.flatMap((cluster) => {
    const endTimes: number[] = [];
    const slots = cluster.map((event) => {
      const available = endTimes.findIndex((end) => end <= event.hour);
      const lane = available === -1 ? endTimes.length : available;
      endTimes[lane] = event.hour + event.hours;
      return { ...event, lane };
    });
    return slots.map((event) => ({ ...event, lanes: endTimes.length }));
  });
}

const scheduleDays = Array.from({ length: 5 }, (_, day) => layoutDay(day));

const dependencyPairs = [
  [0, 3],
  [2, 1],
  [4, 5],
  [6, 9],
  [7, 11],
];

function boardCards(group: (typeof groups)[number]) {
  const portalIndex = group.members.findIndex(
    (row) => row.id === portalProject.id,
  );
  if (portalIndex < 2) return group.members;
  const [first, ...later] = group.members;
  const portal = group.members[portalIndex];
  return [first, portal, ...later.filter((row) => row !== portal)];
}
</script>

<style scoped src="./planning.css"></style>
