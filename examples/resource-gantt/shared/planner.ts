import { createDefaultTaskTableColumn, GanttPlugin } from '@revolist/gantt';
import type { GanttPluginConfig, ProjectSnapshot } from '@revolist/gantt';
import { parseIsoDate, type ISODateString } from '@revolist/ui/dates';
import { applyControlPresentation } from '@revolist/ui/html-controls';
import '@revolist/ui/styles.css';
import '@revolist/gantt/styles.css';
import '@revolist/revogrid-pro/styles.css';
import {
  atlasStart,
  buildSchedule,
  initialPlan,
  labs,
  utilizationCsv,
  type Period,
} from './model';
import { SegmentedSwitch } from '@revolist/ui/segmented-switch/index';
import { renderPreactInto } from '@revolist/ui/preact-mount';
import { workloadData } from './report';
import './planner.css';

export type GridData = Pick<
  HTMLRevoGridElement,
  'columns' | 'source' | 'plugins' | 'theme' | 'hideAttribution'
> &
  Partial<
    Pick<HTMLRevoGridElement, 'rowSize' | 'readonly'> & {
      gantt: GanttPluginConfig;
      ganttResources: ProjectSnapshot['resources'];
      ganttAssignments: ProjectSnapshot['assignments'];
      ganttCalendars: ProjectSnapshot['calendars'];
      ganttDependencies: ProjectSnapshot['dependencies'];
      ganttBaselines: ProjectSnapshot['baselines'];
    }
  >;

const columns = [{ ...createDefaultTaskTableColumn('name'), size: 170 }];
const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});
const displayDate = (date: string) => dateFormatter.format(parseIsoDate(date));

