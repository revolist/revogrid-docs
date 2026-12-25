import { defineCustomElements } from '@revolist/revogrid/loader';
import {
  createDataQueryContext,
  createTableLoader,
  PaginationPlugin,
  type TableFilter,
} from '@revolist/revogrid-pro';
import {
  createClient,
  type Session,
  type SupabaseClient,
} from '@supabase/supabase-js';
import {
  connectTasks,
  isUnknownWriteOutcome,
  parseDueDate,
  parseEdit,
  parsePriority,
  parseStatus,
  parseTitle,
  type Task,
  type TaskFields,
} from './data';
import { createDropdownControl } from '@revolist/ui/dropdown/control';
import { renderControl } from '@revolist/ui/control-presentation';
import { applyControlPresentation } from '@revolist/ui/html-controls';
import '@revolist/revogrid-pro/styles.css';
import '@revolist/ui/styles.css';
import './style.css';

applyControlPresentation(document);

const account = document.querySelector<HTMLElement>('#account')!;
const emailDisplay = document.querySelector<HTMLElement>('#email-display')!;
const signOut = document.querySelector<HTMLButtonElement>('#sign-out')!;
const signIn = document.querySelector<HTMLFormElement>('#sign-in')!;
const signInButton = signIn.querySelector<HTMLButtonElement>('button')!;
const authMessage = document.querySelector<HTMLElement>('#auth-message')!;

const workspace = document.querySelector<HTMLElement>('#workspace')!;
const gridHost = document.querySelector<HTMLElement>('#grid')!;
const message = document.querySelector<HTMLElement>('#message')!;
const readError = document.querySelector<HTMLElement>('#read-error')!;
const newTaskButton = document.querySelector<HTMLButtonElement>('#new-task')!;
const createWarning = document.querySelector<HTMLElement>('#create-warning')!;
const reviewCreate = document.querySelector<HTMLButtonElement>('#review-create')!;

const dialog = document.querySelector<HTMLDialogElement>('#record')!;
const recordForm = document.querySelector<HTMLFormElement>('#record-form')!;
const recordFields =
  document.querySelector<HTMLFieldSetElement>('#record-fields')!;
const recordHeading = document.querySelector<HTMLElement>('#record-heading')!;
const recordMessage = document.querySelector<HTMLElement>('#record-message')!;
const closeRecord = document.querySelector<HTMLButtonElement>('#close-record')!;
const deleteTask = document.querySelector<HTMLButtonElement>('#delete-task')!;
const saveTask = document.querySelector<HTMLButtonElement>('#save-task')!;

// #region views
const views = {
  all: [],
  active: [{ column: 'status', operator: 'neq', value: 'done' }],
  priority: [{ column: 'priority', operator: 'eq', value: 1 }],
} satisfies Record<string, TableFilter<keyof Task>[]>;

type View = keyof typeof views;
// #endregion

