import { useEffect, useMemo, useRef, useState } from 'react';
import { RevoGrid } from '@revolist/react-datagrid';
import {
  EventSchedulerPlugin,
  type EventSchedulerRemoteState,
} from '@revolist/scheduler';
import { bookingConfig } from './remote.ts';

const plugins = [EventSchedulerPlugin];
const emptyColumns: never[] = [];

export function BookingCalendar({
  remoteLesson = false,
}: {
  remoteLesson?: boolean;
}) {
  const grid = useRef<HTMLRevoGridElement>(null);
  const scheduler = useRef<EventSchedulerPlugin | null>(null);
  const faults = useRef({ reject: false, loseResponse: false });
  const [reject, setReject] = useState(false);
  const [loseResponse, setLoseResponse] = useState(false);
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<EventSchedulerRemoteState | null>(null);
  const [activity, setActivity] = useState<string[]>([]);
  const log = (message: string) =>
    setActivity((items) => [message, ...items].slice(0, 8));
  const config = useMemo(
    () =>
      bookingConfig(() => {
        const next = { ...faults.current };
        faults.current = { reject: false, loseResponse: false };
        setReject(false);
        setLoseResponse(false);
        return next;
      }, log),
    [],
  );

  async function connect() {
    const installed = await grid.current?.getPlugins();
    scheduler.current =
      installed?.find(
        (plugin): plugin is EventSchedulerPlugin =>
          plugin instanceof EventSchedulerPlugin,
      ) ?? null;
    setReady(Boolean(scheduler.current));
    if (scheduler.current) setState(scheduler.current.getRemoteState());
  }

  useEffect(() => {
    const element = grid.current;
    if (!element) return;
    const update = () => {
      if (scheduler.current) setState(scheduler.current.getRemoteState());
    };
    const result = (event: Event) => {
      log(event.type.replace('event-scheduler-remote-mutation-', 'Save: '));
      update();
    };
    element.addEventListener('event-scheduler-remote-state-change', update);
    const names = ['pending', 'committed', 'rejected', 'unknown'];
    for (const name of names)
      element.addEventListener(
        `event-scheduler-remote-mutation-${name}`,
        result,
      );
    return () => {
      element.removeEventListener(
        'event-scheduler-remote-state-change',
        update,
      );
      for (const name of names)
        element.removeEventListener(
          `event-scheduler-remote-mutation-${name}`,
          result,
        );
      scheduler.current = null;
    };
  }, []);

  async function recover() {
    for (const requestId of scheduler.current?.getRemoteState()
      .unknownMutationIds ?? [])
      await scheduler.current?.recoverRemoteMutation(requestId);
  }

  function moveWorkshop() {
    try {
      scheduler.current?.editEvent('workshop', {
        startDateTime: '2026-06-08T11:00:00.000Z',
        endDateTime: '2026-06-08T13:00:00.000Z',
      });
    } catch (error) {
      log(error instanceof Error ? error.message : 'Move rejected.');
    }
  }

  return (
    <section>
      <h1>
        {remoteLesson
          ? 'Range loading, rejection and recovery'
          : 'Room and equipment booking'}
      </h1>
      <p>
        All times are UTC. Drag the workshop, resize it, or double-click an
        empty slot. Room A is closed for maintenance from 13:00 to 15:00.
      </p>
      <div className="controls">
        <button disabled={!ready} onClick={moveWorkshop}>
          Move workshop to 11:00
        </button>
        <button
          disabled={!ready}
          onClick={() => void scheduler.current?.refreshVisibleRange()}
        >
          Reload bookings
        </button>
        <button
          disabled={!state?.unknownMutationIds?.length}
          onClick={() => void recover()}
        >
          Recover unknown save
        </button>
        <button
          onClick={async () => {
            await fetch('/api/reset', { method: 'POST' });
            window.location.reload();
          }}
        >
          Reset demo
        </button>
      </div>
      <div className="controls">
        <label>
          <input
            type="checkbox"
            checked={reject}
            onChange={(event) => {
              setReject(event.target.checked);
              faults.current.reject = event.target.checked;
            }}
          />{' '}
          Reject next save
        </label>
        <label>
          <input
            type="checkbox"
            checked={loseResponse}
            onChange={(event) => {
              setLoseResponse(event.target.checked);
              faults.current.loseResponse = event.target.checked;
            }}
          />{' '}
          Commit next save, then lose its response
        </label>
      </div>
      <p role="status">
        Pending: {state?.pendingEventIds.length ?? 0} · Unknown:{' '}
        {state?.unknownMutationIds?.length ?? 0}
        {state?.error ? ` · ${state.error}` : ''}
      </p>
      <RevoGrid
        hideAttribution
        ref={grid}
        className="scheduler"
        theme="material"
        plugins={plugins}
        columns={emptyColumns}
        eventScheduler={config}
        onAftergridinit={() => void connect()}
      />
      <h2>Activity</h2>
      <ol>
        {activity.map((line, index) => (
          <li key={`${index}:${line}`}>{line}</li>
        ))}
      </ol>
      <p>
        The local Node server stores bookings and receipts in SQLite. This demo
        has no login; connect your authenticated tenant and authorization checks
        before deploying it.
      </p>
    </section>
  );
}
