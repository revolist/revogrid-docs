<script setup lang="ts">
import { computed, ref } from 'vue';
import { ProgressBar as UiProgressBar } from '@revolist/ui/vue';
import RevoGrid, { useTemplates } from '@revolist/vue3-datagrid';
import {
  GanttPlugin,
  DEFAULT_TIMELINE_ZOOM_LEVELS,
  createDefaultTaskTableColumn,
  type GanttPluginConfig,
} from '@revolist/gantt';
import type { CellTemplateProp, ColumnRegular } from '@revolist/revogrid';
import FinancialSelect from './FinancialSelect.vue';
import { ENTITIES } from './finance';
import {
  closeSchedule,
  closeStatuses,
  type CloseStatus,
} from './close-schedule';
import '@revolist/gantt/styles.css';

const props = defineProps<{
  dark: boolean;
  entities: readonly string[];
  year: number;
  summaryTarget?: HTMLElement;
}>();
const statusOptions = closeStatuses.map((value) => ({ value, label: value }));
const statusColors: Record<CloseStatus, string> = {
  Planned: '#5f6773',
  'In progress': '#1a7f52',
  Late: '#b0380f',
  Done: '#1a7f52',
};

const phases = [
  { id: 'subledgers', name: 'Subledgers', startTask: 'ap' },
  {
    id: 'reconciliations',
    name: 'Accruals and reconciliations',
    startTask: 'cash',
  },
  {
    id: 'intercompany-fx',
    name: 'Intercompany and currency',
    startTask: 'intercompany',
  },
  { id: 'consolidation', name: 'Consolidation', startTask: 'consolidate' },
  {
    id: 'review-and-reporting',
    name: 'Review and reporting',
    startTask: 'variance',
  },
] as const;
const plugins = [GanttPlugin];
const workspace = ref<HTMLElement>();
const overrides = defineModel<Record<string, CloseStatus>>('overrides', {
  required: true,
});

