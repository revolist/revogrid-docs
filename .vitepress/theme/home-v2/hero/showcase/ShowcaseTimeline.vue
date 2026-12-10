<template>
  <div class="showcase-panel timeline">
    <div class="timeline-grid" :style="{ '--task-count': rows.length }">
      <div class="timeline-projects">
        <div class="timeline-heading timeline-people">
          {{ labels.project }}<span>{{ labels.owner }}</span>
        </div>
        <div
          v-for="row in rows"
          :key="row.id"
          class="timeline-label"
          :class="{ 'timeline-label--summary': row.summary }"
          :style="{
            '--mark': row.color,
            '--task-indent': (row.depth ?? 0) * 16 + 'px',
          }"
        >
          <span class="showcase-project"
            ><FontAwesomeSvgIcon v-if="row.summary" name="calendar" /><i
              v-else
              class="showcase-dot"
            /><span class="timeline-task-name">{{ row.name }}</span></span
          >
          <span v-if="row.photo" class="timeline-owner showcase-owner">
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
              :class="{
                'dependency--focus': route.focus,
                'dependency--critical': route.critical,
              }"
            >
              <path class="dependency" :d="route.path" />
              <path :d="route.tip" />
            </g>
          </svg>
          <div
            v-for="(row, index) in rows"
            :key="row.id"
            class="timeline-lane"
            :style="{ '--entry-order': index }"
          >
            <div
              v-if="row.summary"
              class="timeline-summary"
              :style="{
                left: 'calc(' + dayPosition(row.start) + ' + 2px)',
                width: 'calc(' + dayPosition(row.duration) + ' - 4px)',
              }"
            />
            <div
              v-else
              class="timeline-bar"
              :style="{
                '--mark': row.color,
                '--start': dayPosition(row.start),
                '--span': dayPosition(row.duration),
                '--progress': row.progress + '%',
              }"
            >
              <span
                :data-showcase-focus="row.id === launchId ? 'gantt' : undefined"
                >{{ percent(row.progress) }}</span
              >
              <FontAwesomeSvgIcon v-if="row.progress === 100" name="check" />
            </div>
            <i
              v-if="row.baseline"
              class="timeline-baseline"
              :style="{
                left: dayPosition(row.baseline.start),
                width: dayPosition(row.baseline.duration),
              }"
            />
            <span
              v-if="row.id === launchId"
              class="timeline-launch"
              :style="{ left: dayPosition(row.start + row.duration) }"
              ><i />{{ labels.launch }}</span
            >
          </div>
          <div v-if="showTooltip" class="showcase-popover timeline-tooltip">
            <strong>{{ labels.finishToStart }}</strong>
            <span>{{ rows[0].name }} → {{ rows[3].name }}</span>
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
import { useShowcaseFormatting, type ShowcaseLabels } from './showcaseData';

const props = withDefaults(
  defineProps<{
    labels: ShowcaseLabels;
    rows: {
      id: string;
      name: string;
      owner: string;
      photo: string;
      color: string;
      start: number;
      duration: number;
      progress: number;
      critical?: boolean;
      depth?: number;
      summary?: boolean;
      baseline?: { start: number; duration: number };
    }[];
    pairs: number[][];
    launchId?: string;
    showTooltip?: boolean;
  }>(),
  { launchId: 'CPT', showTooltip: true },
);
const { percent } = useShowcaseFormatting();
const timelineDates = computed(() => props.labels.timelineTicks.split('|'));
const timelineWeekdays = computed(() =>
  props.labels.timelineWeekdays.split('|'),
);
const dayPosition = (day: number) => (day / 42) * 100 + '%';
const tracks = ref<HTMLElement>();
const { width: trackWidth, height: trackHeight } = useElementSize(tracks);
// Wide gaps enter the successor from the left. Adjacent dates enter vertically
// so both the curve and the arrowhead stay outside the task bar.
const dependencies = computed(() => {
  if (!trackWidth.value || !trackHeight.value) return [];
  const day = trackWidth.value / 42;
  const row = trackHeight.value / props.rows.length;
  return props.pairs.map(([fromIndex, toIndex], index) => {
    const from = props.rows[fromIndex];
    const to = props.rows[toIndex];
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
    let tip = `M ${end - 4.5} ${targetY - 3} l 3.5 3 l -3.5 3`;
    if (verticalEntry) {
      const bend = end + 8;
      path = `M ${start} ${y} H ${bend - radius} q ${radius} 0 ${radius} ${dy} V ${edge}`;
      tip = `M ${bend - 3} ${edge - direction * 3.5} l 3 ${direction * 3.5} l 3 ${-direction * 3.5}`;
    } else if (Math.abs(toIndex - fromIndex) === 1) {
      // Adjacent rows share a single gutter. Bend once on each side of it.
      const bend = (start + end) / 2;
      path = `M ${start} ${y} H ${bend - radius} q ${radius} 0 ${radius} ${dy}
        V ${targetY - dy} q 0 ${dy} ${radius} ${dy} H ${end - 1}`;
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
    }
    return {
      id: from.id + to.id,
      critical: from.critical && to.critical,
      path,
      tip,
      focus: index === 0,
    };
  });
});
</script>
<style scoped src="./timeline.css"></style>
