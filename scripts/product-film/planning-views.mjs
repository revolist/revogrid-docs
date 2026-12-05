import {
  alpha,
  bar,
  c,
  check,
  chevron,
  cursor,
  dot,
  floating,
  mix,
  rect,
  rule,
  text,
  theme,
  tween,
} from './drawing.mjs';
import { avatar, groups, rows, rowY, usd } from './portfolio.mjs';

const { background, green, header, ink, line, muted, panel } = theme;
const dayWidth = 30;
const timelineX = 624;
const dateX = (day) => timelineX + day * dayWidth;
const dependencyPairs = [
  [0, 3],
  [2, 1],
  [4, 5],
];
const days = ['Apr 06', 'Apr 13', 'Apr 20', 'Apr 27', 'May 04', 'May 11'];

export function ganttLayout(row, i) {
  return [dateX(row.start) + 4, rowY(i) - 17, row.duration * dayWidth - 8, 34];
}

function ganttCalendar() {
  rect(36, 190, 1848, 408, 11, background, line);
  rect(36, 190, 1848, 58, [11, 11, 0, 0], header);
  for (let day = 0; day < 42; day++) {
    const x = dateX(day);
    if (day % 7 === 5 || day % 7 === 6) {
      rect(x, 248, dayWidth, 350, 0, panel);
    }
    rule(x + 0.5, 248, x + 0.5, 598, day % 7 === 0 ? line : line + '70');
  }
  days.forEach((label, i) => {
    const x = dateX(i * 7);
    text(label, x + 12, 208, 18, ink, 620);
    for (let day = 0; day < 7; day++) {
      text(
        'MTWTFSS'[day],
        x + day * dayWidth + 15,
        233,
        13,
        muted,
        550,
        'center',
      );
    }
  });
  rule(timelineX + 0.5, 190, timelineX + 0.5, 598);
}

function dependency(from, to, focus) {
  const [x, , width] = ganttLayout(rows[from], from);
  const [target] = ganttLayout(rows[to], to);
  const source = x + width;
  const y = rowY(from);
  const targetY = rowY(to);
  const elbow = targetY - Math.sign(targetY - y) * 26;
  c.beginPath();
  c.moveTo(source, y);
  c.lineTo(source + 12, y);
  c.lineTo(source + 12, elbow);
  c.lineTo(target - 10, elbow);
  c.lineTo(target - 10, targetY);
  c.lineTo(target - 2, targetY);
  c.strokeStyle = focus ? green : muted;
  c.lineWidth = focus ? 2 : 1.5;
  c.stroke();
  const color = focus ? green : muted;
  rule(target - 7, targetY - 5, target - 2, targetY, color, 1.5);
  rule(target - 7, targetY + 5, target - 2, targetY, color, 1.5);
}

export function ganttSurface(t) {
  ganttCalendar();
  text('Release timeline', 56, 159, 24, ink, 620);
  text('Apr 6 – May 17, 2026', 789, 159, 19, muted, 520, 'center');
  rect(1790, 141, 94, 34, 7, header, line);
  text('Week', 1806, 159, 18, ink, 520);
  chevron(1864, 159);
  text('Project', 61, 220, 21, ink, 580);
  text('Owner', 405, 220, 21, ink, 580);
  rule(382.5, 190, 382.5, 598);
  rows.forEach((row, i) => {
    const y = rowY(i);
    rule(36, y + 29, 1884, y + 29);
    dot(69, y, 5, row.color);
    text(row.name, 88, y, 23, ink, 580);
    avatar(c, row, 423, y);
    text(row.owner.split(' ')[0], 448, y, 21);
  });
  const today = dateX(16);
  c.setLineDash([6, 5]);
  rule(today, 248, today, 598, green, 1.5);
  c.setLineDash([]);
  rect(today - 32, 149, 64, 29, 7, theme.tab);
  text('Today', today, 164, 16, green, 630, 'center');

  const focus = t > 17.35 && t < 20.25;
  dependencyPairs.forEach(([from, to], i) =>
    dependency(from, to, i === 0 && focus),
  );
  launchMilestone();
}

function launchMilestone() {
  const milestoneX = dateX(32);
  const milestoneY = rowY(3);
  c.save();
  c.translate(milestoneX, milestoneY);
  c.rotate(Math.PI / 4);
  rect(-8, -8, 16, 16, 2, ink);
  c.restore();
  text('Launch', milestoneX + 18, milestoneY, 17, muted, 550);
}

export function ganttFocus(t) {
  const x = dateX(15);
  const y = rowY(0);
  alpha(tween(t, 17.15, 17.6) * (1 - tween(t, 19.9, 20.35)), () => {
    floating(x + 33, y - 10, 390, 82);
    text('Finish-to-start', x + 53, y + 14, 20, ink, 620);
    text('Commerce API → Customer portal', x + 53, y + 45, 18, muted, 530);
    cursor(x + 11, y + 13);
  });
}

const scheduleLeft = 142;
const weekdayWidth = 348;
const timeY = (hour) => 252 + (hour - 9) * 55;
const dayX = (day) => scheduleLeft + weekdayWidth * day;
function scheduleMove(t) {
  return tween(t, 23.45, 24.3);
}
export function schedulerLayout(row, t) {
  const half = row.day === 1;
  const lane = row.id === 'MOB' ? 0 : 1;
  const laneWidth = half ? weekdayWidth / 2 : weekdayWidth;
  const move = row.id === 'CPT' ? scheduleMove(t) : 0;
  const x = dayX(row.day) + 8 + (half ? lane * laneWidth : 0);
  return [
    x,
    timeY(row.hour + move * 0.5) + 4,
    laneWidth - 16,
    row.hours * 55 - 8,
  ];
}

