<script setup lang="ts">
import { Dropdown } from '@revolist/ui/vue';
import { useData } from 'vitepress';
import '@revolist/ui/styles.css';
import { computed, onMounted, onUnmounted, ref, useId, watch } from 'vue';
import type { TableConnector, TableQuery } from '@revolist/revogrid-pro';

type Task = {
  id: string;
  title: string;
  status: 'todo' | 'in_progress' | 'done';
  due_date: string;
};

type RequestPreview = {
  method: string;
  path: string;
  params: [string, string][];
  body: string;
};

const filter = { column: 'status', operator: 'neq', value: 'done' } as const;
const sort = { column: 'due_date', direction: 'asc' } as const;
const query = {
  offset: 6,
  limit: 6,
  filters: [filter],
  sort: [sort],
} as const satisfies TableQuery<keyof Task>;
const task = {
  id: '00000000-0000-4000-8000-000000000007',
  title: 'Review launch checklist',
  status: 'in_progress',
  due_date: '2027-01-15',
} as const satisfies Task;
const newTask = { title: 'Review release notes', status: 'todo' } as const;
const changes = { status: 'done' } as const;

const operations = {
  list: {
    label: 'List active tasks',
    snippet: `await tasks.list({
  offset: ${query.offset},
  limit: ${query.limit},
  filters: [{
    column: '${filter.column}',
    operator: '${filter.operator}',
    value: '${filter.value}',
  }],
  sort: [{ column: '${sort.column}', direction: '${sort.direction}' }],
})`,
    run: (tasks: TableConnector<Task, string>) => tasks.list(query),
  },
  get: {
    label: 'Get a task',
    snippet: `await tasks.get(\n  '${task.id}',\n)`,
    run: (tasks: TableConnector<Task, string>) => tasks.get(task.id),
  },
  insert: {
    label: 'Add a task',
    snippet: `await tasks.insert({
  title: '${newTask.title}',
  status: '${newTask.status}',
})`,
    run: (tasks: TableConnector<Task, string>) => tasks.insert(newTask),
  },
  update: {
    label: 'Update a task',
    snippet: `await tasks.update(\n  '${task.id}',\n  { status: '${changes.status}' },\n)`,
    run: (tasks: TableConnector<Task, string>) =>
      tasks.update(task.id, changes),
  },
  delete: {
    label: 'Delete a task',
    snippet: `await tasks.delete(\n  '${task.id}',\n)`,
    run: (tasks: TableConnector<Task, string>) => tasks.delete(task.id),
  },
};

type Operation = keyof typeof operations;
const host = ref<HTMLElement>();
const { isDark } = useData();
const operationLabelId = useId();
const dropdownConfig = computed(() => ({
  ariaLabelledBy: operationLabelId,
  theme: isDark.value ? ('dark' as const) : ('light' as const),
}));
const operationOptions = Object.entries(operations).map(
  ([value, { label }]) => ({ value, label }),
);

function selectOperation(value: unknown) {
  if (typeof value !== 'string' || !Object.hasOwn(operations, value)) return;
  selected.value = value as Operation;
  visible.value = true;
}
const selected = ref<Operation>('list');
const preview = ref<RequestPreview>();
const notice = ref('Choose an operation to preview its request.');
let observer: IntersectionObserver | undefined;

function mockResponse(operation: Operation) {
  const mockId = (id: number) =>
    `00000000-0000-4000-8000-${String(id).padStart(12, '0')}`;
  if (operation === 'list') {
    const rows = Array.from({ length: query.limit }, (_, index) => ({
      ...task,
      id: mockId(query.offset + index + 1),
    }));
    return Response.json(rows, { headers: { 'Content-Range': '6-11/16' } });
  }
  const row =
    operation === 'insert' ? { ...task, ...newTask, id: mockId(17) } : task;
  return Response.json([operation === 'update' ? { ...row, ...changes } : row]);
}

