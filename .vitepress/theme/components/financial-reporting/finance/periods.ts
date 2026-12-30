import type {
  Comparison,
  PeriodMode,
  ReportPeriod,
  ReportView,
} from './types.ts';

export const FIRST_MONTH = '2024-01';
export const LAST_MONTH = '2026-12';
export const ACTUAL_THROUGH = '2026-06';

const monthName = new Intl.DateTimeFormat('en', {
  month: 'short',
  timeZone: 'UTC',
});

export function shiftMonth(month: string, offset: number): string {
  const [year, value] = month.split('-').map(Number);
  const position = year * 12 + value - 1 + offset;
  return `${Math.floor(position / 12)}-${String((position % 12) + 1).padStart(2, '0')}`;
}

export function monthCount(start: string, end: string): number {
  const [startYear, startMonth] = start.split('-').map(Number);
  const [endYear, endMonth] = end.split('-').map(Number);
  return (endYear - startYear) * 12 + endMonth - startMonth + 1;
}

export function monthsBetween(start: string, end: string): string[] {
  return Array.from({ length: monthCount(start, end) }, (_, index) =>
    shiftMonth(start, index),
  );
}

export const MONTHS = monthsBetween(FIRST_MONTH, LAST_MONTH);
export const PLAN_ACTUAL_MONTHS = monthsBetween('2026-01', ACTUAL_THROUGH);
export const FORECAST_MONTHS = monthsBetween(
  shiftMonth(ACTUAL_THROUGH, 1),
  LAST_MONTH,
);

export function makeMonth(month: string): ReportPeriod {
  const date = new Date(`${month}-01T00:00:00Z`);
  return {
    id: month,
    label: `${monthName.format(date)} ${month.slice(0, 4)}`,
    start: month,
    end: month,
  };
}

export function makePeriods(mode: PeriodMode, year = 2026): ReportPeriod[] {
  const end = year === 2026 ? ACTUAL_THROUGH : `${year}-12`;
  const priorEnd = shiftMonth(end, -12);
  const start = `${year}-01`;
  const annual = { id: 'fy', label: `FY ${year}`, start, end: `${year}-12` };
  const ytd = { id: 'ytd', label: `YTD ${year}`, start, end };

  switch (mode) {
    case 'monthly':
      return monthsBetween(annual.start, annual.end).map(makeMonth);
    case 'annual':
      return [2, 1, 0]
        .map((offset) => ({
          id: `fy-${year - offset}`,
          label: `FY ${year - offset}`,
          start: `${year - offset}-01`,
          end: `${year - offset}-12`,
        }))
        .filter((period) => period.start >= FIRST_MONTH);
    case 'ytd':
      return [
        {
          id: 'prior-ytd',
          label: `YTD ${year - 1}`,
          start: `${year - 1}-01`,
          end: priorEnd,
        },
        ytd,
      ].filter((period) => period.start >= FIRST_MONTH);
    case 'rolling':
      return [
        {
          id: 'prior-ltm',
          label: `LTM to ${makeMonth(priorEnd).label}`,
          start: shiftMonth(priorEnd, -11),
          end: priorEnd,
        },
        {
          id: 'ltm',
          label: `LTM to ${makeMonth(end).label}`,
          start: shiftMonth(end, -11),
          end,
        },
      ].filter((period) => period.start >= FIRST_MONTH);
    case 'quarterly': {
      const quarters = Array.from(
        { length: year === 2026 ? 2 : 4 },
        (_, index) => ({
          id: `q${index + 1}`,
          label: `Q${index + 1} ${year}`,
          start: shiftMonth(start, index * 3),
          end: shiftMonth(start, index * 3 + 2),
        }),
      );
      return year === 2026 ? [...quarters, ytd, annual] : quarters;
    }
  }
}

export function comparisonPeriod(
  period: ReportPeriod,
  comparison: Comparison,
  view?: ReportView,
): ReportPeriod {
  if (view === 'balance-sheet' && comparison === 'previous-period') {
    const opening = shiftMonth(period.start, -1);
    return { ...period, start: opening, end: opening };
  }
  const offset =
    comparison === 'previous-year'
      ? -12
      : comparison === 'previous-period'
        ? -monthCount(period.start, period.end)
        : 0;
  return offset
    ? {
        ...period,
        start: shiftMonth(period.start, offset),
        end: shiftMonth(period.end, offset),
      }
    : period;
}

const closingDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export function balanceSheetPeriods(periods: readonly ReportPeriod[]) {
  const seen = new Set<string>();
  return periods.flatMap((period) => {
    if (seen.has(period.end)) return [];
    seen.add(period.end);
    const [year, month] = period.end.split('-').map(Number);
    const date = closingDate.format(new Date(Date.UTC(year, month, 0)));
    return [{ ...period, label: `As of ${date}` }];
  });
}
