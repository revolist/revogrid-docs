<script setup lang="ts">
import { computed, ref, watch } from 'vue';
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
import { readLocal, writeLocal } from './report-state';
import '@revolist/gantt/styles.css';

const props = defineProps<{
  dark: boolean;
  entities: readonly string[];
  year: number;
}>();
const statuses = ['Planned', 'In progress', 'Late', 'Done'] as const;
type Status = (typeof statuses)[number];
const statusOptions = statuses.map((value) => ({ value, label: value }));
const statusColors: Record<Status, string> = {
  Planned: '#5f6773',
  'In progress': '#1a7f52',
  Late: '#b0380f',
  Done: '#1a7f52',
};

const schedule = [
  ['ap', 'Close accounts payable', 'Accounts payable', 0, 0, 'Done'],
  ['ar', 'Close accounts receivable', 'Accounts receivable', 0, 0, 'Done'],
  ['payroll', 'Post payroll journals', 'Payroll', 0, 1, 'Done'],
  ['assets', 'Post depreciation', 'Fixed assets', 1, 1, 'Done'],
  ['lock', 'Subledgers locked', 'Controller', 2, 2, 'Done'],
  ['cash', 'Reconcile cash to bank', 'Treasury', 1, 2, 'Done'],
  ['accrual', 'Book expense accruals', 'General ledger', 2, 3, 'In progress'],
  [
    'vendor',
    'Review exceptional vendor accrual',
    'General ledger',
    2,
    3,
    'Late',
    'de',
  ],
  ['revenue', 'Recognize deferred revenue', 'Revenue', 2, 4, 'In progress'],
  [
    'intercompany',
    'Match intercompany balances',
    'Group accounting',
    3,
    4,
    'In progress',
  ],
  [
    'currency',
    'Revalue foreign currency balances',
    'Treasury',
    3,
    4,
    'Planned',
  ],
  [
    'consolidate',
    'Translate and consolidate',
    'Group accounting',
    4,
    5,
    'Planned',
  ],
  ['tax', 'Book income tax provision', 'Tax', 5, 5, 'Planned'],
  ['variance', 'Analyze variances to budget', 'Planning', 5, 6, 'Planned'],
  ['review', 'Controller review', 'Controller', 6, 6, 'Planned'],
  ['signoff', 'Finance director sign-off', 'Finance director', 7, 7, 'Planned'],
  ['issue', 'Board pack issued', 'Planning', 7, 7, 'Planned'],
] as const;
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
const storedStatuses = readLocal<unknown>('period-close-status', {});
const overrides = ref<Record<string, Status>>(
  storedStatuses && typeof storedStatuses === 'object'
    ? Object.fromEntries(
        Object.entries(storedStatuses).filter(
          (entry): entry is [string, Status] =>
            statuses.includes(entry[1] as Status),
        ),
      )
    : {},
);
watch(overrides, (value) => writeLocal('period-close-status', value));

type CloseDate = NonNullable<GanttPluginConfig['statusDate']>;
const statusIndex = 3;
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
const tasks = computed(() => {
  let phaseId = '';
  return schedule.flatMap(([id, name, owner, start, end, initial, entity]) => {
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
        due: days.value[end].slice(5),
        closeStatus: status,
        progress: status === 'Done' ? 100 : status === 'Planned' ? 0 : 50,
        color: statusColors[status],
        type,
      },
    ];
  });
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
const dayLabel = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});
const config = computed<GanttPluginConfig>(() => ({
  id: `meridian-close-${props.year}`,
  name: `July ${props.year} close`,
  version: '1',
  currency: 'USD',
  timeZone: 'UTC',
  updatedAt: `${days.value[0]}T00:00:00.000Z`,
  statusDate: days.value[statusIndex],
  primaryCalendarId: 'close-week',
  fields: {
    id: 'id',
    title: 'name',
    start: 'startDate',
    end: 'endDate',
    progress: 'progress',
    color: 'color',
  },
  timelineRange: { startDate: days.value[0], endDate: days.value[7] },
  initialTimelineWidth: (width) => Math.max(width * 0.36, width - 645),
  zoom: {
    defaultLevelId: 'day-week',
    levels: DEFAULT_TIMELINE_ZOOM_LEVELS.map((level) =>
      level.id === 'day-week'
        ? {
            ...level,
            tickWidth: 76,
            headerRows: level.headerRows.map((row) =>
              row.unit === 'day'
                ? {
                    ...row,
                    formatter: (date: string) =>
                      dayLabel.format(new Date(date)),
                  }
                : row,
            ),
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
    projectLineDate: days.value[statusIndex],
    timeRanges: [
      {
        id: 'close-status-day',
        startDate: days.value[statusIndex],
        endDate: days.value[statusIndex],
        color: 'var(--fr-accent-soft)',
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
    'onUpdate:modelValue': (status: Status) => {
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
      cell.model.type === 'summary'
        ? h(
            'span',
            { class: 'fr-close-phase-count' },
            `${cell.model.phaseDone} of ${cell.model.phaseTotal}`,
          )
        : statusCell(h, cell, extra),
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
    <header class="fr-statement-header">
      <div class="fr-statement-title">
        <h2>July {{ year }} close</h2>
        <span>Working day {{ statusIndex + 1 }} of {{ days.length }}</span>
        <span>{{ done }} of {{ tasks.length }} tasks complete</span>
        <UiProgressBar
          :value="done"
          :max="tasks.length"
          ariaLabel="Close checklist completion"
          className="fr-close-progress"
        />
        <span v-if="late" class="fr-kpi-bad">{{ late }} late</span>
      </div>
    </header>
    <RevoGrid
      :key="year"
      :plugins="plugins"
      :columns="columns"
      :source="rows"
      :gantt.prop="config"
      :theme="dark ? 'darkCompact' : 'compact'"
      :row-size="30"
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
  --gantt-summary-bg: var(--fr-muted);
  --gantt-project-line: var(--fr-accent);
}
.fr-close-workspace .fr-statement-header {
  flex-wrap: wrap;
  min-height: 40px;
}
.fr-close-workspace :deep(.fr-close-progress) {
  width: 84px;
  --rv-progress-bar-fill: var(--fr-accent);
}
.fr-close-workspace :deep(.fr-close-status) {
  max-width: 100%;
  --rv-control-height: 23px;
}
.fr-close-workspace :deep(.fr-close-phase-count) {
  color: var(--fr-muted);
  font-variant-numeric: tabular-nums;
}
</style>
