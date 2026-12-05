import {
  alpha,
  bar,
  c,
  chevron,
  cursor,
  dot,
  floating,
  measure,
  mix,
  rect,
  rule,
  text,
  theme,
  tween,
} from './drawing.mjs';
import {
  average,
  avatar,
  groups,
  rows,
  rowY,
  total,
  usd,
} from './portfolio.mjs';

const { background, green, header, ink, line, muted, panel } = theme;
const budgetRight = 1813;
const pivotRight = 1298;
const columnLabels = ['Project', 'Owner', 'Status', 'Progress', 'Budget'];
const columnX = [140, 690, 1018, 1310, budgetRight];

function statusPill(group, x, y) {
  const width = Math.ceil(measure(group.status, 18, 550)) + 44;
  rect(x, y - 16, width, 32, 7, group.color + '25');
  dot(x + 15, y, 4, group.color);
  text(group.status, x + 27, y, 18, ink, 550);
}

export function gridLayout(row, i) {
  const width = Math.ceil(measure(usd(row.budget), 22, 600)) + 28;
  return [budgetRight - width, rowY(i) - 18, width, 36];
}

export function gridSurface() {
  rect(36, 190, 1848, 408, 11, background, line);
  rect(36, 190, 1848, 58, [11, 11, 0, 0], header);
  columnLabels.forEach((label, index) =>
    text(
      label,
      columnX[index],
      220,
      21,
      ink,
      580,
      index === 4 ? 'right' : 'left',
    ),
  );
  rect(60, 211, 16, 16, 4, null, muted);
  chevron(246, 220);
  chevron(984, 220);
  chevron(1252, 220);
  chevron(1836, 220);
  rows.forEach((row, i) => {
    const y = rowY(i);
    rule(36, y + 29, 1884, y + 29);
    rect(60, y - 8, 16, 16, 4, null, line);
    text(String(i + 1), 108, y, 17, muted, 500, 'right');
    dot(146, y, 5, row.color);
    text(row.name, 166, y, 24, ink, 600);
    text(row.id, 584, y, 17, muted, 500, 'right');
    avatar(c, row, 705, y);
    text(row.owner, 730, y, 22);
    statusPill(
      groups.find((group) => group.status === row.status),
      1018,
      y,
    );
    bar(1310, y, 174, row.progress, row.color);
    text(row.progress + '%', 1541, y, 20, ink, 550, 'right');
  });
  for (const x of [126, 628, 993, 1285, 1580]) {
    rule(x + 0.5, 190, x + 0.5, 598);
  }
  rect(74, 141, 146, 34, 7, header, line);
  text('All projects', 86, 159, 18, ink, 520);
  chevron(203, 159);
}

export function rangeSelection(t) {
  const selection = tween(t, 0.7, 1.96);
  const bottom = mix(306, 596, selection);
  const width = 270;
  const x = 1583;
  rect(x, 249, width, bottom - 249, 4, green + '10', green);
  rect(x + width - 5, bottom - 5, 9, 9, 2, green);
}

export function gridFocus(t) {
  const move = tween(t, 0.45, 1.96);
  const showCursor = tween(t, 0.2, 0.55) * (1 - tween(t, 2.4, 2.7));
  alpha(showCursor, () => cursor(mix(1700, 1832, move), mix(270, 584, move)));
  alpha(tween(t, 2, 2.45) * (1 - tween(t, 4.1, 4.55)), () => {
    floating(1489, 134, 365, 49);
    iconPivot(1505, 148);
    text('6 cells selected', 1533, 159, 18, muted);
    text('Sum  ' + usd(total), 1834, 159, 21, ink, 640, 'right');
  });
}

function iconPivot(x, y) {
  rect(x, y, 15, 5, 1, green);
  rect(x, y + 8, 4, 12, 1, green);
  rect(x + 7, y + 8, 8, 4, 1, green);
  rect(x + 7, y + 15, 8, 5, 1, green);
}

function pivotRowY(group) {
  return 309 + groups.indexOf(group) * 70;
}

export function pivotLayout(row) {
  const group = groups.find((group) => group.status === row.status);
  return [pivotRight - 143, pivotRowY(group) - 18, 143, 36];
}

function field(label, value, y, symbol) {
  text(label, 1502, y, 18, muted, 530);
  rect(1501, y + 18, 349, 43, 7, background, line);
  text(symbol, 1520, y + 40, 20, green, 600);
  text(value, 1550, y + 40, 19, ink, 540);
  chevron(1826, y + 40);
}

