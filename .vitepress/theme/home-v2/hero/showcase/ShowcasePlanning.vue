<template>
  <div v-if="view === 'gantt'" class="showcase-panel timeline">
    <div class="timeline-grid" :style="{ '--task-count': projects.length }">
      <div class="timeline-projects">
        <div class="timeline-heading timeline-people">
          {{ labels.project }}<span>{{ labels.owner }}</span>
        </div>
        <div
          v-for="row in projects"
          :key="row.id"
          class="timeline-label"
          :style="{ '--mark': row.color }"
        >
          <span class="showcase-project"
            ><i class="showcase-dot" />{{ row.name }}</span
          >
          <span class="timeline-owner showcase-owner">
            <img :src="row.photo" alt="" width="20" height="20" />
            {{ row.owner.split(' ')[0] }}
          </span>
        </div>
      </div>
      <div class="timeline-main">
        <div class="timeline-heading timeline-dates">
          <div v-for="date in timelineDates" :key="date" class="timeline-week">
            <span>{{ date }}</span>
            <div class="timeline-weekdays">
              <small v-for="(day, index) in timelineWeekdays" :key="index">{{
                day
              }}</small>
            </div>
          </div>
        </div>
        <div ref="tracks" class="timeline-tracks">
          <div class="today-line" :style="{ left: dayPosition(16) }">
            <span>{{ labels.today }}</span>
          </div>
          <svg class="timeline-links" aria-hidden="true">
            <g
              v-for="route in dependencies"
              :key="route.id"
              :class="{ 'dependency--focus': route.focus }"
            >
              <path class="dependency" :d="route.path" />
              <path :d="route.tip" />
            </g>
          </svg>
          <div
            v-for="(row, index) in projects"
            :key="row.id"
            class="timeline-lane"
            :style="{ '--entry-order': index }"
          >
            <div
              class="timeline-bar"
              :style="{
                '--mark': row.color,
                '--start': dayPosition(row.start),
                '--span': dayPosition(row.duration),
                '--progress': row.progress + '%',
              }"
            >
              <span
                :data-showcase-focus="row.id === 'CPT' ? 'gantt' : undefined"
                >{{ percent(row.progress) }}</span
              >
              <FontAwesomeSvgIcon v-if="row.progress === 100" name="check" />
            </div>
            <span
              v-if="row.id === 'CPT'"
              class="timeline-launch"
              :style="{ left: dayPosition(row.start + row.duration) }"
              ><i />{{ labels.launch }}</span
            >
          </div>
          <div class="showcase-popover timeline-tooltip">
            <strong>{{ labels.finishToStart }}</strong>
            <span>{{ projects[0].name }} → {{ projects[3].name }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>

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
import { computed, ref } from 'vue';
import { useElementSize } from '@vueuse/core';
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
const timelineDates = computed(() => props.labels.timelineTicks.split('|'));
const timelineWeekdays = computed(() =>
  props.labels.timelineWeekdays.split('|'),
);
const weekdays = computed(() => props.labels.calendarDays.split('|'));
const dayPosition = (day: number) => (day / 42) * 100 + '%';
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

const tracks = ref<HTMLElement>();
const { width: trackWidth, height: trackHeight } = useElementSize(tracks);
const dependencyPairs = [
  [0, 3],
  [2, 1],
  [4, 5],
  [6, 9],
  [7, 11],
];

// Wide gaps enter the successor from the left. Adjacent dates enter vertically
// so both the curve and the arrowhead stay outside the task bar.
const dependencies = computed(() => {
  if (!trackWidth.value || !trackHeight.value) return [];
  const day = trackWidth.value / 42;
  const row = trackHeight.value / projects.length;
  return dependencyPairs.map(([fromIndex, toIndex], index) => {
    const from = projects[fromIndex];
    const to = projects[toIndex];
    const start = (from.start + from.duration) * day - 2;
    const end = to.start * day + 2;
    const y = (fromIndex + 0.5) * row - 0.5;
    const targetY = (toIndex + 0.5) * row - 0.5;
    const direction = Math.sign(targetY - y);
    const radius = 6;
    const dy = direction * radius;
    const verticalEntry = end - start < 24;
    const edge = targetY - direction * 13;
    let path: string;
    let tip: string;
    if (verticalEntry) {
      const bend = end + 8;
      path = `M ${start} ${y} H ${bend - radius} q ${radius} 0 ${radius} ${dy} V ${edge}`;
      tip = `M ${bend - 3} ${edge - direction * 3.5} l 3 ${direction * 3.5} l 3 ${-direction * 3.5}`;
    } else {
      // Use the date boundary between intervening bars. Cross horizontally
      // in the empty half-row above the successor, clear of its label.
      const channel = start + 2;
      const exit = channel + 2 * radius;
      const firstGap = y + (direction * row) / 2;
      const lastGap = targetY - (direction * row) / 2;
      const entry = end - 10;
      path = `M ${start} ${y} H ${exit - radius} q ${radius} 0 ${radius} ${dy}
        V ${firstGap - dy} q 0 ${dy} ${-radius} ${dy} q ${-radius} 0 ${-radius} ${dy}
        V ${lastGap - dy} q 0 ${dy} ${radius} ${dy} H ${entry - radius}
        q ${radius} 0 ${radius} ${dy} V ${targetY - dy} q 0 ${dy} ${radius} ${dy} H ${end - 1}`;
      tip = `M ${end - 4.5} ${targetY - 3} l 3.5 3 l -3.5 3`;
    }
    return { id: from.id, path, tip, focus: index === 0 };
  });
});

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
