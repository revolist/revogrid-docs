import type { ColumnData, ColumnRegular } from '@revolist/revogrid';
import type {
  Currency,
  ReportOptions,
  ReportPeriod,
  ReportRow,
} from './finance';
import { formatValue } from './finance';
import { MEASURES, type Measure, type Preferences } from './report-state';

export const COMPARISON_LABELS: Record<
  NonNullable<ReportOptions['comparison']>,
  string
> = {
  budget: 'Budget',
  'previous-year': 'Prior year',
  'previous-period': 'Prior period',
  forecast: 'Forecast',
};

export type StatementCell = {
  rowId: string;
  periodId: string;
  measure: Measure;
};
type StatementRow = ReportRow & Record<string, unknown>;

export function cellKey(periodId: string, measure: Measure) {
  return `${periodId}:${measure}`;
}

export function fromCell(
  row: ReportRow | undefined,
  prop: unknown,
): StatementCell | undefined {
  if (!row || typeof prop !== 'string') return;
  const [periodId, measure] = prop.split(':') as [string, Measure];
  if (row.cells[periodId] && MEASURES.includes(measure))
    return { rowId: row.id, periodId, measure };
}

export function visibleRows(
  rows: ReportRow[],
  collapsed: string[],
  query: string,
) {
  const byId = new Map(rows.map((row) => [row.id, row]));
  const search = query.trim().toLocaleLowerCase();
  if (search) {
    const matched = new Set<string>();
    for (const row of rows) {
      if (!row.label.toLocaleLowerCase().includes(search)) continue;
      for (
        let parent: ReportRow | undefined = row;
        parent;
        parent = byId.get(parent.parentId ?? '')
      ) {
        matched.add(parent.id);
      }
    }
    return rows.filter((row) => matched.has(row.id));
  }
  const hidden = new Set(collapsed);
  return rows.filter((row) => {
    for (
      let parent = byId.get(row.parentId ?? '');
      parent;
      parent = byId.get(parent.parentId ?? '')
    ) {
      if (hidden.has(parent.id)) return false;
    }
    return true;
  });
}

export function numericValue(row: ReportRow, period: string, measure: Measure) {
  const value = row.cells[period]?.[measure];
  if (value == null) return null;
  const percentage =
    (row.kind === 'ratio' && measure !== 'variance') ||
    (row.kind !== 'ratio' && measure === 'variancePercent');
  return value / (percentage ? 10_000 : 100);
}

export function gridRows(
  rows: ReportRow[],
  periods: ReportPeriod[],
): StatementRow[] {
  return rows.map((row) => {
    const data: StatementRow = { ...row };
    for (const period of periods) {
      for (const measure of MEASURES) {
        data[cellKey(period.id, measure)] = numericValue(
          row,
          period.id,
          measure,
        );
      }
    }
    return data;
  });
}

export function financialFormat(
  row: ReportRow,
  periodId: string,
  measure: Measure,
  prefs: Preferences,
  currency: Currency,
) {
  const value = row.cells[periodId]?.[measure];
  if (value == null) return '—';
  let kind: 'money' | 'percent' | 'points' = 'money';
  if (row.kind === 'ratio')
    kind =
      measure === 'variance' || measure === 'variancePercent'
        ? 'points'
        : 'percent';
  else if (measure === 'variancePercent') kind = 'percent';
  return formatValue(value, { ...prefs, currency, kind });
}

export function measureLabel(
  measure: Measure,
  prefs: Preferences,
  forecast: boolean,
) {
  if (measure === 'actual') return forecast ? 'Forecast' : 'Actual';
  if (measure === 'comparison') return COMPARISON_LABELS[prefs.comparison];
  return measure === 'variance' ? 'Variance' : 'Var %';
}