export function pivotSurface() {
  text('Portfolio by status', 56, 159, 24, ink, 620);
  rect(36, 199, 1418, 394, 12, background, line);
  rect(36, 199, 1418, 59, [12, 12, 0, 0], header);
  text('Status', 75, 230, 21, ink, 600);
  text('Count of projects', 505, 230, 20, ink, 550);
  text('Avg. progress', 800, 230, 20, ink, 550);
  text('Sum of budget', pivotRight, 230, 20, ink, 550, 'right');
  groups.forEach((group) => {
    const y = pivotRowY(group);
    statusPill(group, 75, y);
    text(String(group.members.length), 586, y, 23, ink, 550, 'center');
    bar(800, y, 117, group.progress, group.color);
    text(group.progress + '%', 979, y, 19, ink, 560, 'right');
    rule(37, y + 35, 1453, y + 35);
  });
  rect(37, 512, 1416, 80, [0, 0, 11, 11], header);
  text('Grand total', 75, 552, 21, ink, 630);
  text(String(rows.length), 586, 552, 23, ink, 630, 'center');
  text(average + '%', 979, 552, 21, ink, 630, 'right');
  text(usd(total), pivotRight, 552, 25, ink, 680, 'right');

  pivotFields();
}

function pivotFields() {
  rect(1474, 199, 410, 394, 12, panel, line);
  text('Pivot fields', 1501, 233, 22, ink, 650);
  rule(1474, 258, 1884, 258);
  field('Rows', 'Status', 290, '≡');
  field('Values', 'Budget · Sum', 386, 'Σ');
  rect(1501, 456, 349, 43, 7, background, line);
  text('Ø', 1520, 478, 19, green, 600);
  text('Progress · Average', 1550, 478, 19, ink, 540);
  chevron(1826, 478);
  rect(1501, 509, 349, 43, 7, background, line);
  text('#', 1520, 531, 19, green, 600);
  text('Project · Count', 1550, 531, 19, ink, 540);
  chevron(1826, 531);
}

export function pivotFocus(t) {
  alpha(tween(t, 6.7, 7.2) * (1 - tween(t, 8.5, 9.18)), () => {
    rect(1501, 404, 349, 43, 7, green + '10', green);
    rect(1115, 263, 225, 233, 8, green + '0a', green + '65');
    cursor(1826, 430);
  });
}

const chartBase = 539;
const chartScale = 1.16;
const chartX = (i) => 220 + 187 * i;
export function chartLayout(row, i) {
  const height = row.budget * chartScale;
  return [chartX(i) - 52, chartBase - height, 104, height];
}

export function chartSurface() {
  text('Budget by project', 56, 159, 24, ink, 620);
  rect(36, 199, 1309, 414, 12, background, line);
  rect(1365, 199, 519, 414, 12, panel, line);
  for (const value of [0, 60, 120, 180, 240]) {
    const y = chartBase - value * chartScale;
    rule(133, y, 1312, y);
    text(value ? '$' + value + 'k' : '$0', 108, y, 17, muted, 500, 'right');
  }
  ['Commerce', 'Mobile', 'Platform', 'Portal', 'Design', 'Research'].forEach(
    (label, i) => text(label, chartX(i), 570, 20, muted, 540, 'center'),
  );
  text('Total budget', 1399, 245, 20, muted, 530);
  text(usd(total), 1399, 299, 49, ink, 630);
  text('Budget by status', 1399, 364, 20, ink, 620);
  let x = 1399;
  groups.forEach((group) => {
    const width = (group.budget / total) * 448;
    rect(x, 391, width - 5, 14, 4, group.color);
    x += width;
  });
  groups.forEach((group, i) => {
    const y = 444 + i * 54;
    dot(1405, y, 5, group.color);
    text(group.status, 1422, y, 20);
    text(usd(group.budget), 1843, y, 21, ink, 600, 'right');
  });
}

export function chartFocus(t) {
  const y = chartLayout(rows[2], 2)[1];
  const x = chartX(2);
  alpha(tween(t, 11.35, 11.85) * (1 - tween(t, 13.85, 14.3)), () => {
    rule(x, y, x + 92, y, green, 1.5);
    floating(x + 82, y - 25, 275, 91);
    dot(x + 103, y + 2, 5, rows[2].color);
    text('Data platform', x + 119, y + 2, 20, ink, 620);
    text(usd(rows[2].budget), x + 100, y + 39, 21, ink, 600);
    text(
      Math.round((rows[2].budget / total) * 100) + '% of total',
      x + 339,
      y + 39,
      17,
      muted,
      500,
      'right',
    );
    cursor(x + 17, y + 26);
  });
}

export function analysisLabel(row, view, [x, y, w, h]) {
  const group = groups.find((item) => item.status === row.status);
  if (view === 'grid') {
    text(usd(row.budget), x + w / 2, y + h / 2, 22, ink, 620, 'center');
  }
  if (view === 'charts') {
    text('$' + row.budget + 'k', x + w / 2, y - 17, 18, ink, 580, 'center');
  }
  if (view === 'pivot' && group.members[0] === row) {
    text(usd(group.budget), x + w / 2, y + h / 2, 22, ink, 620, 'center');
  }
}
