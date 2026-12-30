import {
  createSupabaseConnector,
  SupabaseConnectorError,
} from '@revolist/revogrid-pro';
import type { SupabaseClient } from '@supabase/supabase-js';

export type Task = {
  id: string;
  owner_id: string;
  title: string;
  status: 'todo' | 'in_progress' | 'done';
  priority: number;
  due_date: string | null;
};

export type TaskFields = Omit<Task, 'id' | 'owner_id'>;
type NewTask = Pick<TaskFields, 'title'> & Partial<Omit<TaskFields, 'title'>>;
type TaskChanges = Partial<TaskFields>;

// #region connector
export function connectTasks(
  auth: SupabaseClient,
  url: string,
  apiKey: string,
  userId: string,
) {
  const connector = createSupabaseConnector({
    url,
    apiKey,
    async getAccessToken(signal) {
      const { data, error } = await auth.auth.getSession();
      signal?.throwIfAborted();
      if (error) throw error;
      if (data.session?.user.id !== userId)
        throw new Error('Sign in to continue.');
      return data.session.access_token;
    },
  });
  return connector.table<Task, string, NewTask, TaskChanges>({
    table: 'tasks',
    primaryKey: 'id',
  });
}
// #endregion

export function parseTitle(value: unknown): string {
  const title = String(value ?? '').trim();
  if (!title) throw new Error('Enter a task title.');
  return title;
}

export function parseStatus(value: unknown): Task['status'] {
  if (value === 'todo' || value === 'in_progress' || value === 'done')
    return value;
  throw new Error('Enter todo, in_progress or done.');
}

export function parsePriority(value: unknown): number {
  const priority = Number(value);
  if (!Number.isInteger(priority) || priority < 1 || priority > 3) {
    throw new Error('Priority must be 1, 2 or 3.');
  }
  return priority;
}

export function parseDueDate(value: unknown): string | null {
  if (value == null || value === '') return null;
  if (
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !value.startsWith('0000-')
  ) {
    const date = new Date(`${value}T00:00:00Z`);
    if (
      Number.isFinite(date.getTime()) &&
      date.toISOString().slice(0, 10) === value
    )
      return value;
  }
  throw new Error('Enter a valid due date in YYYY-MM-DD format.');
}

export function parseEdit(prop: string, value: unknown): TaskChanges {
  switch (prop) {
    case 'title':
      return { title: parseTitle(value) };
    case 'status':
      return { status: parseStatus(value) };
    case 'priority':
      return { priority: parsePriority(value) };
    case 'due_date':
      return { due_date: parseDueDate(value) };
    default:
      throw new Error('This field is read-only.');
  }
}

// An HTTP response rejecting the request is different from a lost response.
// A timeout/transport error or server failure can follow a committed write.
export function isUnknownWriteOutcome(error: unknown): boolean {
  return (
    !(error instanceof SupabaseConnectorError) ||
    ![400, 401, 403, 404, 409, 422, 429].includes(error.status)
  );
}
