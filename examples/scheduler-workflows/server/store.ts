import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import {
  bookingAvailability,
  bookingResources,
  bookingSeed,
  type Booking,
} from '../shared/fixtures.ts';

type EventInput = Omit<Booking, 'metadata'>;
type WireCommand = {
  operationId: string;
  resourceId: string;
  expectedRevision?: string;
  command: { action: string; eventId: string | null; event: unknown };
};
type Receipt = {
  operationId: string;
  status: 'accepted' | 'rejected' | 'conflict' | 'unknown';
  revision?: string;
  message?: string;
  changes?: { event: Booking };
  authoritative?: { event: Booking };
};
type StoredRow = {
  id: string;
  resource_id: string;
  title: string;
  start_ms: number;
  end_ms: number;
  revision: number;
};

function record(input: unknown): Record<string, unknown> {
  if (!input || typeof input !== 'object' || Array.isArray(input))
    throw new Error('Expected an object.');
  return input as Record<string, unknown>;
}

function text(value: unknown, name: string, limit = 120): string {
  if (typeof value !== 'string' || !value.trim() || value.length > limit)
    throw new Error(`Invalid ${name}.`);
  return value;
}

function eventInput(input: unknown): EventInput {
  const value = record(input);
  if (value.resourceIds || value.assignmentIds)
    throw new Error('This endpoint accepts one resource per booking.');
  const start = Date.parse(text(value.startDateTime, 'startDateTime'));
  const end = Date.parse(text(value.endDateTime, 'endDateTime'));
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start)
    throw new Error('The end must be after the start.');
  if (end - start > 10 * 60 * 60 * 1000)
    throw new Error('Bookings must fit within one opening day.');
  return {
    id: text(value.id, 'event id'),
    resourceId: text(value.resourceId, 'resource id'),
    title: text(value.title, 'title'),
    startDateTime: new Date(start).toISOString(),
    endDateTime: new Date(end).toISOString(),
  };
}

function envelopeInput(input: unknown): WireCommand {
  const value = record(input);
  const command = record(value.command);
  const operationId = text(value.operationId, 'operation id');
  if (value.resourceId !== 'demo-bookings')
    throw new Error('Unknown schedule.');
  if (
    value.expectedRevision !== undefined &&
    typeof value.expectedRevision !== 'string'
  )
    throw new Error('Invalid expected revision.');
  return {
    operationId,
    resourceId: 'demo-bookings',
    expectedRevision: value.expectedRevision as string | undefined,
    command: {
      action: text(command.action, 'action'),
      eventId:
        command.eventId === null ? null : text(command.eventId, 'event id'),
      event: command.event,
    },
  };
}

function toBooking(row: StoredRow): Booking {
  return {
    id: row.id,
    resourceId: row.resource_id,
    title: row.title,
    startDateTime: new Date(row.start_ms).toISOString(),
    endDateTime: new Date(row.end_ms).toISOString(),
    metadata: { revision: String(row.revision) },
  };
}

function assertBookingWindow(event: EventInput): void {
  if (!bookingResources.some((resource) => resource.id === event.resourceId))
    throw new Error('Unknown or forbidden resource.');
  const start = Date.parse(event.startDateTime);
  const end = Date.parse(event.endDateTime);
  const working = bookingAvailability.some(
    (window) =>
      window.kind === 'working' &&
      Date.parse(window.startDateTime) <= start &&
      Date.parse(window.endDateTime) >= end,
  );
  if (!working) throw new Error('Outside opening hours for this demo week.');
  const blocked = bookingAvailability.some(
    (window) =>
      window.kind === 'blocked' &&
      ('resourceId' in window
        ? window.resourceId === event.resourceId
        : true) &&
      start < Date.parse(window.endDateTime) &&
      end > Date.parse(window.startDateTime),
  );
  if (blocked) throw new Error('The resource is unavailable for maintenance.');
}

