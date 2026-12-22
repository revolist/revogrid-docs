<script setup lang="ts">
import {
  defineAsyncComponent,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
} from 'vue';
import { Badge, Button, Dialog, TextInput } from '@revolist/ui/vue';
import type { PlanningWorkspaceInput } from '@revogrid-demos/pro-advanced-planning/src/composables/usePlanningWorkspace';
import type {
  PlanningTask,
  PlanningView,
} from '@revogrid-demos/pro-advanced-planning/src/data/types';
import {
  getOwnerAvatar,
  getOwnerAvatarIndex,
  planningPeople,
} from '@revogrid-demos/pro-advanced-planning/src/data/fixtures';
import { workflowBadges } from '@revogrid-demos/pro-advanced-planning/src/data/palette';
import '@revolist/ui/styles.css';
import '@revolist/revogrid-pro/styles.css';
import '@revolist/kanban/styles.css';
import '@revolist/gantt/styles.css';
import '@revolist/scheduler/styles.css';
import '@revogrid-demos/composables/demo-palette.scss';
import '@revogrid-demos/composables/demo-shell.scss';

const PlanningViews = defineAsyncComponent(
  () => import('@revogrid-demos/pro-advanced-planning/src/planning.vue'),
);

type Status = 'todo' | 'in_progress' | 'done';
type SupabaseTask = {
  id: number;
  title: string;
  status: Status;
  priority: number;
  due_date: string;
};
const statusMap = {
  todo: 'not-started',
  in_progress: 'in-progress',
  done: 'done',
} as const;

const launchTasks: [string, Status, number, string][] = [
  ['Finalize launch messaging', 'in_progress', 1, '2027-01-21'],
  ['Publish launch landing page', 'todo', 1, '2027-01-29'],
  ['Review signup flow', 'in_progress', 2, '2027-01-23'],
  ['Set up activation tracking', 'done', 2, '2027-01-19'],
  ['Draft release announcement', 'todo', 1, '2027-01-26'],
  ['Prepare customer FAQ', 'in_progress', 2, '2027-01-27'],
  ['Write onboarding checklist', 'done', 3, '2027-01-20'],
  ['Test billing changes', 'todo', 1, '2027-01-28'],
  ['Record product walkthrough', 'todo', 2, '2027-01-30'],
  ['Confirm support coverage', 'in_progress', 2, '2027-01-29'],
  ['Schedule launch review', 'done', 3, '2027-01-16'],
  ['Compile early customer feedback', 'todo', 3, '2027-02-03'],
];

function fallbackTasks(): SupabaseTask[] {
  return launchTasks.map(([title, status, priority, due_date], index) => ({
    id: index + 1,
    title,
    status,
    priority,
    due_date,
  }));
}

function toPlanningTask(
  row: SupabaseTask,
  index: number,
  id = `supabase-${row.id}`,
): PlanningTask {
  const owner = planningPeople[index % 5].id;
  const workflowStatus = statusMap[row.status];
  return {
    id,
    name: row.title,
    workflowStatus,
    color: workflowBadges[workflowStatus].color,
    priority: row.priority,
    owner,
    ownerAvatar: getOwnerAvatar(owner),
    ownerAvatarIndex: getOwnerAvatarIndex(owner),
    startDate: `${row.due_date}T09:00:00.000Z`,
    endDate: `${row.due_date}T10:00:00.000Z`,
    duration: 1,
    durationUnit: 'hour',
    durationIsElapsed: true,
    type: 'task',
    parentId: null,
    percentDone:
      row.status === 'done' ? 100 : row.status === 'in_progress' ? 50 : 0,
    order: index,
    projectId: 'customer-portal',
    budget: 0,
    activityAt: `${row.due_date}T09:00:00.000Z`,
  };
}

type Workspace = {
  addTask: (task: PlanningTask) => void;
  refreshSeed: (tasks: readonly PlanningTask[]) => void;
  selectPlanningView: (view: PlanningView) => void;
  applyActiveTasksPreset: () => void;
};

const workspace = ref<Workspace>();
const initialWorkspace = shallowRef<PlanningWorkspaceInput>();
const connection = ref<'loading' | 'live' | 'offline'>('loading');
const dialogOpen = ref(false);
const title = ref('');
const dueDate = ref('');
const notice = ref('');
let localId = 0;
const lifetime = new AbortController();
onBeforeUnmount(() => lifetime.abort());
onMounted(refreshTasks);

function acceptSeed(rows: SupabaseTask[]) {
  const dates = rows.map((row) => row.due_date).sort();
  const start = dates[0] ?? '2027-01-16';
  const end = dates.at(-1) ?? start;
  const seed = {
    tasks: rows.map((row, index) => toPlanningTask(row, index)),
    dateRange: { start, end },
  };
  if (!initialWorkspace.value) initialWorkspace.value = seed;
  else workspace.value?.refreshSeed(seed.tasks);
}

