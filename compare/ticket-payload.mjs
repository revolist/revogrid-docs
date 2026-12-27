export const sizes = [2500, 10000, 25000];

export function tickets(count, shape) {
  const queues = ['Access', 'Billing', 'Orders'];
  const totals = new Map();
  const data = Array.from({ length: count }, (_, i) => {
    const Queue = queues[i % queues.length];
    const Minutes = 5 + (i % 11);
    totals.set(Queue, (totals.get(Queue) ?? 0) + Minutes);
    const ticket = { Ticket: 'T' + (100001 + i), Queue, Minutes };
    if (shape === 'full') {
      ticket.Note =
        'Customer requested an update. Agent checked the account and confirmed the next step.';
    }
    return ticket;
  });
  return shape === 'summary'
    ? Array.from(totals, ([Queue, Minutes]) => ({ Queue, Minutes }))
    : data;
}

export function bytes(data) {
  return new TextEncoder().encode(JSON.stringify(data)).length;
}

export async function pivotTickets(source) {
  const { createPivotController } = await import('@revolist/pivot/headless');
  const controller = createPivotController({
    source,
    report: {
      kind: 'revogrid:pivot.report',
      version: 1,
      aggregationSemantics: 'local',
      fields: ['Queue', 'Minutes'].map((id) => ({ id, sourceProp: id })),
      rows: ['Queue'],
      columns: [],
      filters: [],
      measures: [
        { id: 'time', fieldId: 'Minutes', aggregator: 'sum', label: 'Minutes' },
      ],
      totals: { grandTotal: true },
    },
  });
  try {
    const outcome = await controller.refresh();
    if (outcome.status !== 'committed') throw new Error('Refresh failed');
    const {
      source: rows,
      pinnedBottomSource,
      columns,
    } = controller.getSnapshot().view.model;
    const value = columns
      .flatMap((c) => c.children ?? [c])
      .find((c) => c.name === 'Minutes');
    const result = [...rows, ...pinnedBottomSource].map((row) => ({
      queue: row.Queue || 'Total',
      minutes: row[value.prop],
    }));
    if (
      result.length !== 4 ||
      result.some((row) => !Number.isFinite(row.minutes))
    ) {
      throw new Error('Incomplete report');
    }
    return result;
  } finally {
    controller.dispose();
  }
}

// These generated IDs, queue names and integer minutes never contain CSV delimiters.
export function ticketCsv(rows) {
  return (
    'Ticket,Queue,Minutes\r\n' +
    rows
      .map(({ Ticket, Queue, Minutes }) => `${Ticket},${Queue},${Minutes}\r\n`)
      .join('')
  );
}