function timeLabel(hour) {
  const minutes = hour % 1 ? '30' : '00';
  return String(Math.floor(hour)).padStart(2, '0') + ':' + minutes;
}

export function schedulerSurface() {
  text('Team calendar', 56, 159, 24, ink, 620);
  text('April 6–10, 2026', 951, 159, 20, ink, 590, 'center');
  rect(1740, 141, 144, 34, 7, header, line);
  text('Work week', 1754, 159, 18, ink, 520);
  chevron(1864, 159);
  rect(36, 190, 1848, 413, 11, background, line);
  rect(36, 190, 1848, 62, [11, 11, 0, 0], header);
  rect(dayX(2), 252, weekdayWidth, 350, 0, green + '08');
  text('UTC', 105, 226, 16, muted, 520, 'right');
  ['Mon 6', 'Tue 7', 'Wed 8', 'Thu 9', 'Fri 10'].forEach((label, i) => {
    const x = dayX(i);
    text(label, x + 20, 221, 21, i === 2 ? green : ink, 620);
    rule(x + 0.5, 190, x + 0.5, 603);
  });
  for (let hour = 9; hour <= 15; hour++) {
    const y = timeY(hour);
    text(timeLabel(hour), 107, y + 14, 15, muted, 520, 'right');
    rule(142, y, 1884, y);
    rule(142, y + 27.5, 1884, y + 27.5, line + '75');
  }
}

export function schedulerFocus(t) {
  const move = scheduleMove(t);
  const [x, y, w, h] = schedulerLayout(rows[3], t);
  alpha(tween(t, 23.1, 23.5) * (1 - tween(t, 24.4, 24.95)), () => {
    const target = timeY(10.5) + 4;
    if (move < 1) {
      rect(x, target, w, h, 8, null, green);
    }
    cursor(x + w - 24, y + 44);
    floating(x + w + 27, y + 19, 305, 77);
    text('Customer portal', x + w + 48, y + 44, 20, ink, 620);
    text(
      move >= 0.5 ? 'Wed, 10:30–12:30' : 'Wed, 10:00–12:00',
      x + w + 48,
      y + 72,
      18,
      muted,
    );
  });
}

const laneX = (i) => 36 + i * 622;
const firstCard = 254;
const slotHeight = 111;
function reorder(t) {
  return tween(t, 28.95, 29.8);
}
const inProgressSlots = [
  [0, 1],
  [1, 2],
  [2, 0],
];
export function kanbanLayout(row, t) {
  const group = groups.find((item) => item.status === row.status);
  const lane = groups.indexOf(group);
  const index = group.members.indexOf(row);
  const [from, to] = lane === 0 ? inProgressSlots[index] : [index, index];
  const move = reorder(t);
  const lift = row.id === 'CPT' ? Math.sin(Math.PI * move) : 0;
  return [
    laneX(lane) + 14 + 31 * lift,
    firstCard + slotHeight * mix(from, to, move),
    572,
    97,
  ];
}

export function kanbanSurface(t) {
  text('Delivery board', 56, 159, 24, ink, 620);
  text('Group by status', 1848, 159, 18, muted, 520, 'right');
  chevron(1873, 159);
  groups.forEach((group, i) => {
    const x = laneX(i);
    rect(x, 190, 603, 413, 12, panel, line);
    dot(x + 25, 222, 6, group.color);
    text(group.status, x + 43, 222, 23, ink, 620);
    rect(x + 265, 207, 32, 30, 7, theme.track);
    text(String(group.members.length), x + 281, 222, 18, ink, 570, 'center');
    text('+', x + 573, 221, 24, muted, 500, 'center');
    rule(x, 241, x + 603, 241);
  });
  alpha(tween(t, 28.9, 29.18) * (1 - tween(t, 29.67, 29.8)), () => {
    rect(50, firstCard - 6, 572, 3, 1.5, green);
    dot(52, firstCard - 4.5, 4, green);
  });
}

export function kanbanFocus(t) {
  const [x, y, w] = kanbanLayout(rows[3], t);
  alpha(tween(t, 28.55, 28.95) * (1 - tween(t, 29.8, 30.2)), () =>
    cursor(x + w - 34, y + 22),
  );
}

export function planningLabel(row, view, [x, y, w, h], t) {
  if (view === 'gantt') {
    text(row.progress + '%', x + 13, y + h / 2, 17, ink, 650);
    if (row.progress === 100) {
      check(x + w - 27, y + h / 2, ink);
    }
  }
  if (view === 'scheduler') {
    const hour =
      row.hour + (row.id === 'CPT' && scheduleMove(t) >= 0.5 ? 0.5 : 0);
    text(row.name, x + 13, y + 21, w < 200 ? 17 : 21, ink, 620);
    text(
      timeLabel(hour) + '–' + timeLabel(hour + row.hours),
      x + 13,
      y + 48,
      16,
      muted,
      540,
    );
    if (h >= 100 || w > 200) {
      avatar(c, row, x + 24, y + h - 20, 12);
      text(
        w < 200 ? row.owner.split(' ')[0] : row.owner,
        x + 43,
        y + h - 20,
        16,
      );
    }
  }
  if (view === 'kanban') {
    text(row.id, x + 17, y + 22, 16, muted, 560);
    text(row.name, x + 83, y + 22, 22, ink, 620);
    text('•••', x + w - 21, y + 22, 17, muted, 560, 'right');
    avatar(c, row, x + 29, y + 68, 13);
    text(row.owner, x + 51, y + 68, 18);
    text(usd(row.budget), x + 296, y + 68, 18, ink, 540, 'right');
    bar(x + w - 201, y + 68, 121, row.progress, row.color);
    text(row.progress + '%', x + w - 19, y + 68, 18, ink, 570, 'right');
  }
}
