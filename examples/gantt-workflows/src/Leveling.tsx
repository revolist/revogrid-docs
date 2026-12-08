import { useMemo, useState } from 'react';
import { createSchedulerEngine, type GanttPluginConfig } from '@revolist/gantt';
import { createLevelingProject } from './projects';
import { ScenarioGrid } from './ScenarioGrid';

export function Leveling({
  theme = 'compact',
  headingLevel = 2,
}: {
  theme?: string;
  headingLevel?: 2 | 3;
} = {}) {
  const Heading = headingLevel === 3 ? 'h3' : 'h2';
  const [auto, setAuto] = useState(false);
  const [protect, setProtect] = useState(false);
  const [resources, setResources] = useState(false);
  const project = useMemo(() => createLevelingProject(protect), [protect]);
  const scheduling = useMemo(
    () => ({
      excludeHolidaysFromDuration: true,
      resourceLeveling: auto ? ('auto' as const) : ('warn' as const),
      resourceLevelingWithinSlack: false,
    }),
    [auto],
  );
  const config = useMemo<Partial<GanttPluginConfig>>(
    () => ({
      scheduling,
      readOnly: true,
      resourcePlanning: {
        enabled: resources,
        loadGranularity: 'day',
        capacityDisplay: 'line',
        overAllocationDisplay: 'highlight',
      },
    }),
    [scheduling, resources],
  );
  const result = useMemo(
    () => createSchedulerEngine().recalculate(project, scheduling),
    [project, scheduling],
  );
  return (
    <section>
      <Heading>One engineer, two tasks</Heading>
      <p>
        Each task requires 100% of Sam's 100% capacity for two working days.
      </p>
      <div className="controls">
        <label>
          <input
            type="checkbox"
            checked={auto}
            onChange={(event) => setAuto(event.target.checked)}
          />{' '}
          Auto-level
        </label>
        <label>
          <input
            type="checkbox"
            checked={protect}
            onChange={(event) => setProtect(event.target.checked)}
          />{' '}
          Protect handover notes
        </label>
        <label>
          <input
            type="checkbox"
            checked={resources}
            onChange={(event) => setResources(event.target.checked)}
          />{' '}
          Show resource load
        </label>
      </div>
      <ScenarioGrid project={project} config={config} theme={theme} />
      <table>
        <thead>
          <tr>
            <th>Task</th>
            <th>Start</th>
            <th>Finish</th>
            <th>Delay (calendar days)</th>
          </tr>
        </thead>
        <tbody>
          {result.tasks.map((task) => (
            <tr key={task.id}>
              <td>{task.name}</td>
              <td>{task.startDate.slice(0, 10)}</td>
              <td>{task.endDate.slice(0, 10)}</td>
              <td>{task.levelingDelayDays ?? 0}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p role="status">
        {
          result.conflicts.filter(
            (item) => item.code === 'resource-overallocation',
          ).length
        }{' '}
        allocation warnings;{' '}
        {
          result.conflicts.filter(
            (item) => item.code === 'resource-leveling-adjustment',
          ).length
        }{' '}
        leveling adjustments.
      </p>
      <p>
        The table calls the same public scheduling engine with the same fixture.
        This local example does not persist the proposal.
      </p>
    </section>
  );
}