function errorText(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

function mountWorkspace(
  auth: SupabaseClient,
  url: string,
  apiKey: string,
  userId: string,
) {
  const lifetime = new AbortController();
  const { signal } = lifetime;
  const tasks = connectTasks(auth, url, apiKey, userId);
  message.textContent = '';
  readError.textContent = '';
  // An unknown insert must not be forgotten when its form closes. Keep this
  // account/workspace-local (not a durable exactly-once protocol).
  let uncertainCreate:
    | { title: string; matches?: number; candidateId?: string }
    | undefined;
  function updateCreateWarning() {
    const attempt = uncertainCreate;
    newTaskButton.disabled = !!attempt && attempt.matches === undefined;
    reviewCreate.hidden = !attempt?.candidateId;
    createWarning.textContent = !attempt
      ? ''
      : attempt.matches === undefined
        ? `Write outcome unknown. Refresh to check for “${attempt.title}” before creating another task.`
        : `Write outcome unknown for “${attempt.title}”. Found ${attempt.matches} task(s) with this title across all views. This does not prove which write succeeded. Check your records before creating another task.`;
  }
  updateCreateWarning();
  const view = createDropdownControl<View>(document, {
    value: 'all',
    source: [
      { value: 'all', label: 'All tasks' },
      { value: 'active', label: 'Active tasks' },
      { value: 'priority', label: 'High priority' },
    ],
    config: { ariaLabelledBy: 'view-label' },
    onChange: (value) => {
      if (!Array.isArray(value)) selectView(value);
    },
  });
  const status = createDropdownControl<Task['status']>(document, {
    value: 'todo',
    source: [
      { value: 'todo', label: 'To do' },
      { value: 'in_progress', label: 'In progress' },
      { value: 'done', label: 'Done' },
    ],
    config: {
      ariaLabelledBy: 'status-label',
      portalTarget: dialog,
      topLayer: true,
    },
  });
  const priority = createDropdownControl<number>(document, {
    value: 2,
    source: [
      { value: 1, label: '1 · High' },
      { value: 2, label: '2 · Normal' },
      { value: 3, label: '3 · Low' },
    ],
    config: {
      ariaLabelledBy: 'priority-label',
      portalTarget: dialog,
      topLayer: true,
    },
  });
  document.querySelector('#view')!.replaceChildren(view.element);
  document.querySelector('#status')!.replaceChildren(status.element);
  document.querySelector('#priority')!.replaceChildren(priority.element);

  // #region paging
  const context = createDataQueryContext();
  const source = context.source({
    sourceId: 'supabase-tasks',
    schemaId: 'tasks-v1',
    tenantId: userId,
    authorizationScope: 'owner-tasks',
  });

  const grid = document.createElement('revo-grid');
  grid.setAttribute('aria-label', 'Tasks');
  grid.plugins = [PaginationPlugin];
  grid.columns = [
    { prop: 'title', name: 'Task', size: 260, sortable: true },
    { prop: 'status', name: 'Status', size: 150, sortable: true },
    { prop: 'priority', name: 'Priority', size: 100, sortable: true },
    { prop: 'due_date', name: 'Due date', size: 140, sortable: true },
    {
      prop: 'id',
      name: 'Record',
      size: 100,
      readonly: true,
      cellTemplate: (h, { model }) =>
        renderControl(
          h,
          'button',
          {
            class: 'rv-btn-sm',
            type: 'button',
            'aria-label': `Open ${model.title}`,
            onClick: (event: MouseEvent) => {
              event.stopPropagation();
              void openRecord(model.id);
            },
          },
          'Open',
        ),
    },
  ];

  function selectView(preset: View) {
    readError.textContent = '';
    grid.pagination = {
      itemsPerPage: 25,
      initialPage: 0,
      total: 0,
      loadData: createTableLoader(tasks, { filters: () => views[preset] }),
      query: {
        source,
        resource: `${preset}-tasks`,
        staleTime: 10_000,
        refetchInterval: 15_000,
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
        onStatus: ({ error }) => {
          if (!signal.aborted) {
            readError.textContent = error
              ? errorText(error, 'Could not load tasks.')
              : '';
          }
        },
      },
    };
  }
  // #endregion

  // #region edit
  async function acceptWrite(label: string) {
    if (signal.aborted) return;
    try {
      await source.accepted();
      if (!signal.aborted) message.textContent = label;
    } catch {
      if (!signal.aborted)
        message.textContent = `${label} Use Refresh to reload the grid.`;
    }
  }

  const pending = new Set<string>();

  grid.addEventListener(
    'beforeedit',
    async (event) => {
      event.preventDefault();
      const { model, prop, val } = event.detail;
      const { id } = model as Task;
      if (!id || pending.has(id)) return;
      let changes: ReturnType<typeof parseEdit>;
      try {
        changes = parseEdit(String(prop), val);
      } catch (error) {
        message.textContent = errorText(error, 'Check the task field.');
        return;
      }
      pending.add(id);
      try {
        message.textContent = 'Saving…';
        const saved = await tasks.update(id, changes, { signal });
        if (!saved) {
          if (!signal.aborted)
            message.textContent =
              'Task is unavailable or can no longer be edited.';
          return;
        }
        await acceptWrite('Task saved.');
      } catch (error) {
        if (!signal.aborted)
          message.textContent = isUnknownWriteOutcome(error)
            ? 'Save outcome unknown. Refresh and check the task before retrying.'
            : errorText(error, 'Could not save this task.');
      } finally {
        pending.delete(id);
      }
    },
    { signal },
  );

  grid.addEventListener(
    'beforerangeedit',
    (event) => {
      event.preventDefault();
      message.textContent = 'Edit one cell at a time or open the record form.';
    },
    { signal },
  );
  // #endregion

  let currentId: string | null = null;
  let request = 0;
  let writing = false;

  function setRecordBusy(busy: boolean) {
    recordFields.disabled = busy;
    status.disabled = busy;
    priority.disabled = busy;
    saveTask.disabled = busy;
    deleteTask.disabled = busy;
    closeRecord.disabled = writing;
  }

  function showRecord(id: string | null) {
    request++;
    currentId = id;
    recordForm.reset();
    status.value = 'todo';
    priority.value = 2;
    recordHeading.textContent = id ? 'Task details' : 'New task';
    recordMessage.textContent = '';
    deleteTask.hidden = !id;
    setRecordBusy(Boolean(id));
    dialog.showModal();
  }

  // #region record
  async function openRecord(id: string) {
    if (pending.has(id) || dialog.open || signal.aborted) return;
    showRecord(id);
    const lookup = request;
    recordMessage.textContent = 'Loading task…';
    try {
      const task = await tasks.get(id, { signal });
      if (!task) throw new Error('Task is unavailable.');
      if (signal.aborted || lookup !== request || !dialog.open) return;
      status.value = task.status;
      priority.value = task.priority;
      for (const key of ['title', 'due_date'] as const) {
        const input = recordForm.elements.namedItem(key) as HTMLInputElement;
        input.value = String(task[key] ?? '');
      }
      recordMessage.textContent = '';
      setRecordBusy(false);
    } catch (error) {
      if (!signal.aborted && lookup === request && dialog.open) {
        recordMessage.textContent = errorText(
          error,
          'Could not load this task.',
        );
      }
    }
  }

  function saveRecord(fields: TaskFields) {
    return currentId
      ? tasks.update(currentId, fields, { signal })
      : tasks.insert(fields, { signal });
  }

  async function writeRecord(
    write: () => Promise<Task | null>,
    confirmation: string,
    creationTitle?: string,
  ) {
    writing = true;
    setRecordBusy(true);
    recordMessage.textContent = 'Saving…';
    let unknownOutcome = false;
    try {
      if (!(await write())) {
        if (!signal.aborted)
          recordMessage.textContent =
            'Task is unavailable or can no longer be edited.';
        return;
      }
    } catch (error) {
      unknownOutcome = isUnknownWriteOutcome(error);
      if (!signal.aborted) {
        recordMessage.textContent = unknownOutcome
          ? 'Write outcome unknown. Close this form, refresh and check the task before retrying. Do not submit a duplicate.'
          : errorText(error, 'Could not save this task.');
        if (unknownOutcome) {
          if (creationTitle !== undefined) {
            uncertainCreate = { title: creationTitle };
            updateCreateWarning();
          } else {
            message.textContent =
              'Write outcome unknown. Refresh and check your records before retrying.';
          }
        }
      }
      return;
    } finally {
      writing = false;
      if (!signal.aborted) setRecordBusy(unknownOutcome);
    }
    if (signal.aborted) return;
    dialog.close();
    await acceptWrite(confirmation);
  }
  // #endregion

  recordForm.addEventListener(
    'submit',
    (event) => {
      event.preventDefault();
      if (recordFields.disabled) return;
      const fields = new FormData(recordForm);
      try {
        const task: TaskFields = {
          title: parseTitle(fields.get('title')),
          status: parseStatus(status.value),
          priority: parsePriority(priority.value),
          due_date: parseDueDate(fields.get('due_date')),
        };
        void writeRecord(
          () => saveRecord(task),
          currentId ? 'Task saved.' : 'Task created.',
          currentId ? undefined : task.title,
        );
      } catch (error) {
        recordMessage.textContent = errorText(error, 'Check the task fields.');
      }
    },
    { signal },
  );

  deleteTask.addEventListener(
    'click',
    () => {
      const id = currentId;
      if (id && window.confirm('Delete this task?')) {
        void writeRecord(() => tasks.delete(id, { signal }), 'Task deleted.');
      }
    },
    { signal },
  );

  closeRecord.addEventListener('click', () => dialog.close(), { signal });
  dialog.addEventListener(
    'cancel',
    (event) => {
      if (writing) event.preventDefault();
    },
    { signal },
  );

  newTaskButton.addEventListener(
    'click',
    () => {
      if (uncertainCreate) {
        if (uncertainCreate.matches === undefined) return;
        if (!window.confirm(
          'The previous creation may have succeeded. Have you checked your records and decided to create another task?',
        )) return;
        uncertainCreate = undefined;
        updateCreateWarning();
      }
      showRecord(null);
    },
    { signal },
  );
  reviewCreate.addEventListener(
    'click',
    () => {
      const id = uncertainCreate?.candidateId;
      if (id) void openRecord(id);
    },
    { signal },
  );
  document.querySelector('#refresh')!.addEventListener(
    'click',
    async () => {
      message.textContent = 'Refreshing…';
      const attempt = uncertainCreate;
      if (attempt) {
        uncertainCreate = { title: attempt.title };
        updateCreateWarning();
      }
      const lookupAttempt = uncertainCreate;
      try {
        await source.invalidate();
        if (lookupAttempt && !signal.aborted) {
          // Search the account's whole table, not just the current page or
          // preset. A matching title is a candidate, never proof of identity.
          const candidates = await tasks.list(
            {
              offset: 0,
              limit: 1,
              filters: [
                { column: 'title', operator: 'eq', value: lookupAttempt.title },
              ],
            },
            { signal },
          );
          if (!signal.aborted && uncertainCreate === lookupAttempt) {
            uncertainCreate = {
              ...lookupAttempt,
              matches: candidates.total,
              candidateId:
                candidates.total === 1 ? candidates.data[0]?.id : undefined,
            };
            updateCreateWarning();
          }
        }
        if (!signal.aborted) message.textContent = '';
      } catch (error) {
        if (!signal.aborted)
          message.textContent = errorText(
            error,
            'Could not refresh the workspace.',
          );
      }
    },
    { signal },
  );

  selectView('all');
  workspace.hidden = false;
  gridHost.append(grid);

  // #region realtime
  let refreshTimer: ReturnType<typeof setTimeout>;
  function invalidateFromRealtime() {
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => {
      if (signal.aborted) return;
      void source.invalidate().catch((error: unknown) => {
        if (!signal.aborted)
          readError.textContent = errorText(error, 'Could not refresh tasks.');
      });
    }, 100);
  }

  const channel =
    import.meta.env.VITE_SUPABASE_REALTIME === 'true'
      ? auth
          .channel(`tasks-${userId}`)
          .on(
            'postgres_changes',
            { event: 'INSERT', schema: 'public', table: 'tasks' },
            invalidateFromRealtime,
          )
          .on(
            'postgres_changes',
            { event: 'UPDATE', schema: 'public', table: 'tasks' },
            invalidateFromRealtime,
          )
          .subscribe()
      : undefined;

  return () => {
    lifetime.abort();
    clearTimeout(refreshTimer);
    if (channel) void auth.removeChannel(channel);
    dialog.close();
    workspace.hidden = true;
    grid.remove();
    context.dispose();
    view.destroy();
    status.destroy();
    priority.destroy();
  };
  // #endregion
}

