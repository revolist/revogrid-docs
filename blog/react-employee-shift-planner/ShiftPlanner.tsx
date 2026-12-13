import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { RevoGrid } from '@revolist/react-datagrid';
import { Dropdown } from '@revolist/ui/react';
import {
  createEventSchedulerProjection,
  EventSchedulerPlugin,
  type EventSchedulerConfig,
  type EventSchedulerEventEntity,
} from '@revolist/scheduler';
import ava from '@revogrid-demos/pro-advanced-planning/src/assets/avatars/ava.webp';
import leo from '@revogrid-demos/pro-advanced-planning/src/assets/avatars/leo.webp';
import maya from '@revogrid-demos/pro-advanced-planning/src/assets/avatars/maya.webp';
import {
  employees,
  shiftAvailability,
  shiftSeed,
  staffingDemand,
} from '../../examples/scheduler-workflows/shared/fixtures';
import { splitDemand } from '../../examples/scheduler-workflows/shared/coverage';
import '@revolist/revogrid-pro/styles.css';
import '@revolist/scheduler/styles.css';
import '@revolist/ui/styles.css';
import './planner.css';

const plugins = [EventSchedulerPlugin];
const portraits: Record<string, string> = { ana: ava, bruno: leo, clara: maya };
const staff = employees.map((employee) => ({
  ...employee,
  avatarUrl: portraits[employee.id],
}));
const finishOptions = ['12:30', '13:00', '15:00', '17:00'].map((time) => ({
  value: time,
  label: time,
}));
const config: EventSchedulerConfig = {
  view: 'resourceTimeline',
  weekStartDate: '2026-06-08',
  dateRange: { start: '2026-06-09', end: '2026-06-09' },
  timeZone: 'UTC',
  locale: 'en-GB',
  labels: { resourceColumn: 'Staff' },
  resourceMetaFormatter: (employee) =>
    employee.id === 'ana' ? 'On leave' : 'Support',
  timeRange: { start: '09:00', end: '17:00' },
  slotMinutes: 120,
  snapMinutes: 30,
  timelineHeaderRows: [{ id: 'time', unit: 'time' }],
  resourcePanel: false,
  rowSize: 48,
  currentTimeMarker: false,
  editable: true,
  allowMove: false,
  allowResize: false,
  allowCreate: false,
  allowDelete: false,
  eventEditor: false,
  conflicts: {
    enabled: true,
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

export function ShiftPlanner({ dark }: { dark: boolean }) {
  const grid = useRef<HTMLRevoGridElement>(null);
  const finishLabelId = useId();
  const theme = dark ? 'dark' : 'light';
  const [finish, setFinish] = useState('13:00');
  const [failed, setFailed] = useState(false);
  const events = useMemo<EventSchedulerEventEntity[]>(
    () =>
      shiftSeed.map((shift) => ({
        ...shift,
        color: shift.resourceId === 'bruno' ? '#256d77' : '#365bb4',
        title: shift.resourceId === 'bruno' ? 'Until 17:00' : 'To ' + finish,
        endDateTime:
          shift.resourceId === 'clara'
            ? '2026-06-09T' + finish + ':00.000Z'
            : shift.endDateTime,
      })),
    [finish],
  );
  const intervals = useMemo(
    () => splitDemand(staffingDemand, events),
    [events],
  );
  const coverage = useMemo(
    () =>
      createEventSchedulerProjection(
        config,
        events,
        staff,
        [],
        shiftAvailability,
        intervals,
      ).coverageResults,
    [events, intervals],
  );

  useEffect(() => {
    const element = grid.current;
    if (!element) return;
    let active = true;
    let observer: ResizeObserver | undefined;
    async function connect(element: HTMLRevoGridElement) {
      await element.componentOnReady();
      await element.getPlugins();
      if (!active) return;
      element.eventSchedulerResources = staff;
      element.eventSchedulerAvailability = shiftAvailability;
      function sizeTimeline(width: number) {
        const compact = width < 540;
        const resourceColumnSize = compact ? 96 : 146;
        const slots = compact ? 2 : 4;
        const slotMinutes = compact ? 240 : 120;
        const timelineColumnSize = Math.floor(
          (width - resourceColumnSize - 2) / slots,
        );
        element.eventScheduler = {
          ...config,
          slotMinutes,
          resourceColumnSize,
          timelineColumnSize,
          // Preserve half-hour finishes even on a two-column phone timeline.
          eventProperties: ({ duration }) => ({
            style: {
              width: (duration / slotMinutes) * timelineColumnSize + 'px',
            },
          }),
        };
      }
      let lastWidth = element.clientWidth;
      sizeTimeline(lastWidth);
      observer = new ResizeObserver(() => {
        if (element.clientWidth === lastWidth) return;
        lastWidth = element.clientWidth;
        sizeTimeline(lastWidth);
      });
      observer.observe(element);
    }
    void connect(element).catch(() => {
      if (active) setFailed(true);
    });
    return () => {
      active = false;
      observer?.disconnect();
    };
  }, []);
  return (
    <div className="staffing-board" data-theme={theme}>
      <div className="staffing-board__header">
        <div>
          <strong>Tuesday support roster</strong>
          <small>9 June 2026 · UTC</small>
        </div>
        <div className="staffing-board__finish">
          <span id={finishLabelId}>Clara’s finish time</span>
          <Dropdown
            className="rv-select"
            source={finishOptions}
            value={finish}
            config={{ ariaLabelledBy: finishLabelId, theme }}
            onChange={(value) => {
              if (typeof value === 'string') setFinish(value);
            }}
          />
        </div>
      </div>
      {failed && (
        <p role="alert">
          The timeline could not load. The staffing counts below still update.
        </p>
      )}
      <div className="blog-demo-grid-frame staffing-board__frame">
        <RevoGrid
          ref={grid}
          className="staffing-board__grid"
          theme={dark ? 'darkCompact' : 'compact'}
          plugins={plugins}
          source={events}
        />
        <div
          className="staffing-board__coverage"
          aria-label="Staffing coverage"
          aria-live="polite"
          aria-atomic="true"
        >
          {coverage.map((row) => (
            <div
              className={
                'staffing-board__interval' +
                (row.missing ? ' staffing-board__interval--short' : '')
              }
              key={row.id}
            >
              <strong>
                {row.startDateTime.slice(11, 16)}–
                {row.endDateTime.slice(11, 16)}
              </strong>
              <span>
                {row.assigned} of {row.required} on shift
              </span>
              <b>{row.missing ? row.missing + ' short' : 'Covered'}</b>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