export function mountPlanner(
  root: HTMLElement,
  mountGrid: (host: HTMLElement, data: GridData) => () => void,
): () => void {
  let plan = { ...initialPlan };
  let view: 'resources' | 'tasks' = 'resources';
  let period: Period = 'day';
  const baseline = buildSchedule(initialPlan);
  let current = baseline;
  let unmountReport: (() => void) | undefined;
  let unmountGrid: (() => void) | undefined;

  root.classList.add('resource-planner');
  root.innerHTML = `
    <div class="rp-summary" aria-live="polite">
      <div><span>Northstar finish</span><strong data-finish></strong></div>
      <div><span>Peak lab utilization</span><strong data-peak></strong></div>
      <div><span>Overloaded workdays</span><strong data-overload></strong></div>
    </div>
    <div class="rp-toolbar">
      <label class="rp-auto"><input type="checkbox" data-auto> Auto-level</label>
      <button type="button" class="rv-btn-secondary rv-btn-sm" data-action="move">Move to Oct 5</button>
      <button type="button" class="rv-btn-secondary rv-btn-sm" data-action="reassign">Reassign to Lab B</button>
      <button type="button" class="rv-btn-secondary rv-btn-sm" data-action="reset">Reset</button>
    </div>
    <div class="rp-option-row">
      <span aria-hidden="true">Schedule view</span>
      <div class="rp-switch-frame" data-view-switch></div>
    </div>
    <p class="rp-status" role="status"></p>
    <div class="rp-grid blog-demo-grid-frame"></div>
    <div class="rp-toolbar rp-report">
      <strong>Workload report</strong>
      <button type="button" class="rv-btn-secondary rv-btn-sm" data-action="download">Download CSV</button>
    </div>
    <div class="rp-option-row">
      <span aria-hidden="true">Period</span>
      <div class="rp-switch-frame" data-period-switch></div>
    </div>
    <p class="rp-hint">Booked / available hours · 8 hours per weekday.</p>
    <div class="rp-move">
      <label>Northstar start <select data-start></select></label>
      <label>Lab <select data-lab><option value="lab-a">Lab A</option><option value="lab-b">Lab B</option></select></label>
      <button type="button" class="rv-btn-secondary rv-btn-sm" data-action="apply">Apply</button>
    </div>
    <div class="rp-option-row rp-drop-hint">
      <span class="rp-drag" draggable="true">Drag Northstar</span>
      <span>to a day below.</span>
    </div>
    <div class="rp-workload blog-demo-grid-frame" role="region" aria-label="Lab workload"></div>
  `;

  root
    .querySelectorAll('.rp-toolbar, .rp-move')
    .forEach(applyControlPresentation);

  const gridHost = root.querySelector<HTMLElement>('.rp-grid')!;
  const finish = root.querySelector<HTMLElement>('[data-finish]')!;
  const peak = root.querySelector<HTMLElement>('[data-peak]')!;
  const overload = root.querySelector<HTMLElement>('[data-overload]')!;
  const status = root.querySelector<HTMLElement>('.rp-status')!;
  const auto = root.querySelector<HTMLInputElement>('[data-auto]')!;
  const start = root.querySelector<HTMLSelectElement>('[data-start]')!;
  const lab = root.querySelector<HTMLSelectElement>('[data-lab]')!;
  const drag = root.querySelector<HTMLElement>('.rp-drag')!;
  const dropHint = root.querySelector<HTMLElement>('.rp-drop-hint')!;
  const workload = root.querySelector<HTMLElement>('.rp-workload')!;
  const preference = matchMedia('(prefers-color-scheme: dark)');

  function theme() {
    const html = document.documentElement;
    return html.classList.contains('dark') ||
      (html.dataset.starter === 'true' && preference.matches)
      ? 'darkCompact'
      : 'compact';
  }

  function renderGrid() {
    const { project, scheduling, lastDay } = current;
    const selectedTheme = theme();
    root.dataset.theme = selectedTheme;
    unmountGrid?.();
    unmountGrid = mountGrid(gridHost, {
      columns,
      plugins: [GanttPlugin],
      source: project.tasks.map((task) => ({
        ...task,
        percentDone: task.progressPercent,
      })),
      theme: selectedTheme,
      hideAttribution: true,
      gantt: {
        ...project,
        scheduling,
        zoomPreset: 'day-week',
        initialTimelineWidth: 420,
        timelineRange: { startDate: atlasStart, endDate: lastDay },
        readOnly: true,
        resourcePlanning: {
          enabled: view === 'resources',
          loadGranularity: period === 'week' ? 'week' : 'day',
          overAllocationDisplay: 'highlight',
        },
      },
      ganttResources: project.resources,
      ganttAssignments: project.assignments,
      ganttCalendars: project.calendars,
      ganttDependencies: project.dependencies,
      ganttBaselines: project.baselines,
    });
  }

  const viewSwitch = root.querySelector<HTMLElement>('[data-view-switch]')!;
  const periodSwitch = root.querySelector<HTMLElement>('[data-period-switch]')!;

  function renderReport() {
    dropHint.hidden = period !== 'day';
    unmountReport?.();
    unmountReport = mountGrid(workload, {
      ...workloadData(current.days, period, displayDate, workload.clientWidth),
      theme: theme(),
    });
  }

  function render() {
    renderPreactInto(
      viewSwitch,
      SegmentedSwitch<'resources' | 'tasks'>({
        ariaLabel: 'Schedule view',
        role: 'radiogroup',
        value: view,
        options: [
          { value: 'resources', label: 'Resources' },
          { value: 'tasks', label: 'Tasks' },
        ],
        onChange(value) {
          view = value;
          render();
        },
      }),
    );
    renderPreactInto(
      periodSwitch,
      SegmentedSwitch<Period>({
        ariaLabel: 'Report period',
        role: 'radiogroup',
        value: period,
        options: [
          { value: 'day', label: 'Daily' },
          { value: 'week', label: 'Weekly' },
          { value: 'month', label: 'Monthly' },
        ],
        onChange(value) {
          period = value;
          render();
        },
      }),
    );
    auto.checked = plan.auto;
    finish.textContent =
      current.finish === baseline.finish
        ? displayDate(current.finish)
        : `${displayDate(baseline.finish)} → ${displayDate(current.finish)}`;
    peak.textContent =
      current.peak === baseline.peak
        ? `${current.peak}%`
        : `${baseline.peak}% → ${current.peak}%`;
    overload.textContent =
      current.overloadDays === baseline.overloadDays
        ? String(current.overloadDays)
        : `${baseline.overloadDays} → ${current.overloadDays}`;
    const labName = labs.find(({ id }) => id === plan.lab)!.name;
    status.textContent =
      `Northstar · ${labName} · ${displayDate(current.northstarStart)}–${displayDate(current.finish)}` +
      (current.northstarStart === plan.start
        ? ''
        : ' · delayed by auto-leveling');
    start.replaceChildren(
      ...current.days.map(({ date }) => new Option(displayDate(date), date)),
    );
    start.value = plan.start;
    lab.value = plan.lab;
    renderGrid();
    renderReport();
  }

  function updatePlan(patch: Partial<typeof initialPlan>) {
    plan = { ...plan, ...patch };
    current = buildSchedule(plan);
    render();
  }

  const events = new AbortController();
  const options = { signal: events.signal };
  root.addEventListener(
    'change',
    (event) => {
      if (event.target === auto) updatePlan({ auto: auto.checked });
    },
    options,
  );

  root.addEventListener(
    'click',
    (event) => {
      const button = (event.target as Element).closest('button');
      if (!button) return;
      switch (button.dataset.action) {
        case 'move':
          updatePlan({ start: '2026-10-05' });
          break;
        case 'reassign':
          updatePlan({ lab: 'lab-b' });
          break;
        case 'apply':
          updatePlan({
            start: start.value as ISODateString,
            lab: lab.value === 'lab-b' ? 'lab-b' : 'lab-a',
          });
          break;
        case 'reset':
          view = 'resources';
          period = 'day';
          updatePlan(initialPlan);
          break;
        case 'download': {
          const csv = utilizationCsv(current.days, period);
          const url = URL.createObjectURL(
            new Blob([csv], { type: 'text/csv;charset=utf-8' }),
          );
          const link = document.createElement('a');
          link.href = url;
          link.download = `lab-utilization-${period}.csv`;
          link.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          break;
        }
      }
    },
    options,
  );

  const dragType = 'application/x-resource-planner';
  drag.addEventListener(
    'dragstart',
    (event) => {
      event.dataTransfer?.setData(dragType, 'northstar');
      if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
      root.classList.add('rp-dragging');
    },
    options,
  );
  drag.addEventListener(
    'dragend',
    () => root.classList.remove('rp-dragging'),
    options,
  );
  workload.addEventListener(
    'dragover',
    (event) => {
      if (
        (event.target as Element).closest('[data-date]') &&
        event.dataTransfer?.types.includes(dragType)
      ) {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
      }
    },
    options,
  );
  workload.addEventListener(
    'drop',
    (event) => {
      const cell = (event.target as Element).closest<HTMLElement>(
        '[data-date]',
      );
      if (
        !cell?.dataset.date ||
        event.dataTransfer?.getData(dragType) !== 'northstar'
      )
        return;
      event.preventDefault();
      root.classList.remove('rp-dragging');
      updatePlan({
        start: cell.dataset.date as ISODateString,
        lab: cell.dataset.lab === 'lab-b' ? 'lab-b' : 'lab-a',
      });
    },
    options,
  );

  const updateTheme = () => {
    if (root.dataset.theme !== theme()) {
      renderGrid();
      renderReport();
    }
  };
  const observer = new MutationObserver(updateTheme);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  });
  preference.addEventListener('change', updateTheme, options);
  render();
  return () => {
    events.abort();
    observer.disconnect();
    renderPreactInto(viewSwitch, null);
    renderPreactInto(periodSwitch, null);
    unmountReport?.();
    unmountGrid?.();
    root.classList.remove('resource-planner', 'rp-dragging');
    delete root.dataset.theme;
    root.replaceChildren();
  };
}
