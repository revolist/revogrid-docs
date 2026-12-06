import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { openBookingStore } from '../server/store.ts';
import { createBookingServer } from '../server/http.ts';

const proposed = (
  id: string,
  start = '13:00',
  end = '14:00',
  resourceId = 'room-b',
) => ({
  id,
  resourceId,
  title: 'Booking',
  startDateTime: `2026-06-08T${start}:00.000Z`,
  endDateTime: `2026-06-08T${end}:00.000Z`,
});
const create = (id: string, event = proposed(id)) => ({
  operationId: `create-${id}`,
  resourceId: 'demo-bookings',
  command: { action: 'create', eventId: event.id, event },
});

test('two concurrent HTTP clients cannot commit overlapping room bookings', async () => {
  const store = openBookingStore(':memory:');
  const server = createBookingServer(store);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  assert(address && typeof address !== 'string');
  const url = `http://127.0.0.1:${address.port}/api/commands`;
  try {
    const receipts = await Promise.all(
      ['alice', 'bob'].map(async (id) => {
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(create(id)),
        });
        assert.equal(response.status, 200);
        return response.json();
      }),
    );
    assert.deepEqual(receipts.map((receipt) => receipt.status).sort(), [
      'accepted',
      'rejected',
    ]);
    const rows = store.list('2026-06-08T13:00:00Z', '2026-06-08T14:00:00Z', [
      'room-b',
    ]);
    assert.equal(rows.length, 1);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    store.close();
  }
});

test('half-open intervals allow adjacent bookings and include crossing events in reads', () => {
  const store = openBookingStore(':memory:');
  try {
    assert.equal(
      store.submit(create('adjacent', proposed('adjacent', '12:00', '13:00')))
        .status,
      'accepted',
    );
    assert.equal(
      store.list('2026-06-08T11:30:00Z', '2026-06-08T12:30:00Z', ['room-b'])
        .length,
      2,
    );
    assert.equal(
      store.list('2026-06-08T12:00:00Z', '2026-06-08T13:00:00Z', ['room-b'])
        .length,
      1,
    );
  } finally {
    store.close();
  }
});

test('server independently rejects maintenance, closed hours and unknown resources', () => {
  const store = openBookingStore(':memory:');
  try {
    for (const [id, event] of [
      ['maintenance', proposed('maintenance', '13:00', '14:00', 'room-a')],
      ['closed', proposed('closed', '07:00', '08:00')],
      ['forbidden', proposed('forbidden', '15:00', '16:00', 'unknown')],
    ] as const)
      assert.equal(store.submit(create(id, event)).status, 'rejected');
  } finally {
    store.close();
  }
});

test('stale edits return authoritative data without replacing the accepted booking', () => {
  const store = openBookingStore(':memory:');
  try {
    const event = proposed('interview', '12:00', '13:00');
    const first = {
      operationId: 'edit-1',
      resourceId: 'demo-bookings',
      expectedRevision: '1',
      command: { action: 'edit', eventId: event.id, event },
    };
    assert.equal(store.submit(first).status, 'accepted');
    const stale = store.submit({ ...first, operationId: 'edit-stale' });
    assert.equal(stale.status, 'conflict');
    assert.equal(stale.revision, '2');
    assert.equal(stale.authoritative?.event.startDateTime, event.startDateTime);
  } finally {
    store.close();
  }
});

test('receipts survive reopening the database; identical retries do not write twice', () => {
  const directory = mkdtempSync(join(tmpdir(), 'scheduler-receipts-'));
  const filename = join(directory, 'bookings.sqlite');
  let store = openBookingStore(filename);
  try {
    const command = create('durable');
    const receipt = store.submit(command);
    store.close();
    store = openBookingStore(filename);
    assert.deepEqual(store.recover(command.operationId), receipt);
    assert.deepEqual(store.submit(command), receipt);
    assert.equal(
      store.list('2026-06-08T13:00:00Z', '2026-06-08T14:00:00Z').length,
      1,
    );
    assert.throws(
      () =>
        store.submit({
          ...command,
          command: {
            ...command.command,
            event: { ...command.command.event, title: 'Different payload' },
          },
        }),
      /different payload/,
    );
  } finally {
    store.close();
    rmSync(directory, { recursive: true, force: true });
  }
});

test('a lost HTTP response leaves a committed booking recoverable by receipt', async () => {
  const store = openBookingStore(':memory:');
  const server = createBookingServer(store);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  assert(address && typeof address !== 'string');
  const origin = `http://127.0.0.1:${address.port}`;
  try {
    await assert.rejects(
      fetch(`${origin}/api/commands`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Demo-Lose-Response': 'true',
        },
        body: JSON.stringify(create('lost')),
      }),
    );
    const response = await fetch(`${origin}/api/receipts/create-lost`);
    const receipt = await response.json();
    assert.equal(receipt.status, 'accepted');
    assert.equal(receipt.changes.event.id, 'lost');
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    store.close();
  }
});

test('missing receipts remain unknown, rather than inventing a failed write', () => {
  const store = openBookingStore(':memory:');
  assert.equal(store.recover('not-recorded').status, 'unknown');
  store.close();
});
