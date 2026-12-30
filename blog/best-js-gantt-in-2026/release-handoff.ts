import { defineCustomElements } from '@revolist/revogrid/loader';
import { GanttPlugin, createDefaultTaskTableColumn } from '@revolist/gantt';
import '@revolist/revogrid-pro/styles.css';
import '@revolist/gantt/styles.css';

export function mountReleaseHandoff(host: HTMLElement, dark = false) {
  defineCustomElements();
  const grid = document.createElement('revo-grid');
  grid.hideAttribution = true;
  grid.style.height = '142px';
  grid.theme = dark ? 'darkCompact' : 'compact';
  grid.plugins = [GanttPlugin];
  grid.columns = [{ ...createDefaultTaskTableColumn('name'), size: 150 }];
  grid.gantt = {
    id: 'release',
    name: 'Release plan',
    version: '1',
    currency: 'EUR',
    timeZone: 'UTC',
    primaryCalendarId: 'weekdays',
    updatedAt: '2026-08-03T09:00:00Z',
    timelineRange: { startDate: '2026-08-03', endDate: '2026-08-14' },
    zoom: {
      defaultLevelId: 'days',
      levels: [
        {
          id: 'days',
          tickUnit: 'day',
          tickWidth: 29,
          headerRows: [
            { id: 'month', unit: 'month' },
            { id: 'day', unit: 'day', formatter: (date) => date.slice(8, 10) },
          ],
        },
      ],
    },
  };
  grid.ganttCalendars = [
    {
      id: 'weekdays',
      name: 'Working week',
      timeZone: 'UTC',
      workingDays: [1, 2, 3, 4, 5],
      holidays: [],
      hoursPerDay: 8,
    },
  ];
  grid.source = [
    {
      id: 'review',
      name: 'Review release',
      startDate: '2026-08-03',
      duration: 2,
    },
    {
      id: 'launch',
      name: 'Launch release',
      startDate: '2026-08-05',
      duration: 1,
    },
  ];
  grid.ganttDependencies = [
    {
      id: 'review-to-launch',
      predecessorTaskId: 'review',
      successorTaskId: 'launch',
      type: 'finish-to-start',
      lagDays: 0,
    },
  ];
  host.replaceChildren(grid);
  return grid;
}