export function openBookingStore(filename = resolve('.data/bookings.sqlite')) {
  if (filename !== ':memory:')
    mkdirSync(dirname(filename), { recursive: true });
  const db = new DatabaseSync(filename);
  db.exec(`
    PRAGMA journal_mode=WAL;
    PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      resource_id TEXT NOT NULL,
      title TEXT NOT NULL,
      start_ms INTEGER NOT NULL,
      end_ms INTEGER NOT NULL CHECK (end_ms > start_ms),
      revision INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS booking_range
      ON bookings(resource_id, start_ms, end_ms);
    CREATE TABLE IF NOT EXISTS receipts (
      operation_id TEXT PRIMARY KEY,
      payload TEXT NOT NULL,
      receipt TEXT NOT NULL
    );
  `);

  const write = db.prepare(`
    INSERT INTO bookings VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      resource_id = excluded.resource_id, title = excluded.title,
      start_ms = excluded.start_ms, end_ms = excluded.end_ms,
      revision = excluded.revision
  `);
  const find = (id: string) =>
    db.prepare('SELECT * FROM bookings WHERE id = ?').get(id) as
      StoredRow | undefined;

  function reset(): void {
    db.exec('BEGIN IMMEDIATE');
    try {
      db.exec('DELETE FROM receipts; DELETE FROM bookings;');
      for (const event of bookingSeed) {
        write.run(
          event.id,
          event.resourceId,
          event.title,
          Date.parse(event.startDateTime),
          Date.parse(event.endDateTime),
          1,
        );
      }
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }
  if (!db.prepare('SELECT id FROM bookings LIMIT 1').get()) reset();

  function list(
    start: string,
    end: string,
    resourceIds: readonly string[] = [],
  ) {
    const startMs = Date.parse(start);
    const endMs = Date.parse(end);
    if (
      !Number.isFinite(startMs) ||
      !Number.isFinite(endMs) ||
      endMs <= startMs ||
      endMs - startMs > 31 * 86400000
    )
      throw new Error('Request a valid range of at most 31 days.');
    const allowed = new Set(bookingResources.map((resource) => resource.id));
    if (resourceIds.some((id) => !allowed.has(id)))
      throw new Error('Unknown or forbidden resource.');
    const resources = resourceIds.length ? resourceIds : [...allowed];
    const placeholders = resources.map(() => '?').join(',');
    const rows = db
      .prepare(
        `
      SELECT * FROM bookings
      WHERE start_ms < ? AND end_ms > ?
        AND resource_id IN (${placeholders})
      ORDER BY start_ms, id
    `,
      )
      .all(endMs, startMs, ...resources) as StoredRow[];
    return rows.map(toBooking);
  }

  function submit(input: unknown, reject = false): Receipt {
    const envelope = envelopeInput(input);
    const payload = JSON.stringify(envelope);
    db.exec('BEGIN IMMEDIATE');
    try {
      const saved = db
        .prepare('SELECT payload, receipt FROM receipts WHERE operation_id = ?')
        .get(envelope.operationId) as
        { payload: string; receipt: string } | undefined;
      if (saved) {
        if (saved.payload !== payload)
          throw new Error('Operation ID reused with a different payload.');
        db.exec('COMMIT');
        return JSON.parse(saved.receipt) as Receipt;
      }
      let receipt: Receipt;
      try {
        if (reject)
          throw new Error('This save was rejected by the demo server.');
        if (
          !['create', 'edit', 'move', 'resize'].includes(
            envelope.command.action,
          )
        )
          throw new Error(
            'This endpoint accepts single-event create/edit/move/resize only.',
          );
        const event = eventInput(envelope.command.event);
        if (
          envelope.command.eventId !== null &&
          envelope.command.eventId !== event.id
        )
          throw new Error('Event ID mismatch.');
        assertBookingWindow(event);
        const previous = find(event.id);
        const creating = envelope.command.action === 'create';
        if (!creating && !previous)
          throw new Error('The booking no longer exists.');
        if (
          (creating && previous) ||
          (!creating &&
            String(previous!.revision) !== envelope.expectedRevision)
        ) {
          receipt = {
            operationId: envelope.operationId,
            status: 'conflict',
            revision: String(previous!.revision),
            message:
              'The booking changed. Reload and review before trying again.',
            authoritative: { event: toBooking(previous!) },
          };
        } else {
          // The write lock covers the overlap check AND insertion. A second
          // connection cannot check the old schedule and commit a conflicting row.
          const overlap = db
            .prepare(
              `
            SELECT id FROM bookings
            WHERE resource_id = ? AND id <> ?
              AND start_ms < ? AND end_ms > ? LIMIT 1
          `,
            )
            .get(
              event.resourceId,
              event.id,
              Date.parse(event.endDateTime),
              Date.parse(event.startDateTime),
            );
          if (overlap)
            throw new Error('Another booking already occupies this resource.');
          const revision = (previous?.revision ?? 0) + 1;
          write.run(
            event.id,
            event.resourceId,
            event.title,
            Date.parse(event.startDateTime),
            Date.parse(event.endDateTime),
            revision,
          );
          receipt = {
            operationId: envelope.operationId,
            status: 'accepted',
            revision: String(revision),
            changes: { event: toBooking(find(event.id)!) },
          };
        }
      } catch (error) {
        receipt = {
          operationId: envelope.operationId,
          status: 'rejected',
          message: error instanceof Error ? error.message : 'Invalid booking.',
        };
      }
      db.prepare('INSERT INTO receipts VALUES (?, ?, ?)').run(
        envelope.operationId,
        payload,
        JSON.stringify(receipt),
      );
      db.exec('COMMIT');
      return receipt;
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }

  function recover(operationId: string): Receipt {
    const row = db
      .prepare('SELECT receipt FROM receipts WHERE operation_id = ?')
      .get(operationId) as { receipt: string } | undefined;
    return row
      ? (JSON.parse(row.receipt) as Receipt)
      : {
          operationId,
          status: 'unknown',
          message: 'No durable receipt is available yet.',
        };
  }

  return { list, submit, recover, reset, close: () => db.close() };
}

export type BookingStore = ReturnType<typeof openBookingStore>;
