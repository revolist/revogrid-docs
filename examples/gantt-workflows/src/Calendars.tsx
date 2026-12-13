import { memo, useEffect, useMemo, useRef, useState } from 'react';
import {
  GanttPlugin,
  GanttCalendarEditorPlugin,
  type GanttPluginConfig,
} from '@revolist/gantt';
import { Badge, Button } from '@revolist/ui/react';
import '@revolist/ui/styles.css';
import { createCalendarProject, withTuesdayHoliday } from './projects';
import { ScenarioGrid } from './ScenarioGrid';
import './calendar-task-details.css';

// The grid owns calendar edits after mounting. Rendering status text must not
// reapply the initial calendar collection through the React wrapper.
const CalendarGrid = memo(ScenarioGrid);
const plugins = [GanttPlugin, GanttCalendarEditorPlugin];
const formatDateTime = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'UTC',
});
const formatDay = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});
const config: Partial<GanttPluginConfig> = {
  timelineRange: { startDate: '2026-07-13', endDate: '2026-07-19' },
  weekStartsOn: 1,
  zoom: {
    defaultLevelId: 'workweek',
    levels: [
      {
        id: 'workweek',
        tickUnit: 'day',
        tickWidth: 92,
        headerRows: [
          {
            id: 'day',
            unit: 'day',
            formatter: (date) => formatDay.format(new Date(date)),
          },
        ],
      },
    ],
  },
  visuals: { taskLabelPlacement: 'outside' },
  scheduling: { excludeHolidaysFromDuration: true },
  dateFormats: {
    timeZone: 'UTC',
    table: {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    },
  },
};

const articleConfig: Partial<GanttPluginConfig> = {
  ...config,
  initialCollapsedPane: 'table',
};

export function Calendars({
  theme = 'compact',
  embedded = false,
}: { theme?: HTMLRevoGridElement['theme']; embedded?: boolean } = {}) {
  const Heading = embedded ? 'h3' : 'h2';
  const gridRef = useRef<HTMLRevoGridElement>(null);
  const project = useMemo(createCalendarProject, []);
  const task = project.tasks[0];
  const [message, setMessage] = useState('');
  const [finish, setFinish] = useState(task.endDate);
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    let active = true;
    async function readFinish() {
      const installed = await grid?.getPlugins();
      const gantt = installed?.find((plugin) => plugin instanceof GanttPlugin);
      const review = gantt
        ?.getScheduledTasks()
        .find((task) => task.id === 'support-review');
      if (active && review) setFinish(review.endDate);
    }
    void readFinish();
    grid.addEventListener('gridedit', readFinish);
    return () => {
      active = false;
      grid.removeEventListener('gridedit', readFinish);
    };
  }, []);
  useEffect(() => {
    if (gridRef.current) gridRef.current.theme = theme;
  }, [theme]);

  async function editCalendars() {
    try {
      const installed = await gridRef.current?.getPlugins();
      const editor = installed?.find(
        (plugin) => plugin instanceof GanttCalendarEditorPlugin,
      );
      if (!editor) throw new Error('Calendar editor is not ready.');
      editor.open({
        selectedCalendarId: 'support',
        referenceDate: '2026-07-13',
      });
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Cannot open calendar editor.',
      );
    }
  }

  async function addHoliday() {
    try {
      const installed = await gridRef.current?.getPlugins();
      const gantt = installed?.find((plugin) => plugin instanceof GanttPlugin);
      const current = gantt?.getProjectSnapshot();
      if (!gantt || !current) throw new Error('Gantt is not ready.');
      const accepted = gantt.setCalendars(
        withTuesdayHoliday(current.calendars),
      );
      setMessage(accepted ? '' : 'The calendar change was rejected.');
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Cannot update calendars.',
      );
    }
  }

  return (
    <section>
      <Heading>Support review</Heading>
      <dl className="calendar-task-details">
        <div>
          <dt>Duration</dt>
          <dd>{task.duration} working hours</dd>
        </div>
        <div>
          <dt>Starts</dt>
          <dd>
            <time dateTime={task.startDate}>
              {formatDateTime.format(new Date(task.startDate))} UTC
            </time>
          </dd>
        </div>
      </dl>
      <div className="calendar-controls">
        <Button type="button" onClick={editCalendars}>
          Edit working calendars
        </Button>
        <Button type="button" variant="primary" onClick={addHoliday}>
          Close Tuesday July 14
        </Button>
      </div>
      <p className="calendar-finish" role="status">
        <Badge variant="neutral">
          Scheduled finish{' '}
          <strong>{formatDateTime.format(new Date(finish))} UTC</strong>
        </Badge>
        {message && <small>{message}</small>}
      </p>
      <div className="calendar-project-view">
        <CalendarGrid
          gridRef={gridRef}
          project={project}
          config={embedded ? articleConfig : config}
          plugins={plugins}
        />
      </div>
    </section>
  );
}
