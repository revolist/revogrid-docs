import { useMemo, useRef, useState } from 'react';
import {
  GanttPlugin,
  GanttCalendarEditorPlugin,
  type GanttPluginConfig,
} from '@revolist/gantt';
import { createCalendarProject, withTuesdayHoliday } from './projects';
import { ScenarioGrid } from './ScenarioGrid';

const plugins = [GanttPlugin, GanttCalendarEditorPlugin];
const config: Partial<GanttPluginConfig> = {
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

export function Calendars() {
  const gridRef = useRef<HTMLRevoGridElement>(null);
  const project = useMemo(createCalendarProject, []);
  const [message, setMessage] = useState(
    'Expected initial finish: Tuesday July 14 at 11:00 UTC.',
  );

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
      setMessage(
        accepted
          ? 'Holiday applied. Expected finish: Wednesday July 15 at 11:00 UTC.'
          : 'Calendar change was rejected. The current schedule is unchanged.',
      );
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Cannot update calendars.',
      );
    }
  }

  return (
    <section>
      <h2>Seven working hours across a split shift</h2>
      <p>
        Monday contributes five hours (10–12 and 13–16). The last two hours fall
        on the next working morning.
      </p>
      <div className="controls">
        <button onClick={editCalendars}>Edit working calendars</button>
        <button onClick={addHoliday}>Close Tuesday July 14</button>
      </div>
      <p role="status">{message}</p>
      <ScenarioGrid
        gridRef={gridRef}
        project={project}
        config={config}
        plugins={plugins}
      />
    </section>
  );
}