async function inspect(
  operation: Operation,
  onCleanup: (fn: () => void) => void,
) {
  let current = true;
  onCleanup(() => {
    current = false;
  });
  preview.value = undefined;
  notice.value = 'Generating request…';
  try {
    const { createSupabaseConnector } = await import('@revolist/revogrid-pro');
    let captured: RequestPreview | undefined;
    const tasks = createSupabaseConnector({
      url: 'https://example.invalid',
      apiKey: 'example-key',
      fetch: async (input, init) => {
        const request = new Request(input, init);
        const url = new URL(request.url);
        const body = await request.text();
        captured = {
          method: request.method,
          path: decodeURIComponent(url.pathname),
          params: [...url.searchParams],
          body: body ? JSON.stringify(JSON.parse(body), null, 2) : '',
        };
        return mockResponse(operation);
      },
    }).table<Task, string>({ table: 'tasks', primaryKey: 'id' });
    await operations[operation].run(tasks);
    if (current) preview.value = captured;
  } catch {
    if (current) notice.value = 'The request preview could not load.';
  }
}

const visible = ref(false);
watch([visible, selected], ([isVisible, operation], _, onCleanup) => {
  if (isVisible) void inspect(operation, onCleanup);
});

onMounted(() => {
  if (!host.value || typeof IntersectionObserver === 'undefined') {
    visible.value = true;
    return;
  }
  observer = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) return;
    visible.value = true;
    observer?.disconnect();
  });
  observer.observe(host.value);
});
onUnmounted(() => observer?.disconnect());
</script>

<template>
  <section
    ref="host"
    class="request-inspector"
    aria-label="Supabase request inspector"
  >
    <header class="inspector-toolbar">
      <div>
        <strong>Supabase request inspector</strong>
        <p>Requests are simulated locally.</p>
      </div>
      <div class="inspector-operation">
        <span :id="operationLabelId">Task operation</span>
        <Dropdown
          :source="operationOptions"
          :value="selected"
          :config="dropdownConfig"
          @update:model-value="selectOperation"
        />
      </div>
    </header>
    <div class="inspector-panels">
      <div class="inspector-panel">
        <strong>TypeScript call</strong>
        <pre><code>{{ operations[selected].snippet }}</code></pre>
      </div>
      <div class="inspector-panel" aria-live="polite" aria-atomic="true">
        <strong>Generated request</strong>
        <template v-if="preview">
          <p class="inspector-endpoint">
            <span class="inspector-method">{{ preview.method }}</span>
            <code>{{ preview.path }}</code>
          </p>
          <dl
            v-if="preview.params.length"
            class="inspector-query"
            aria-label="Decoded query parameters"
          >
            <div v-for="[key, value] in preview.params" :key="key">
              <dt>{{ key }}</dt>
              <dd>{{ value }}</dd>
            </div>
          </dl>
          <pre v-if="preview.body"><code>{{ preview.body }}</code></pre>
        </template>
        <p v-else class="inspector-notice">{{ notice }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.request-inspector {
  margin: 24px 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}

.inspector-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: 12px;
  padding: 16px;
}

.inspector-toolbar p,
.inspector-notice {
  margin: 2px 0 0;
  color: var(--vp-c-text-2);
  font-size: 13px;
  line-height: 1.5;
}

.inspector-operation {
  display: grid;
  gap: 4px;
  color: var(--vp-c-text-2);
  font-size: 12px;
  font-weight: 600;
  line-height: 1.4;
}

.inspector-panels {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
  gap: 1px;
  border-top: 1px solid var(--vp-c-divider);
  background: var(--vp-c-divider);
}

.inspector-panel {
  min-width: 0;
  padding: 14px 16px;
  background: var(--vp-c-bg);
}

.inspector-panel > strong {
  font-size: 13px;
}

.inspector-panel pre {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  margin: 10px 0 0;
  padding: 10px 12px;
  overflow: auto;
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
}

.inspector-panel pre code,
.inspector-endpoint code {
  padding: 0;
  background: transparent;
  color: var(--vp-c-text-1);
  font-size: 12px;
  line-height: 1.5;
}

.inspector-endpoint {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 8px 0;
}

.inspector-method {
  padding: 2px 6px;
  border-radius: 4px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font: 700 11px/1.5 var(--vp-font-family-mono);
}

.inspector-query {
  display: grid;
  gap: 4px;
  margin: 0;
  font: 12px/1.5 var(--vp-font-family-mono);
}

.inspector-query div {
  display: grid;
  grid-template-columns: 58px minmax(0, 1fr);
  gap: 8px;
}

.inspector-query dt {
  color: var(--vp-c-text-2);
}

.inspector-query dd {
  margin: 0;
  overflow-wrap: anywhere;
}
</style>
