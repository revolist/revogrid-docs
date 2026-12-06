import { GanttPlugin, type ProjectSnapshot } from '@revolist/gantt';

export async function currentSchedule(
  grid: HTMLRevoGridElement,
): Promise<ProjectSnapshot> {
  const runtime = (await grid.getPlugins()).find(
    (plugin) => plugin instanceof GanttPlugin,
  );
  const project = runtime?.getProjectSnapshot();
  if (!runtime || !project) throw new Error('The project is not ready.');

  // Capture is pure: it does not append a saved baseline to the project.
  // It gives us effective dates and canonical-hour durations after scheduling.
  const capture = runtime.captureBaseline();
  const scheduled = new Map(capture?.tasks.map((task) => [task.taskId, task]));
  return {
    ...project,
    tasks: project.tasks.map((task) => {
      const current = scheduled.get(task.id);
      return current
        ? {
            ...task,
            startDate: current.startDate,
            endDate: current.endDate,
            duration: current.duration,
            progressPercent: current.progressPercent,
          }
        : task;
    }),
  };
}
