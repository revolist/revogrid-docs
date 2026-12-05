import {
  alpha,
  c,
  dark,
  dot,
  floating,
  icon,
  measure,
  mix,
  rect,
  rule,
  text,
  theme,
  tween,
} from './drawing.mjs';
import {
  avatar,
  groups,
  portraitsReady,
  rows,
  total,
  usd,
} from './portfolio.mjs';
import {
  analysisLabel,
  chartFocus,
  chartLayout,
  chartSurface,
  gridFocus,
  gridLayout,
  gridSurface,
  pivotFocus,
  pivotLayout,
  pivotSurface,
  rangeSelection,
} from './analysis-views.mjs';
import {
  ganttFocus,
  ganttLayout,
  ganttSurface,
  kanbanFocus,
  kanbanLayout,
  kanbanSurface,
  planningLabel,
  schedulerFocus,
  schedulerLayout,
  schedulerSurface,
} from './planning-views.mjs';
import {
  FILM_DURATION,
  FILM_VIEWS,
  getFilmState,
  getFilmTransitionProgress,
} from './timeline.mjs';

const { background, chrome, green, ink, line, muted } = theme;
await Promise.all([portraitsReady, document.fonts.load('600 22px Geist')]);

const tabs = [];
let nextX = 36;
for (const view of FILM_VIEWS) {
  const width = Math.ceil(measure(view.tab, 22, 590)) + 68;
  tabs.push({ ...view, x: nextX, width });
  nextX += width + 15;
}
const surfaces = [
  gridSurface,
  pivotSurface,
  chartSurface,
  ganttSurface,
  schedulerSurface,
  kanbanSurface,
];

function workspace({ activeIndex, weights }) {
  rect(0, 0, c.canvas.width, c.canvas.height, 0, background);
  rect(0, 0, 1920, 116, 0, chrome);
  rect(0, 628, 1920, 60, 0, chrome);
  rule(0, 65.5, 1920, 65.5);
  rule(0, 115.5, 1920, 115.5);
  rule(0, 628.5, 1920, 628.5);

  rect(36, 16, 33, 33, 8, theme.tab);
  icon(41, 21, 0, 24, green);
  text('Product Operations', 82, 33, 22, ink, 620);
  text('/', 303, 33, 21, muted);
  text('Project portfolio', 326, 33, 22, ink, 530);
  rows.forEach((row, i) => {
    const x = 1728 + i * 28;
    dot(x, 33, 16, chrome);
    avatar(c, row, x, 33, 14);
  });

  const activeX = tabs.reduce((sum, tab, i) => sum + tab.x * weights[i], 0);
  const activeWidth = tabs.reduce(
    (sum, tab, i) => sum + tab.width * weights[i],
    0,
  );
  rect(activeX, 76, activeWidth, 32, 7, theme.tab);
  rect(activeX + 13, 114, activeWidth - 26, 2, 1, green);
  tabs.forEach(({ tab, icon: type, x }, i) => {
    const active = i === activeIndex;
    const color = active ? green : muted;
    icon(x + 13, 81, type, 22, color);
    text(tab, x + 44, 93, 22, color, active ? 620 : 490);
  });
  const footer = [
    '6 projects',
    '3 status groups',
    '6 projects · USD',
    '6 tasks · 3 dependencies',
    '6 events · UTC',
    '6 cards · 3 lanes',
  ];
  text(footer[activeIndex], 39, 658, 19, muted, 530);
  if (activeIndex === 0) {
    text('Portfolio budget', 1687, 658, 18, muted, 530, 'right');
    text(usd(total), 1881, 658, 22, ink, 630, 'right');
  }
}

function geometry(row, i, t) {
  const grid = gridLayout(row, i);
  const layouts = [
    grid,
    pivotLayout(row),
    chartLayout(row, i),
    ganttLayout(row, i),
    schedulerLayout(row, t),
    kanbanLayout(row, t),
    grid,
  ];
  let shape = grid;
  FILM_VIEWS.forEach((_, stage) => {
    const p = getFilmTransitionProgress(t, stage, i * 0.018);
    shape = shape.map((value, dimension) =>
      mix(value, layouts[stage + 1][dimension], p),
    );
  });
  return shape;
}

