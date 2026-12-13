import { useEffect, useMemo, useRef, useState } from 'react';
import { RevoGrid } from '@revolist/react-datagrid';
import {
  EventSchedulerPlugin,
  type EventSchedulerConfig,
  type EventSchedulerCoverageResult,
  type EventSchedulerEventEntity,
} from '@revolist/scheduler';
import {
  employees,
  shiftAvailability,
  shiftSeed,
  staffingDemand,
} from '../shared/fixtures.ts';
import { splitDemand } from '../shared/coverage.ts';

const plugins = [EventSchedulerPlugin];
const columns: never[] = [];
const templates = [
  {
    id: 'morning',
    title: 'Morning support',
    durationMinutes: 240,
    type: 'shift',
    status: 'confirmed',
    color: '#2563eb',
  },
];
const config: EventSchedulerConfig = {
  view: 'resourceTimeline',
  weekStartDate: '2026-06-08',
  dateRange: { start: '2026-06-08', end: '2026-06-12' },
  timeZone: 'UTC',
  timeRange: { start: '09:00', end: '17:00' },
  slotMinutes: 240,
  snapMinutes: 30,
  resourceColumnSize: 180,
  timelineColumnSize: 100,
  editable: true,
  allowCreate: true,
  allowMove: true,
  allowResize: true,
  allowMultiResourceAssignment: false,
  conflicts: {
    enabled: true,
    policy: 'mark',
    scope: 'same-resource',
    rules: {
      overlap: 'error',
      'outside-availability': 'error',
      'blocked-time': 'error',
    },
  },
  coverage: {
    enabled: true,
    countEvent: ({ event }) =>
      event.type === 'shift' && event.status === 'confirmed',
  },
};

export function ShiftPlanner() {
  const grid = useRef<HTMLRevoGridElement>(null);
  const scheduler = useRef<EventSchedulerPlugin | null>(null);
  const [events, setEvents] = useState<EventSchedulerEventEntity[]>([
    ...shiftSeed,
  ]);
  const [ready, setReady] = useState(false);
  const [feedback, setFeedback] = useState(
    'Inspect coverage to see Tuesday’s missing afternoon person.',
  );
  const [coverage, setCoverage] = useState<
    readonly EventSchedulerCoverageResult[]
  >([]);
  const requirements = useMemo(
    () => splitDemand(staffingDemand, events),
    [events],
  );

  useEffect(() => {
    const element = grid.current;
    if (!element) return;
    const sync = (event: Event) => {
      const next = (
        event as CustomEvent<{ events: readonly EventSchedulerEventEntity[] }>
      ).detail.events;
      setEvents([...next]);
      setCoverage([]);
    };
    const names = ['created', 'changed', 'deleted'].map(
      (name) => `event-scheduler-event-${name}`,
    );
    for (const name of names) element.addEventListener(name, sync);
    return () => {
      for (const name of names) element.removeEventListener(name, sync);
      scheduler.current = null;
    };
  }, []);

  async function connect() {
    const installed = await grid.current?.getPlugins();
    scheduler.current =
      installed?.find(
        (plugin): plugin is EventSchedulerPlugin =>
          plugin instanceof EventSchedulerPlugin,
      ) ?? null;
    setReady(Boolean(scheduler.current));
  }

  function action(run: () => void) {
    try {
      run();
      setFeedback('Accepted. Inspect coverage again after the grid updates.');
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Shift rejected.');
    }
  }

  return (
    <section>
      <h1>Employee shifts and coverage gaps</h1>
      <p>
        Tuesday needs two support people from 09:00 to 17:00 UTC. Bruno covers
        the day, Clara covers only the morning, and Ana is on leave.
      </p>
      <div className="controls">
        <button
          disabled={!ready}
          onClick={() =>
            action(() => {
              scheduler.current?.editEvent('clara-tue', {
                endDateTime: '2026-06-09T17:00:00.000Z',
              });
            })
          }
        >
          Extend Clara to 17:00
        </button>
        <button
          disabled={!ready}
          onClick={() =>
            action(() => {
              scheduler.current?.createEventFromTemplate({
                templateId: 'morning',
                resourceId: 'ana',
                startDateTime: '2026-06-09T09:00:00.000Z',
              });
            })
          }
        >
          Try Ana during time off
        </button>
        <button
          disabled={!ready}
          onClick={() =>
            action(() => {
              scheduler.current?.createRecurringEvents({
                templateId: 'morning',
                resourceId: 'ana',
                startDateTime: '2026-06-08T09:00:00.000Z',
                recurrence: {
                  frequency: 'weekly',
                  weekdays: [1, 3, 5],
                  count: 3,
                },
                seriesId: 'ana-mornings',
              });
            })
          }
        >
          Add Ana’s Mon/Wed/Fri template
        </button>
        <button
          disabled={!ready}
          onClick={() => {
            setCoverage(
              scheduler.current?.getProjection()?.coverageResults ?? [],
            );
          }}
        >
          Inspect coverage
        </button>
      </div>
      <p role="status">{feedback}</p>
      <RevoGrid
        hideAttribution
        ref={grid}
        className="scheduler"
        theme="material"
        plugins={plugins}
        columns={columns}
        source={events}
        eventScheduler={config}
        eventSchedulerResources={employees}
        eventSchedulerAvailability={shiftAvailability}
        eventSchedulerTemplates={templates}
        eventSchedulerCoverageRequirements={requirements}
        onAftergridinit={() => void connect()}
      />
      {coverage.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Tuesday UTC</th>
              <th>Required</th>
              <th>Assigned</th>
              <th>Missing</th>
            </tr>
          </thead>
          <tbody>
            {coverage.map((row) => (
              <tr key={row.id}>
                <td>
                  {row.startDateTime.slice(11, 16)}–
                  {row.endDateTime.slice(11, 16)}
                </td>
                <td>{row.required}</td>
                <td>{row.assigned}</td>
                <td>{row.missing}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p>
        This planner keeps edits in React memory. Booking/API examples show the
        separate persistence layer.
      </p>
    </section>
  );
}