function numberColumn(
  period: ReportPeriod,
  measure: Measure,
  options: ColumnOptions,
): ColumnRegular {
  const { prefs, currency, forecast, inspect, viewportWidth } = options;
  const prop = cellKey(period.id, measure);
  const delta = measure === 'variance' || measure === 'variancePercent';
  const size =
    viewportWidth >= 1200 && prefs.mode === 'quarterly'
      ? Math.max(65, Math.min(93, Math.floor((viewportWidth - 244) / 16)))
      : 95;
  return {
    prop,
    size:
      prefs.widths[prop] ??
      (prefs.scale === 'units' ? Math.max(size, 122) : size),
    pin:
      prefs.pinSummary && period.id === 'ytd' && measure === 'actual'
        ? 'colPinEnd'
        : undefined,
    name: measureLabel(measure, prefs, forecast(period)),
    cellProperties: ({ model }) => ({
      class: {
        'fr-number-cell': true,
        'fr-group-cell': model.kind === 'group',
        'fr-calculated-cell':
          model.kind === 'calculated' || model.kind === 'ratio',
      },
    }),
    cellTemplate: (h, { model: record }) => {
      const model = record as StatementRow;
      const cell = model.cells[period.id];
      const shown = financialFormat(model, period.id, measure, prefs, currency);
      const significance =
        model.kind === 'ratio' ? cell.variance : cell.variancePercent;
      const tone =
        delta &&
        cell.favorable !== null &&
        (significance == null ||
          Math.abs(significance) >= prefs.threshold * 100)
          ? cell.favorable
            ? 'positive'
            : 'negative'
          : '';
      return h(
        'span',
        {
          class: `fr-number ${prefs.heat && tone ? `fr-heat fr-${tone}` : ''}`,
          style:
            prefs.heat && tone
              ? {
                  '--fr-bar': `${Math.min(100, Math.abs(significance ?? 0) / 20)}%`,
                }
              : undefined,
          ondblclick: () =>
            inspect({ rowId: model.id, periodId: period.id, measure }),
        },
        [
          tone && prefs.heat
            ? h(
                'span',
                {
                  class: 'fr-direction',
                  title: tone === 'positive' ? 'Favorable' : 'Unfavorable',
                  'aria-label':
                    tone === 'positive' ? 'Favorable' : 'Unfavorable',
                },
                tone === 'positive' ? '✓' : '!',
              )
            : null,
          h('span', null, shown),
        ],
      );
    },
    excelExport: {
      cellProperties: ({ model, rawValue }) => {
        if (typeof rawValue !== 'number') return;
        const row = model as StatementRow;
        const percent =
          (row.kind === 'ratio' && !delta) ||
          (row.kind !== 'ratio' && measure === 'variancePercent');
        const moneyFormat = `"${currency} " #,##0.00;("${currency} " #,##0.00);"-"`;
        const format = percent
          ? '0.00%;(0.00%);"-"'
          : row.kind === 'ratio'
            ? '0.00" pp";(0.00" pp");"-"'
            : moneyFormat;
        return {
          format,
          fontWeight: row.kind !== 'account' ? 'bold' : undefined,
          align: 'right',
        };
      },
    },
  };
}

interface ColumnOptions {
  periods: ReportPeriod[];
  prefs: Preferences;
  currency: Currency;
  parents: Set<string>;
  viewportWidth: number;
  forecast: (period: ReportPeriod) => boolean;
  toggle: (id: string) => void;
  inspect: (cell: StatementCell) => void;
}

export function statementColumns(options: ColumnOptions): ColumnData {
  const { periods, prefs, parents, toggle } = options;
  const account: ColumnRegular = {
    prop: 'label',
    name: 'Account',
    size: prefs.widths.label ?? (options.viewportWidth < 580 ? 158 : 228),
    pin: 'colPinStart',
    cellProperties: ({ model }) => ({
      class: {
        'fr-group-cell': model.kind === 'group',
        'fr-calculated-cell':
          model.kind === 'calculated' || model.kind === 'ratio',
      },
    }),
    cellTemplate: (h, { model: record }) => {
      const model = record as StatementRow;
      const expanded =
        !prefs.collapsed.includes(model.id) || Boolean(prefs.query);
      const control = parents.has(model.id)
        ? h(
            'button',
            {
              type: 'button',
              class: 'fr-tree-button',
              'aria-expanded': String(expanded),
              'aria-label': `${expanded ? 'Collapse' : 'Expand'} ${model.label}`,
              onmousedown: (event: MouseEvent) => event.stopPropagation(),
              onclick: (event: MouseEvent) => {
                event.stopPropagation();
                toggle(model.id);
              },
            },
            expanded ? '▾' : '▸',
          )
        : h('span', { class: 'fr-tree-spacer' });
      return h(
        'span',
        {
          class: `fr-account fr-account--${model.kind}`,
          style: { paddingInlineStart: `${model.depth * 15 + 8}px` },
        },
        [
          control,
          h(
            'span',
            { class: 'fr-account-label', title: model.label },
            model.label,
          ),
        ],
      );
    },
    excelExport: {
      cellProperties: ({ model }) => ({
        fontWeight: model.kind !== 'account' ? 'bold' : undefined,
        indent: model.depth,
      }),
    },
  };
  return [
    account,
    ...periods.map((period) => ({
      name: period.label,
      children: MEASURES.filter(
        (measure) =>
          !prefs.hidden.includes(measure) ||
          (prefs.hidden.length >= MEASURES.length && measure === 'actual'),
      ).map((measure) => numberColumn(period, measure, options)),
    })),
  ];
}