type CloseDate = NonNullable<GanttPluginConfig['statusDate']>;
const statusIndex = 3;
const dayMs = 86_400_000;
const dayLabel = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});
const days = computed(() => {
  const date = new Date(Date.UTC(props.year, 7, 1));
  const result: CloseDate[] = [];
  while (result.length < 8) {
    if (date.getUTCDay() % 6 !== 0)
      result.push(date.toISOString().slice(0, 10) as CloseDate);
    date.setUTCDate(date.getUTCDate() + 1);
  }
  return result;
});
const statusDate = computed(() => days.value[statusIndex]);
const timelineRange = computed(() => ({
  startDate: days.value[0],
  endDate: days.value[days.value.length - 1],
}));
const futureOffset = computed(() => {
  const start = Date.parse(timelineRange.value.startDate);
  const end = Date.parse(timelineRange.value.endDate) + dayMs;
  return (Date.parse(statusDate.value) - start) / (end - start);
});
const tasks = computed(() => {
  let phaseId = '';
  return closeSchedule.flatMap(
    ([id, name, owner, start, end, initial, entity]) => {
      const phase = phases.find(({ startTask }) => id === startTask);
      if (phase) phaseId = phase.id;
      if (entity && !props.entities.includes(entity)) return [];
      const key = `${props.year}:${id}`;
      const status = overrides.value[key] ?? initial;
      const type = id === 'lock' || id === 'issue' ? 'milestone' : 'task';
      return [
        {
          id: key,
          parentId: `${props.year}:${phaseId}`,
          name,
          owner,
          entities: entity
            ? (ENTITIES.find((item) => item.id === entity)?.country ?? entity)
            : props.entities.length === ENTITIES.length
              ? 'Group'
              : String(props.entities.length),
          startDate: days.value[start],
          endDate: days.value[end],
          due: dayLabel.format(new Date(days.value[end])),
          closeStatus: status,
          progress: status === 'Done' ? 100 : status === 'Planned' ? 0 : 50,
          color: statusColors[status],
          type,
        },
      ];
    },
  );
});
const rows = computed(() =>
  phases.flatMap((phase) => {
    const id = `${props.year}:${phase.id}`;
    const children = tasks.value.filter((task) => task.parentId === id);
    if (!children.length) return [];
    return [
      {
        id,
        name: phase.name,
        type: 'summary',
        phaseDone: children.filter((task) => task.closeStatus === 'Done')
          .length,
        phaseTotal: children.length,
        startDate: children.map((task) => task.startDate).sort()[0],
        endDate: children
          .map((task) => task.endDate)
          .sort()
          .at(-1),
      },
      ...children,
    ];
  }),
);
const config = computed<GanttPluginConfig>(() => ({
  id: `meridian-close-${props.year}`,
  name: `July ${props.year} close`,
  version: '1',
  currency: 'USD',
  timeZone: 'UTC',
  updatedAt: `${days.value[0]}T00:00:00.000Z`,
  statusDate: statusDate.value,
  primaryCalendarId: 'close-week',
  fields: {
    id: 'id',
    title: 'name',
    start: 'startDate',
    end: 'endDate',
    progress: 'progress',
    color: 'color',
  },
  timelineRange: timelineRange.value,
  initialTimelineWidth: (width) => Math.max(width * 0.36, width - 645),
  zoom: {
    defaultLevelId: 'day-week',
    levels: DEFAULT_TIMELINE_ZOOM_LEVELS.map((level) =>
      level.id === 'day-week'
        ? {
            ...level,
            tickWidth: 62,
            headerRows: level.headerRows
              .filter(({ unit }) => unit === 'day')
              .map((row) => ({
                ...row,
                formatter: (date: string) => dayLabel.format(new Date(date)),
              })),
          }
        : level,
    ),
  },
  weekStartsOn: 1,
  readOnly: true,
  allowTaskCreate: false,
  visuals: {
    showTaskLabels: false,
    shadeNonWorkingTime: true,
    projectLineDate: statusDate.value,
    taskBarContentHook: ({ h, row, defaultContent }) => {
      if (
        row.ganttLayout.kind !== 'task' ||
        row.percentDone === 0 ||
        row.percentDone === 100
      ) {
        return defaultContent;
      }

      // The timeline uses UTC days and renders task end dates inclusively.
      // Keep native progress for the tooltip and shade the bar by date.
      const start = Date.parse(row.startDate);
      const end = Date.parse(row.endDate) + dayMs;
      const elapsed = (Date.parse(statusDate.value) - start) / (end - start);
      const cutoff = Math.max(0, Math.min(1, elapsed)) * 100;
      return [
        ...defaultContent,
        h('span', {
          class: 'fr-close-elapsed',
          'aria-hidden': 'true',
          style: { '--fr-close-cutoff': `${cutoff}%` },
        }),
      ];
    },
    timeRanges: [
      {
        id: 'close-future-days',
        startDate: statusDate.value,
        endDate: timelineRange.value.endDate,
        color: 'var(--fr-close-future-shade)',
      },
    ],
  },
  calendars: [
    {
      id: 'close-week',
      name: 'Close working days',
      timeZone: 'UTC',
      workingDays: [1, 2, 3, 4, 5],
      workingHours: { start: '09:00', end: '17:00' },
      hoursPerDay: 8,
      holidays: [],
    },
  ],
}));
const statusCell = useTemplates().template<CellTemplateProp>(FinancialSelect, {
  key: ({ model }) => String(model.id),
  props: ({ model }) => ({
    class: 'fr-close-status',
    label: `Status for ${model.name}`,
    source: statusOptions,
    modelValue: model.closeStatus,
    portalTarget: workspace.value,
    onMousedown: (event: MouseEvent) => event.stopPropagation(),
    onKeydown: (event: KeyboardEvent) => event.stopPropagation(),
    'onUpdate:modelValue': (status: CloseStatus) => {
      overrides.value = { ...overrides.value, [String(model.id)]: status };
    },
  }),
});
const columns: ColumnRegular[] = [
  { ...createDefaultTaskTableColumn('name'), name: 'Task', size: 245 },
  { prop: 'owner', name: 'Owner', size: 136 },
  { prop: 'entities', name: 'Entities', size: 75 },
  { prop: 'due', name: 'Due', size: 76 },
  {
    prop: 'closeStatus',
    name: 'Status',
    size: 124,
    cellTemplate: (h, cell, extra) =>
      h(
        'div',
        { class: 'fr-close-status-cell' },
        cell.model.type === 'summary'
          ? h(
              'span',
              { class: 'fr-close-phase-count' },
              `${cell.model.phaseDone} of ${cell.model.phaseTotal}`,
            )
          : statusCell(h, cell, extra),
      ),
  },
];
const done = computed(
  () => tasks.value.filter(({ closeStatus }) => closeStatus === 'Done').length,
);
const late = computed(
  () => tasks.value.filter(({ closeStatus }) => closeStatus === 'Late').length,
);
</script>

