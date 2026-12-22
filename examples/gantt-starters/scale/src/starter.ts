import { defineCustomElements } from '@revolist/revogrid/loader';
import { GanttPlugin, createDefaultTaskTableColumn } from '@revolist/gantt';
import {
  createGanttBigDataSet,
  ganttBigDataCalendars,
  ganttBigDataConfig,
} from './fixture';
import '@revolist/revogrid-pro/styles.css';
import '@revolist/gantt/styles.css';
import './style.css';

export function mount(root: HTMLElement) {
  defineCustomElements();
  const { tasks, dependencies } = createGanttBigDataSet();
  const grid = document.createElement('revo-grid');
  grid.hideAttribution = true;
  grid.plugins = [GanttPlugin];
  grid.columns = [{ ...createDefaultTaskTableColumn('name'), size: 130 }];
  grid.gantt = {
    ...ganttBigDataConfig,
    initialTimelineWidth: (width) => width - 130,
  };
  grid.ganttDependencies = dependencies;
  grid.ganttCalendars = ganttBigDataCalendars;
  grid.source = tasks;

  const theme = () => {
    grid.theme = document.documentElement.classList.contains('dark')
      ? 'darkCompact'
      : 'compact';
  };
  theme();
  const observer = new MutationObserver(theme);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  });

  const panel = document.createElement('section');
  panel.className = 'scale-example';
  const controls = document.createElement('div');
  const summary = document.createElement('strong');
  summary.textContent =
    tasks.length.toLocaleString('en-US') +
    ' tasks · ' +
    dependencies.length.toLocaleString('en-US') +
    ' links';
  controls.append(summary);
  for (const index of [0, Math.floor(tasks.length / 2) - 1, tasks.length - 1]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = tasks[index].name;
    button.addEventListener('click', async () => {
      await grid.scrollToRow(index);
      const gantt = (await grid.getPlugins()).find(
        (plugin) => plugin instanceof GanttPlugin,
      );
      await gantt?.scrollToTimelineDate(tasks[index].startDate, 0.2);
    });
    controls.append(button);
  }
  panel.append(controls, grid);
  root.replaceChildren(panel);
  return () => {
    observer.disconnect();
    panel.remove();
  };
}
