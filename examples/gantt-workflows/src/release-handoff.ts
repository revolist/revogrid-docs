import { defineCustomElements } from '@revolist/revogrid/loader';
import { GanttPlugin, createDefaultTaskTableColumn } from '@revolist/gantt';
import '@revolist/revogrid-pro/styles.css';
import '@revolist/gantt/styles.css';

defineCustomElements();
const grid = document.createElement('revo-grid');
grid.hideAttribution = true;
grid.style.height = '360px';
grid.plugins = [GanttPlugin];
grid.columns = [createDefaultTaskTableColumn('name')];
grid.gantt = {
  id: 'release',
  name: 'Release plan',
  version: '1',
  currency: 'EUR',
  timeZone: 'UTC',
  primaryCalendarId: 'weekdays',
  updatedAt: '2026-08-03T09:00:00Z',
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
    endDate: '2026-08-04',
  },
  {
    id: 'launch',
    name: 'Launch release',
    startDate: '2026-08-05',
    endDate: '2026-08-05',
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
document.body.append(grid);