<template>
  <section
    ref="workspace"
    class="fr-close-workspace"
    aria-label="Period close plan"
  >
    <Teleport :to="summaryTarget ?? 'body'" :disabled="!summaryTarget">
      <header class="fr-close-summary">
        <h2>July {{ year }} close</h2>
        <span>Working day {{ statusIndex + 1 }} of {{ days.length }}</span>
        <UiProgressBar
          :value="done"
          :max="tasks.length"
          ariaLabel="Close checklist completion"
          className="fr-close-progress"
        />
        <span>{{ done }} of {{ tasks.length }} tasks complete</span>
        <span v-if="late" class="fr-kpi-bad">{{ late }} late</span>
      </header>
    </Teleport>
    <RevoGrid
      :key="year"
      :plugins="plugins"
      :columns="columns"
      :source="rows"
      :gantt.prop="config"
      :theme="dark ? 'darkCompact' : 'compact'"
      :row-size="27"
      resize
      hide-attribution
      aria-label="July close timeline"
    />
    <footer class="fr-status">
      Close checklist status is saved on this browser
    </footer>
  </section>
</template>

<style scoped>
.fr-close-workspace {
  display: flex;
  flex: 1;
  min-height: 340px;
  flex-direction: column;
}
.fr-close-workspace :deep(revo-grid) {
  display: block;
  flex: 1;
  min-height: 0;
  width: 100%;
}
.fr-close-workspace :deep(revo-grid.gantt-plugin) {
  --gantt-task-height: 7px;
  --gantt-summary-bg: var(--fr-muted);
  --gantt-project-line: var(--fr-accent);
  --fr-close-future-shade: color-mix(in srgb, var(--fr-text) 8%, transparent);
}
/* Stack the gray band above the task bars and the status line above the band. */
.fr-close-workspace :deep(.gantt-native-background) {
  z-index: auto !important;
}
.fr-close-workspace :deep(.gantt-timeline-background-layer-root),
.fr-close-workspace :deep(.gantt-timeline-background-layer) {
  z-index: auto;
}
.fr-close-workspace :deep(.gantt-background__range--time) {
  z-index: 4;
  opacity: 1;
  backdrop-filter: grayscale(1);
}
.fr-close-workspace :deep(.gantt-background__project-line) {
  z-index: 5;
}
.fr-close-workspace :deep(.gantt-header)::after {
  content: '';
  position: absolute;
  inset-block: 0;
  inset-inline-start: calc(var(--gantt-timeline-width) * v-bind(futureOffset));
  inline-size: calc(var(--gantt-timeline-width) * (1 - v-bind(futureOffset)));
  z-index: 3;
  background: var(--fr-close-future-shade);
  backdrop-filter: grayscale(1);
  pointer-events: none;
}
.fr-close-workspace :deep(revo-grid.gantt-plugin .gantt-bar--task) {
  min-height: var(--gantt-task-height);
}
.fr-close-workspace
  :deep(.gantt-bar--task:has(> .fr-close-elapsed) > .gantt-bar__progress) {
  visibility: hidden;
}
.fr-close-workspace :deep(.fr-close-elapsed) {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: linear-gradient(
    to right,
    var(--gantt-bar-color) var(--fr-close-cutoff),
    transparent var(--fr-close-cutoff)
  );
  pointer-events: none;
}
.fr-close-workspace :deep(revo-grid.gantt-plugin .gantt-bar--milestone) {
  width: var(--gantt-task-height);
  height: var(--gantt-task-height);
}
.fr-close-summary {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 2px 8px;
  color: var(--fr-muted);
  font-size: 11px;
}
.fr-close-summary h2 {
  color: var(--fr-text);
  font-size: 13px;
}
.fr-close-summary h2 {
  font-weight: 500;
}
.fr-close-summary :deep(.fr-close-progress) {
  width: 84px;
  --rv-progress-bar-fill: var(--fr-accent);
}
.fr-close-workspace :deep(.fr-close-status-cell) {
  display: flex;
  align-items: center;
  height: 100%;
}
.fr-close-workspace :deep(.fr-close-status) {
  max-width: 100%;
  --rv-control-height: 21px;
}
.fr-close-workspace :deep(.fr-close-phase-count) {
  color: var(--fr-muted);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
}
</style>