function paintMark(row, shape, weights, t) {
  const [x, y, w, h] = shape;
  const [grid, pivot, charts, gantt, scheduler, kanban] = weights;
  const group = groups.find((item) => item.status === row.status);
  const fill = row.color + (dark ? '48' : '33');
  alpha(grid, () => rect(x, y, w, h, 7, fill, row.color + '60'));
  alpha(pivot, () => rect(x, y, w, h, 7, group.color + (dark ? '3d' : '29')));
  alpha(charts, () => {
    const gradient = c.createLinearGradient(0, y, 0, y + Math.max(1, h));
    gradient.addColorStop(0, row.color);
    gradient.addColorStop(1, row.color + 'b8');
    rect(x, y, w, h, [7, 7, 2, 2], gradient);
  });
  alpha(gantt, () => {
    rect(x, y, w, h, 7, fill);
    const progressWidth = (w * row.progress) / 100;
    rect(x, y, progressWidth, h, 7, row.color + (dark ? '75' : 'a0'));
    rect(x, y, 4, h, 2, row.color);
  });
  alpha(scheduler, () => {
    rect(x, y, w, h, 8, background);
    rect(x, y, w, h, 8, row.color + (dark ? '30' : '20'), row.color + '75');
    rect(x, y, 4, h, 2, row.color);
  });
  alpha(kanban, () => {
    if (row.id === 'CPT' && t > 28.95 && t < 29.8) {
      floating(x, y, w, h, 9);
    } else {
      rect(x, y, w, h, 9, background, line);
    }
    rect(x + 1, y + 10, 4, h - 20, 2, row.color);
  });
}

function paintLabels(state, row, shape) {
  FILM_VIEWS.forEach(({ id }, index) => {
    alpha(state.ink[index], () => {
      if (index < 3) {
        analysisLabel(row, id, shape);
      } else {
        planningLabel(row, id, shape, state.time);
      }
    });
  });
}

function paintProjects(state, shapes) {
  const { weights, time } = state;
  const lift = time >= 28.95 && time <= 29.8;
  const moving = 1 - Math.max(...weights);
  rows.forEach((row, i) => {
    if (lift && i === 3) {
      return;
    }
    const shape = shapes[i];
    paintMark(row, shape, weights, time);
    alpha(moving * 2, () => rect(...shape, 8, row.color + 'bf'));
  });
  rows.forEach((row, i) => {
    if (!lift || i !== 3) {
      paintLabels(state, row, shapes[i]);
    }
  });
  if (lift) {
    // The lifted card covers the other cards and their text during the drag.
    paintMark(rows[3], shapes[3], weights, time);
    paintLabels(state, rows[3], shapes[3]);
  }
}

function render(seconds) {
  const state = getFilmState(seconds);
  const t = state.time;
  workspace(state);
  const moving = 1 - Math.max(...state.weights);
  // Keep the frame visible at the midpoint while the six project marks travel.
  alpha(moving * 2, () => rect(36, 190, 1848, 413, 11, theme.panel, line));
  surfaces.forEach((surface, index) =>
    alpha(state.ink[index], () => surface(t)),
  );
  alpha(tween(t, 0.5, 0.76) * (1 - tween(t, 4.12, 4.6)), () =>
    rangeSelection(t),
  );

  const shapes = rows.map((row, i) => geometry(row, i, t));
  paintProjects(state, shapes);
  gridFocus(t);
  pivotFocus(t);
  chartFocus(t);
  ganttFocus(t);
  schedulerFocus(t);
  kanbanFocus(t);
}

window.renderFrame = render;
window.filmDuration = FILM_DURATION;
window.filmReviewTimes = [
  0, 1.45, 3, 5, 7, 9.9, 12, 14.8, 16.4, 18.4, 21.5, 22.8, 24.15, 25.8, 27,
  28.6, 29.4, 30.6, 32.5, 34.69,
];
render(0);
if (!new URLSearchParams(location.search).has('render')) {
  const start = performance.now();
  const animate = (now) => {
    render((now - start) / 1000);
    requestAnimationFrame(animate);
  };
  requestAnimationFrame(animate);
}
