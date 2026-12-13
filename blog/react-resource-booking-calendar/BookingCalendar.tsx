import { useEffect, useRef, useState } from 'react';
import { withBase } from 'vitepress';
import { RevoGrid } from '@revolist/react-datagrid';
import { Alert, Badge, Button, ToolbarGroup } from '@revolist/ui/react';
import {
  EventSchedulerPlugin,
  type EventSchedulerEventChangedDetail,
  type EventSchedulerEventEntity,
} from '@revolist/scheduler';
import {
  bookingAvailability,
  bookingResources,
  bookingSeed,
} from '../../examples/scheduler-workflows/shared/fixtures';
import { createBookingConfig } from './bookingConfig';
import '@revolist/revogrid-pro/styles.css';
import '@revolist/scheduler/styles.css';
import '@revolist/ui/styles.css';
import './bookingCalendar.css';

const plugins = [EventSchedulerPlugin];
const resourceNames = new Map(
  bookingResources.map((resource) => [resource.id, resource.name]),
);
const time = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC',
  hour: '2-digit',
  minute: '2-digit',
});

function initialBookings(): EventSchedulerEventEntity[] {
  return bookingSeed.map((booking) => ({ ...booking }));
}

function interval(event: EventSchedulerEventEntity) {
  return `${time.format(new Date(event.startDateTime))}–${time.format(new Date(event.endDateTime))}`;
}

type Notice = { blocked: boolean; message: string };

export function BookingCalendar({ dark }: { dark: boolean }) {
  const gridRef = useRef<HTMLRevoGridElement>(null);
  const schedulerRef = useRef<EventSchedulerPlugin | null>(null);
  const [bookings, setBookings] = useState(initialBookings);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [notice, setNotice] = useState<Notice>({
    blocked: false,
    message: 'Loading the booking calendar…',
  });

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    let active = true;

    function accepted(detail: EventSchedulerEventChangedDetail) {
      if (!active) return;
      setBookings(detail.events.map((event) => ({ ...event })));
      setNotice({
        blocked: false,
        message: `Accepted: ${detail.event.title ?? 'Booking'}, ${interval(detail.event)} UTC.`,
      });
    }

    async function connect(element: HTMLRevoGridElement) {
      try {
        await element.componentOnReady();
        const installed = await element.getPlugins();
        if (!active) return;
        const scheduler = installed.find(
          (plugin): plugin is EventSchedulerPlugin =>
            plugin instanceof EventSchedulerPlugin,
        );
        if (!scheduler) throw new Error('The Scheduler could not start.');

        element.eventSchedulerResources = bookingResources.map((resource) => ({
          ...resource,
          avatarUrl: withBase(
            `/blog/react-resource-booking-calendar/${resource.id}.webp`,
          ),
        }));
        element.eventSchedulerAvailability = bookingAvailability.map(
          (entry) => ({
            ...entry,
          }),
        );
        element.eventScheduler = createBookingConfig(accepted);
        schedulerRef.current = scheduler;
        setReady(true);
        setNotice({
          blocked: false,
          message:
            'Ready. Try a booking change, or drag an event in the timeline.',
        });
      } catch (error) {
        if (!active) return;
        setLoadError(
          error instanceof Error
            ? error.message
            : 'The calendar could not load.',
        );
      }
    }

    void connect(grid);
    return () => {
      active = false;
      schedulerRef.current = null;
    };
  }, []);

  function run(action: (scheduler: EventSchedulerPlugin) => void) {
    const scheduler = schedulerRef.current;
    if (!scheduler) return;
    try {
      action(scheduler);
    } catch (error) {
      setNotice({
        blocked: true,
        message: `Not changed: ${error instanceof Error ? error.message : 'This booking conflicts with the schedule.'}`,
      });
    }
  }

  function reset() {
    if (!gridRef.current || !schedulerRef.current) return;
    const events = initialBookings();
    schedulerRef.current.clearSelectedEvents();
    setBookings(events);
    setNotice({
      blocked: false,
      message: 'The original bookings are restored.',
    });
  }

  function moveWorkshop(resourceId: string, start: string, end: string) {
    run((scheduler) => {
      scheduler.editEvent('workshop', {
        resourceId,
        startDateTime: `2026-06-08T${start}:00.000Z`,
        endDateTime: `2026-06-08T${end}:00.000Z`,
      });
    });
  }

  function bookRoomB() {
    run((scheduler) => {
      scheduler.createEvent({
        id: 'follow-up',
        resourceId: 'room-b',
        title: 'Follow-up meeting',
        startDateTime: '2026-06-08T12:00:00.000Z',
        endDateTime: '2026-06-08T13:00:00.000Z',
      });
    });
  }

  const adjacentBookingExists = bookings.some(
    (event) => event.id === 'follow-up',
  );

  return (
    <div className="booking-demo">
      <header className="booking-demo__header">
        <div className="booking-demo__heading">
          <h3>Room and equipment booking</h3>
          <Badge variant="neutral">Mon, 8 Jun 2026 · UTC</Badge>
        </div>
        <p>Open 08:00–18:00. Room A maintenance: 13:00–15:00.</p>
      </header>
      <ToolbarGroup
        className="booking-demo__controls"
        label="Try booking changes"
      >
        <Button
          type="button"
          variant="primary"
          disabled={!ready}
          onClick={() => moveWorkshop('room-a', '11:00', '13:00')}
        >
          Move workshop to 11:00
        </Button>
        <Button
          type="button"
          disabled={!ready}
          onClick={() => moveWorkshop('room-a', '13:00', '15:00')}
        >
          Try maintenance at 13:00
        </Button>
        <Button
          type="button"
          disabled={!ready}
          onClick={() => moveWorkshop('room-b', '11:30', '13:30')}
        >
          Try an overlap in Room B
        </Button>
        <Button
          type="button"
          disabled={!ready || adjacentBookingExists}
          onClick={bookRoomB}
        >
          Book Room B at 12:00
        </Button>
        <Button type="button" variant="ghost" disabled={!ready} onClick={reset}>
          Reset example
        </Button>
      </ToolbarGroup>
      <Alert
        className="booking-demo__notice"
        tone={loadError ? 'danger' : notice.blocked ? 'warning' : 'neutral'}
        description={
          loadError
            ? `${loadError} Reload the page to try again.`
            : notice.message
        }
      />
      <div className="blog-demo-grid-frame booking-demo__timeline-frame">
        <RevoGrid
          ref={gridRef}
          hideAttribution
          className="booking-demo__timeline"
          style={{ height: 248, minHeight: 0, width: '100%' }}
          theme={dark ? 'darkCompact' : 'compact'}
          plugins={plugins}
          source={bookings}
        />
      </div>
      <p className="booking-demo__hint">
        Drag or resize a booking, or double-click it to edit. Scroll the
        timeline horizontally to reach later times.
      </p>
      <div className="booking-demo__table-wrap">
        <table className="booking-demo__bookings">
          <caption>Current bookings · UTC</caption>
          <thead>
            <tr>
              <th scope="col">Booking</th>
              <th scope="col">Resource</th>
              <th scope="col">Time</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((event) => (
              <tr key={event.id}>
                <td>{event.title ?? 'Booking'}</td>
                <td>
                  {resourceNames.get(String(event.resourceId)) ?? 'Unassigned'}
                </td>
                <td>{interval(event)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="booking-demo__hint">
        Changes stay in this example. Reset restores the original two bookings.
      </p>
    </div>
  );
}
