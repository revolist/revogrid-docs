import { describe, expect, it } from 'vitest';
import {
  aggregateWorkload,
  buildSchedule,
  initialPlan,
  utilizationCsv,
} from '../../resource-gantt/shared/model';

import { workloadData } from '../../resource-gantt/shared/report';

describe('shared lab workload', () => {
  it('counts each eight-hour workday and flags the three days of overlap', () => {
    const schedule = buildSchedule(initialPlan);
    expect(schedule).toMatchObject({
      northstarStart: '2026-09-29',
      finish: '2026-10-01',
      peak: 175,
      overloadDays: 3,
    });
    expect(
      schedule.days.find(({ date }) => date === '2026-09-29')?.loads[0],
    ).toEqual({ allocated: 14, available: 8 });
    expect(aggregateWorkload(schedule.days, 'week')[0].loads[0]).toEqual({
      allocated: 58,
      available: 40,
    });
  });

  it('moves Northstar through auto-leveling or an explicit date change', () => {
    const auto = buildSchedule({ ...initialPlan, auto: true });
    const manual = buildSchedule({ ...initialPlan, start: '2026-10-05' });
    for (const schedule of [auto, manual]) {
      expect(schedule).toMatchObject({
        northstarStart: '2026-10-05',
        finish: '2026-10-07',
        peak: 100,
        overloadDays: 0,
      });
    }
    expect(auto.days).toEqual(manual.days);
  });

  it('preserves the original finish when moving Northstar to Lab B', () => {
    const schedule = buildSchedule({ ...initialPlan, lab: 'lab-b' });
    expect(schedule).toMatchObject({
      finish: '2026-10-01',
      peak: 100,
      overloadDays: 0,
    });
    const months = aggregateWorkload(schedule.days, 'month');
    expect(months.map(({ loads }) => loads[1])).toEqual([
      { allocated: 12, available: 24 },
      { allocated: 6, available: 56 },
    ]);
    expect(utilizationCsv(schedule.days, 'week')).toContain(
      'Lab B,2026-09-28,2026-10-02,18,40,45.00',
    );
  });

  it('pins lab names and totals, excluding the assigned staff from lab hours', () => {
    const { days, project } = buildSchedule(initialPlan);
    expect(project.resources.filter((r) => r.avatarUrl)).toHaveLength(2);
    for (const period of ['day', 'week', 'month'] as const) {
      const { columns, source } = workloadData(
        days,
        period,
        (date) => date,
        640,
      );
      expect(columns[0]).toMatchObject({ prop: 'name', pin: 'colPinStart' });
      expect(columns.at(-1)).toMatchObject({ prop: 'total', pin: 'colPinEnd' });
      expect(source.map((row) => row.total)).toEqual([
        { allocated: 58, available: 80 },
        { allocated: 0, available: 80 },
      ]);
    }
  });
});
