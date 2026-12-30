<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue';
import RevoGrid from '@revolist/vue3-datagrid';
import {
  GanttPlugin,
  createDefaultTaskTableColumn,
  type DependencyEntity,
  type GanttPluginConfig,
  type GanttTaskSourceRow,
} from '@revolist/gantt';
import { vRvControl } from '@revolist/ui/vue-control';
import '@revolist/ui/styles.css';
import '@revolist/revogrid-pro/styles.css';
import '@revolist/gantt/styles.css';

defineProps<{
  dark?: boolean;
}>();
const plugin = shallowRef<GanttPlugin>();
const schedule = shallowRef<ReturnType<GanttPlugin['getScheduledTasks']>>([]);
const revision = ref(0);
const changed = ref(false);
const error = ref('');
const plugins = [GanttPlugin];

const calendarId = 'standard';
const calendars = [
  {
    id: calendarId,
    name: 'Weekdays',
    timeZone: 'UTC',
    workingDays: [1, 2, 3, 4, 5],
    holidays: [],
    hoursPerDay: 8,
  },
];

const tasks: GanttTaskSourceRow[] = [
  {
    id: 'changeover',
    name: 'Line changeover',
    startDate: '2026-09-28',
    duration: 1,
  },
  {
    id: 'coating',
    name: 'Protective coating',
    startDate: '2026-09-29',
    duration: 2,
  },
  {
    id: 'inspection',
    name: 'Final inspection',
    startDate: '2026-10-01',
    duration: 1,
  },
  {
    id: 'delivery',
    name: 'Customer delivery',
    startDate: '2026-10-02',
    duration: 0,
    type: 'milestone',
  },
];

const dependencies: DependencyEntity[] = tasks.slice(1).map((task, index) => ({
  id: `${tasks[index].id}-${task.id}`,
  predecessorTaskId: tasks[index].id,
  successorTaskId: task.id,
  type: 'finish-to-start',
  lagDays: 0,
}));

const project: GanttPluginConfig = {
  id: 'manufacturing',
  name: 'Valve order WO-1042',
  version: '1',
  currency: 'USD',
  timeZone: 'UTC',
  primaryCalendarId: calendarId,
  updatedAt: '2026-09-28T00:00:00.000Z',
  timelineRange: { startDate: '2026-09-28', endDate: '2026-10-10' },
  initialTimelineWidth: (width) => width - 162,
  scheduling: { resourceLeveling: 'warn', excludeHolidaysFromDuration: true },
  zoom: {
    defaultLevelId: 'days',
    levels: [
      {
        id: 'days',
        tickUnit: 'day',
        tickWidth: 24,
        headerRows: [
          { id: 'month', unit: 'month' },
          { id: 'day', unit: 'day', formatter: (date) => date.slice(8, 10) },
        ],
      },
    ],
  },
};
const columns = [{ ...createDefaultTaskTableColumn('name'), size: 162 }];
const source = computed(() => {
  // Give a reset its own source rows, even if the previous grid edited them.
  void revision.value;
  return tasks.map((task) => ({ ...task }));
});

function readSchedule() {
  schedule.value = plugin.value?.getScheduledTasks() ?? [];
}

async function onGridRender(event: Event) {
  const currentRevision = revision.value;
  if (!plugin.value) {
    const element = event.target as HTMLRevoGridElement;
    const instances = await element.getPlugins();
    if (revision.value !== currentRevision) return;
    plugin.value = instances.find(
      (instance): instance is GanttPlugin => instance instanceof GanttPlugin,
    );
  }
  readSchedule();
}

const delivery = computed(() =>
  schedule.value.find((task) => task.id === 'delivery')?.startDate.slice(0, 10),
);
const promisedDelivery = tasks.find(
  (task) => task.id === 'delivery',
)?.startDate;

function applyChange() {
  error.value = '';
  const success = plugin.value?.updateTask('changeover', {
    startDate: '2026-09-30',
  });
  if (!success) {
    error.value = 'The schedule could not be updated.';
    return;
  }
  changed.value = true;
  readSchedule();
}

function reset() {
  revision.value += 1;
  plugin.value = undefined;
  schedule.value = [];
  changed.value = false;
  error.value = '';
}

function downloadSchedule() {
  const rows = [
    ['Order', 'Operation', 'Start', 'Finish'],
    ...schedule.value.map((task) => [
      'WO-1042',
      task.name,
      task.startDate.slice(0, 10),
      task.endDate.slice(0, 10),
    ]),
  ];
  const csv = rows
    .map((row) =>
      row.map((field) => `"${String(field).replaceAll('"', '""')}"`).join(','),
    )
    .join('\r\n');
  const url = URL.createObjectURL(
    new Blob([csv], { type: 'text/csv;charset=utf-8' }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = 'WO-1042-schedule.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
</script>

<template>
  <section class="industry-schedule" :aria-label="project.name">
    <div class="industry-schedule-controls">
      <button
        v-rv-control
        type="button"
        class="rv-choice-chip"
        :disabled="!schedule.length || changed"
        @click="applyChange"
      >
        Delay changeover
      </button>
      <button
        v-rv-control
        type="button"
        class="rv-choice-chip"
        :disabled="!changed"
        @click="reset"
      >
        Reset
      </button>
      <button
        v-rv-control
        type="button"
        class="rv-choice-chip"
        :disabled="!schedule.length"
        @click="downloadSchedule"
      >
        Download CSV
      </button>
    </div>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="schedule.length" aria-live="polite">
      WO-1042 delivery <strong>{{ delivery }}</strong> ·
      {{
        delivery && promisedDelivery && delivery > promisedDelivery
          ? `Late (promised ${promisedDelivery})`
          : 'On schedule'
      }}
    </p>
    <RevoGrid
      :key="revision"
      class="industry-schedule-grid"
      style="height: 222px"
      :theme="dark ? 'darkCompact' : 'compact'"
      :plugins="plugins"
      :columns="columns"
      :source="source"
      :gantt.prop="project"
      :gantt-calendars.prop="calendars"
      :gantt-dependencies.prop="dependencies"
      @aftergridrender="onGridRender"
    />
  </section>
</template>

<style scoped>
.industry-schedule {
  margin: 1.5rem 0;
  padding: 12px;
  min-width: 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
}

.industry-schedule-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.industry-schedule-grid {
  display: block;
  width: 100%;
  min-width: 0;
}
</style>