async function start() {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const apiKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (
    !url ||
    !apiKey ||
    url.includes('YOUR_PROJECT') ||
    apiKey.includes('YOUR_KEY')
  ) {
    authMessage.textContent =
      'Set the Supabase project URL and publishable key in .env.local, then restart Vite.';
    return;
  }
  const auth = createClient(url, apiKey);
  await defineCustomElements();
  await customElements.whenDefined('revo-grid');

  let userId: string | undefined;
  let unmount: (() => void) | undefined;

  function syncSession(session: Session | null) {
    const nextUser = session?.user;
    if (nextUser?.id !== userId) {
      unmount?.();
      unmount = undefined;
      if (nextUser) unmount = mountWorkspace(auth, url, apiKey, nextUser.id);
      userId = nextUser?.id;
    }
    signIn.hidden = Boolean(nextUser);
    account.hidden = !nextUser;
    emailDisplay.textContent = nextUser?.email ?? '';
  }

  const {
    data: { subscription },
  } = auth.auth.onAuthStateChange((_event, session) => {
    queueMicrotask(() => {
      try {
        syncSession(session);
      } catch (error) {
        authMessage.textContent = errorText(
          error,
          'Could not open the workspace.',
        );
      }
    });
  });

  signIn.addEventListener('submit', async (event) => {
    event.preventDefault();
    const fields = new FormData(signIn);
    signInButton.disabled = true;
    authMessage.textContent = 'Signing in…';
    try {
      const { error } = await auth.auth.signInWithPassword({
        email: String(fields.get('email')).trim(),
        password: String(fields.get('password')),
      });
      if (error) throw error;
      signIn.reset();
      authMessage.textContent = '';
    } catch (error) {
      authMessage.textContent = errorText(error, 'Could not sign in.');
    } finally {
      signInButton.disabled = false;
    }
  });

  signOut.addEventListener('click', async () => {
    signOut.disabled = true;
    try {
      const { error } = await auth.auth.signOut({ scope: 'local' });
      if (error) throw error;
      authMessage.textContent = '';
    } catch (error) {
      authMessage.textContent = errorText(error, 'Could not sign out.');
    } finally {
      signOut.disabled = false;
    }
  });

  window.addEventListener('pagehide', (event) => {
    if (event.persisted) return;
    subscription.unsubscribe();
    unmount?.();
  });
}

void start().catch((error) => {
  authMessage.textContent = errorText(error, 'Could not start the workspace.');
});
