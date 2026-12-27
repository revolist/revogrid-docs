export type Definition = {
  version: 1;
  group: 'team' | 'channel';
  metric: 'tickets' | 'late';
  priority: 'all' | 'high' | 'normal';
};

export const initial: Definition = {
  version: 1,
  group: 'team',
  metric: 'late',
  priority: 'high',
};

export type Ticket = {
  id: string;
  team: string;
  channel: string;
  priority: 'high' | 'normal';
  late: boolean;
};

export const tickets: Ticket[] = [
  { id: 'T1', team: 'Billing', channel: 'Chat', priority: 'high', late: true },
  {
    id: 'T2',
    team: 'Billing',
    channel: 'Email',
    priority: 'high',
    late: false,
  },
  { id: 'T3', team: 'Returns', channel: 'Email', priority: 'high', late: true },
  {
    id: 'T4',
    team: 'Returns',
    channel: 'Email',
    priority: 'normal',
    late: true,
  },
  {
    id: 'T5',
    team: 'Billing',
    channel: 'Chat',
    priority: 'normal',
    late: true,
  },
];
export const incoming: Ticket = {
  id: 'T6',
  team: 'Returns',
  channel: 'Chat',
  priority: 'high',
  late: true,
};

export function readDefinition(text: string): Definition {
  let value;
  try {
    value = JSON.parse(text);
  } catch {
    throw new Error('Invalid JSON. Check the quotes and braces.');
  }
  if (!value || value.version !== 1)
    throw new Error('Expected report version 1.');
  const { group, metric, priority } = value;
  if (group !== 'team' && group !== 'channel')
    throw new Error('Choose team or channel.');
  if (metric !== 'tickets' && metric !== 'late')
    throw new Error('Choose tickets or late.');
  if (!['all', 'high', 'normal'].includes(priority)) {
    throw new Error('Unknown priority. Choose high, normal or all explicitly.');
  }
  if (Object.keys(value).length !== 4)
    throw new Error(
      'Unexpected field. Check the definition before running it.',
    );
  return { version: 1, group, metric, priority };
}

export function summarize(source: Ticket[], definition: Definition) {
  const groups = new Map<string, number>();
  for (const ticket of source) {
    if (
      definition.priority !== 'all' &&
      ticket.priority !== definition.priority
    )
      continue;
    const label = ticket[definition.group];
    const value = definition.metric === 'tickets' || ticket.late ? 1 : 0;
    groups.set(label, (groups.get(label) ?? 0) + value);
  }
  return Array.from(groups, ([label, count]) => ({ label, count }));
}
