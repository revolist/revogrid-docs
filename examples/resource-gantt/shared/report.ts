import type { ColumnRegular } from '@revolist/revogrid';
import { aggregateWorkload, labs, type Period } from './model';

type Load = ReturnType<typeof aggregateWorkload>[number]['loads'][number];

function loadColumn(
  prop: string,
  name: string,
  size: number,
  daily = false,
): ColumnRegular {
  const total = prop === 'total';
  return {
    prop,
    name,
    size,
    ...(total ? { pin: 'colPinEnd' as const } : {}),
    cellProperties: ({ model }) => {
      const { allocated, available }: Load = model[prop];
      return {
        class: {
          'rp-over': allocated > available,
        },
        ...(daily ? { 'data-date': prop, 'data-lab': model.id } : {}),
      };
    },
    cellTemplate: (h, { model }) => {
      const { allocated, available }: Load = model[prop];
      const hours = allocated + ' / ' + available;
      return h('span', { class: 'rp-hours' }, [
        h('span', {}, hours),
        total || allocated > available
          ? h('strong', {}, Math.round((100 * allocated) / available) + '%')
          : null,
      ]);
    },
  };
}

export function workloadData(
  days: Parameters<typeof aggregateWorkload>[0],
  period: Period,
  displayDate: (date: string) => string,
  width: number,
) {
  const buckets = aggregateWorkload(days, period);
  const daily = period === 'day';
  const size = Math.max(
    daily ? 92 : 164,
    Math.floor((width - 164) / buckets.length),
  );
  const columns: ColumnRegular[] = [
    { prop: 'name', name: 'Lab', size: 74, pin: 'colPinStart' },
    ...buckets.map(({ start, end }) =>
      loadColumn(
        start,
        start === end
          ? displayDate(start)
          : displayDate(start) + '–' + displayDate(end),
        size,
        daily,
      ),
    ),
    loadColumn('total', 'Total', 84),
  ];
  const source = labs.map(({ id, name }, index) => {
    const total = { allocated: 0, available: 0 };
    const values: Record<string, Load> = {};
    for (const { start, loads } of buckets) {
      const load = loads[index];
      values[start] = load;
      total.allocated += load.allocated;
      total.available += load.available;
    }
    return { id, name, ...values, total };
  });
  return {
    columns,
    source,
    plugins: [],
    readonly: true,
    rowSize: 52,
    hideAttribution: true,
  };
}