async function refreshTasks() {
  connection.value = 'loading';
  try {
    const { createSupabaseConnector } = await import('@revolist/revogrid-pro');
    lifetime.signal.throwIfAborted();
    const source = createSupabaseConnector({
      url: 'https://qqkoavyfodrjkbzryzgz.supabase.co',
      // The public anon role has SELECT access to the sample table.
      apiKey: 'sb_publishable_BEt1HMQC5xkpcC7JfU6J9Q_ZoAtn0eT',
    }).table<SupabaseTask, number>({
      table: 'demo_launch_tasks',
      primaryKey: 'id',
    });
    const data: SupabaseTask[] = [];
    let total: number;
    do {
      const result = await source.list(
        { offset: data.length, limit: 50 },
        { signal: lifetime.signal },
      );
      data.push(...result.data);
      total = result.total;
    } while (data.length < total);
    if (lifetime.signal.aborted) return;
    acceptSeed(data);
    connection.value = 'live';
  } catch {
    if (lifetime.signal.aborted) return;
    if (!initialWorkspace.value) acceptSeed(fallbackTasks());
    connection.value = 'offline';
  }
}

function openTaskForm() {
  title.value = '';
  dueDate.value = initialWorkspace.value?.dateRange.start ?? '';
  dialogOpen.value = true;
}

function addTask() {
  const name = title.value.trim();
  if (!name || !workspace.value) return;
  const task = toPlanningTask(
    {
      id: 0,
      title: name,
      status: 'todo',
      priority: 2,
      due_date: dueDate.value,
    },
    0,
    `local-${++localId}`,
  );
  workspace.value.addTask(task);
  notice.value = `Added “${name}” in this tab.`;
  dialogOpen.value = false;
}

function explore(view: PlanningView) {
  workspace.value?.selectPlanningView(view);
}

defineExpose({ explore });
</script>

<template>
  <section
    class="demo-shell supabase-workspace"
    aria-label="Projects task workspace"
  >
    <header class="demo-shell__heading workspace-header">
      <div class="workspace-identity">
        <strong>Product launch</strong>
        <span role="status">
          <Badge>{{
            connection === 'live'
              ? 'Live Supabase'
              : connection === 'loading'
                ? 'Connecting…'
                : 'Offline preview'
          }}</Badge>
        </span>
      </div>
      <div class="workspace-actions">
        <Button
          size="compact"
          :disabled="connection === 'loading'"
          :on-click="refreshTasks"
        >
          Refresh from Supabase
        </Button>
        <Button
          variant="primary"
          size="compact"
          :disabled="!workspace"
          :on-click="openTaskForm"
        >
          New task
        </Button>
      </div>
    </header>

    <ClientOnly>
      <div v-if="initialWorkspace" class="demo-shell__body workspace-view">
        <PlanningViews ref="workspace" :initial-workspace="initialWorkspace" />
      </div>
      <Dialog
        :open="dialogOpen"
        title="New local task"
        close-label="Close task form"
        :on-close="() => (dialogOpen = false)"
      >
        <form class="workspace-form" @submit.prevent="addTask">
          <label
            >Task title <TextInput v-model="title" required maxlength="100"
          /></label>
          <label>
            Scheduled day
            <TextInput
              v-model="dueDate"
              type="date"
              required
              :min="initialWorkspace?.dateRange.start"
              :max="initialWorkspace?.dateRange.end"
            />
          </label>
          <Button type="submit" variant="primary" :disabled="!title.trim()"
            >Create task</Button
          >
        </form>
      </Dialog>
    </ClientOnly>

    <span v-if="notice" class="workspace-notice" role="status">{{
      notice
    }}</span>
  </section>
</template>

<style scoped>
.supabase-workspace,
.workspace-form,
.workspace-form label {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 8px;
}

.supabase-workspace {
  padding: 4px;
  background: var(--demo-palette-hex-f1f1f1, #f1f1f1);
}

.workspace-view {
  min-width: 0;
  background: var(--rv-ui-surface, var(--vp-c-bg));
  height: clamp(480px, 70vh, 640px);
}

.workspace-header,
.workspace-identity,
.workspace-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.workspace-header {
  justify-content: space-between;
}

.workspace-identity {
  min-width: 0;
  font-size: 15px;
}

.workspace-view
  :deep(.event-scheduler-event--calendar .event-scheduler-event__title) {
  align-self: stretch;
  min-inline-size: 0;
  text-align: start;
}

.workspace-notice {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
</style>
