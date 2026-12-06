import type {
  EventSchedulerConfig,
  EventSchedulerRemoteCommandReceipt,
} from '@revolist/scheduler';

type Faults = { reject: boolean; loseResponse: boolean };

async function json<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  if (!response.ok) throw new Error(`Request failed (${response.status}).`);
  return response.json() as Promise<T>;
}

export function bookingConfig(
  consumeFaults: () => Faults,
  log: (message: string) => void,
): EventSchedulerConfig {
  return {
    view: 'resourceTimeline',
    weekStartDate: '2026-06-08',
    dateRange: { start: '2026-06-08', end: '2026-06-08' },
    timeZone: 'UTC',
    timeRange: { start: '07:00', end: '19:00' },
    slotMinutes: 30,
    snapMinutes: 30,
    resourceColumnSize: 180,
    timelineColumnSize: 44,
    editable: true,
    allowCreate: true,
    allowMove: true,
    allowResize: true,
    allowDelete: false,
    allowMultiResourceAssignment: false,
    selection: { clipboard: false, bulkActions: false },
    conflicts: {
      enabled: true,
      scope: 'same-resource',
      policy: 'mark',
      rules: {
        overlap: 'error',
        'outside-availability': 'error',
        'blocked-time': 'error',
        'invalid-duration': 'error',
      },
    },
    nonWorkingTime: {
      enabled: true,
      workingDays: [1, 2, 3, 4, 5],
      workingHours: { start: '08:00', end: '18:00' },
    },
    remote: {
      enabled: true,
      mode: 'remote',
      optimistic: true,
      rollbackOnError: true,
      refreshPolicy: 'changed-range',
      query: { retry: 0, refetchOnWindowFocus: false },
      async loadEvents({ startDateTime, endDateTime, resourceIds, signal }) {
        if (!startDateTime || !endDateTime)
          throw new Error('Missing range bounds.');
        const params = new URLSearchParams({
          start: startDateTime,
          end: endDateTime,
        });
        for (const id of resourceIds ?? [])
          params.append('resource', String(id));
        log(`Load ${startDateTime} → ${endDateTime}`);
        return json(`/api/events?${params}`, { signal });
      },
      loadResources: ({ signal }) => json('/api/resources', { signal }),
      loadAvailability: ({ signal }) => json('/api/availability', { signal }),
      commands: {
        resourceId: 'demo-bookings',
        getExpectedRevision: ({ previousEvent }) =>
          previousEvent?.metadata?.revision as string | undefined,
        async submit(envelope, { signal }) {
          const faults = consumeFaults();
          const { action, eventId, event } = envelope.command;
          // Keep the HTTP body small. The endpoint does not accept a replacement
          // schedule or trust browser-supplied previous events/conflict checks.
          const wire = { ...envelope, command: { action, eventId, event } };
          return json<EventSchedulerRemoteCommandReceipt>('/api/commands', {
            method: 'POST',
            signal,
            headers: {
              'Content-Type': 'application/json',
              'X-Demo-Reject': String(faults.reject),
              'X-Demo-Lose-Response': String(faults.loseResponse),
            },
            body: JSON.stringify(wire),
          });
        },
        recover: (envelope, { signal }) =>
          json<EventSchedulerRemoteCommandReceipt>(
            `/api/receipts/${encodeURIComponent(envelope.operationId)}`,
            { signal },
          ),
      },
    },
  };
}
