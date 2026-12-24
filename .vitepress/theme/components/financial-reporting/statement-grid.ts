import type {
  ColumnData,
  ColumnGrouping,
  ColumnProperties,
  ColumnRegular,
} from '@revolist/revogrid';
import {
  chevronDownIcon,
  renderCellAction,
  renderExpandIcon,
  renderGroupCell,
  renderHeatmap,
  renderSparkline,
  renderVarianceBar,
  renderVisualCell,
} from '@revolist/revogrid-pro';
import type {
  Currency,
  ReportOptions,
  ReportPeriod,
  ReportRow,
} from './finance';
import { formatValue } from './finance';
import {
  MEASURES,
  type Measure,
  type Preferences,
  type StatementId,
} from './report-state';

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
  currency?: Currency,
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
  view?: StatementId,
) {
  if (view === 'balance-sheet') {
    if (measure === 'actual') return forecast ? 'Closing forecast' : 'Closing';
    if (measure === 'variance') return 'Change';
    if (measure === 'variancePercent') return 'Chg %';
    if (prefs.comparison === 'previous-period') return 'Opening';
  }
  if (measure === 'actual') return forecast ? 'Forecast' : 'Actual';
  if (measure === 'comparison') return COMPARISON_LABELS[prefs.comparison];
  return measure === 'variance' ? 'Variance' : 'Var %';
}

const accountWidth = (width: number) =>
  width <= 640 ? 172 : width >= 1366 ? 284 : 236;

function numberColumn(
  period: ReportPeriod,
  measure: Measure,
  options: ColumnOptions,
  pinEnd: boolean,
): ColumnRegular {
  const { prefs, currency, forecast, inspect, viewportWidth } = options;
  const prop = cellKey(period.id, measure);
  const delta = measure === 'variance' || measure === 'variancePercent';
  const size =
    viewportWidth >= 1200 && prefs.mode === 'quarterly'
      ? Math.max(
          65,
          Math.min(
            93,
            Math.floor((viewportWidth - accountWidth(viewportWidth) - 30) / 16),
          ),
        )
      : viewportWidth <= 640
        ? Math.max(70, Math.floor((viewportWidth - 174) / 3))
        : 95;
  return {
    prop,
    size:
      prefs.widths[prop] ??
      (prefs.scale === 'units' ? Math.max(size, 122) : size),
    pin: pinEnd ? 'colPinEnd' : undefined,
    name: measureLabel(measure, prefs, forecast(period), options.view),
    cellProperties: ({ model }) => ({
      class: {
        'fr-number-cell': true,
        'fr-period-start': measure === 'actual',
        'fr-forecast-cell': measure === 'actual' && forecast(period),
        'fr-default-context-cell':
          options.defaultCell?.measure === measure &&
          options.defaultCell.periodId === period.id &&
          options.defaultCell.rowId === model.id,
        'fr-group-cell': model.kind === 'group',
        'fr-calculated-cell':
          model.kind === 'calculated' || model.kind === 'ratio',
      },
    }),
    cellTemplate: (h, { model: record }) => {
      const model = record as StatementRow;
      const cell = model.cells[period.id];
      const displayPrefs =
        model.kind === 'ratio' || measure === 'variancePercent'
          ? { ...prefs, decimals: Math.max(1, prefs.decimals) }
          : prefs;
      const displayCurrency = prefs.scale === 'units' ? currency : undefined;
      const shown = financialFormat(
        model,
        period.id,
        measure,
        displayPrefs,
        displayCurrency,
      );
      const significance =
        model.kind === 'ratio' ? cell.variance : cell.variancePercent;
      const tone =
        prefs.varianceMode !== 'off' &&
        delta &&
        cell[measure] != null &&
        cell.favorable !== null
          ? cell.favorable
            ? 'positive'
            : 'negative'
          : '';
      const emphasized =
        tone &&
        significance !== null &&
        Math.abs(significance) >= prefs.threshold * 100;
      const signedSignificance =
        Math.abs(significance ?? 0) * (tone === 'positive' ? 1 : -1);
      const showBar =
        tone &&
        prefs.varianceMode === 'bars' &&
        significance !== null &&
        (measure === 'variancePercent' || model.kind === 'ratio');
      const showHeatmap = emphasized && prefs.varianceMode === 'heatmap';
      const toneLabel = tone === 'positive' ? 'Favorable' : 'Unfavorable';
      return h(
        'span',
        {
          class: {
            'fr-number': true,
            'fr-positive': tone === 'positive',
            'fr-negative': tone === 'negative',
            'fr-variance-highlight':
              emphasized && prefs.varianceMode === 'highlight',
          },
          ondblclick: () =>
            inspect({ rowId: model.id, periodId: period.id, measure }),
        },
        [
          showBar
            ? h(
                'span',
                { class: 'fr-variance-bar', 'aria-hidden': 'true' },
                renderVarianceBar(h, {
                  min: -2500,
                  max: 2500,
                  value: Math.max(-2500, Math.min(2500, signedSignificance)),
                  label: toneLabel,
                }),
              )
            : null,
          showHeatmap
            ? h(
                'span',
                { class: 'fr-variance-heatmap', 'aria-hidden': 'true' },
                renderHeatmap(h, {
                  value: signedSignificance,
                  minValue: -2500,
                  midValue: 0,
                  maxValue: 2500,
                  lowColor: options.dark ? '#603323' : '#ffddce',
                  midColor: options.dark ? '#202327' : '#ffffff',
                  highColor: options.dark ? '#214d38' : '#d4efde',
                }),
              )
            : null,
          tone
            ? h('span', {
                class: `fr-direction${tone === 'positive' ? ' fr-direction--up' : ''}`,
                title: toneLabel,
                role: 'img',
                'aria-label': toneLabel,
                innerHTML: chevronDownIcon,
              })
            : null,
          renderVisualCell(h, { kind: 'text', text: shown }),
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
  dark?: boolean;
  view?: StatementId;
  defaultCell?: StatementCell;
  periods: ReportPeriod[];
  prefs: Preferences;
  currency: Currency;
  parents: Set<string>;
  viewportWidth: number;
  trends?: ReadonlyMap<string, number[]>;
  detailPeriods?: ReadonlySet<string>;
  expandedPeriod?: string;
  togglePeriod?: (id: string) => void;
  forecast: (period: ReportPeriod) => boolean;
  toggle: (id: string) => void;
  inspect: (cell: StatementCell) => void;
}

export function statementColumns(options: ColumnOptions): ColumnData {
  const { periods, prefs, parents, toggle } = options;
  const pinnedPeriod =
    prefs.pinLastPeriod && periods.length > 1
      ? periods.findLast(({ id }) => !options.detailPeriods?.has(id))
      : undefined;
  const account: ColumnRegular = {
    prop: 'label',
    name: 'Account',
    size: prefs.widths.label ?? accountWidth(options.viewportWidth),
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
      const trend = options.trends?.get(model.id);
      const expandable = parents.has(model.id);
      const expanded =
        !prefs.collapsed.includes(model.id) || Boolean(prefs.query);
      return h(
        'div',
        {
          class: `fr-account fr-account--${model.kind}`,
          style: { paddingInlineStart: `${model.depth * 15 + 8}px` },
          title: model.label,
        },
        renderGroupCell(h, {
          variant: 'tree',
          expandIcon: 'chevron',
          label: model.label,
          labelClassName: 'fr-account-label',
          actionClassName: 'fr-tree-button',
          actionLabel: `${expanded ? 'Collapse' : 'Expand'} ${model.label}`,
          expanded,
          onActivate: expandable
            ? (event) => {
                event.stopPropagation();
                toggle(model.id);
              }
            : undefined,
          leading: expandable
            ? undefined
            : (h) => h('span', { class: 'fr-tree-spacer' }),
          trailing: trend
            ? (h) =>
                h(
                  'span',
                  { class: 'fr-account-trend', 'aria-hidden': 'true' },
                  renderSparkline(h, {
                    value: trend,
                    ariaLabel: `${model.label}, last 12 closed months`,
                  }),
                )
            : undefined,
        }),
      );
    },
    excelExport: {
      cellProperties: ({ model }) => ({
        fontWeight: model.kind !== 'account' ? 'bold' : undefined,
        indent: model.depth,
      }),
    },
  };
  const expandedGroup = periods.find(({ id }) => id === options.expandedPeriod);
  const detailColumns = expandedGroup
    ? periods
        .filter(({ id }) => options.detailPeriods?.has(id))
        .map((month) => ({
          ...numberColumn(month, 'actual', options, false),
          name: month.label,
        }))
    : [];
  const summaryPeriods = expandedGroup
    ? periods.filter(({ id }) => !options.detailPeriods?.has(id))
    : periods;
  const groups = summaryPeriods.map(
    (period): ColumnGrouping & ColumnProperties => {
      const details = options.detailPeriods?.has(period.id);
      const expanded = period.id === options.expandedPeriod;
      const togglePeriod = details ? undefined : options.togglePeriod;
      return {
        name: period.label,
        columnProperties: () => ({ 'aria-label': period.label }),
        columnTemplate: togglePeriod
          ? (h) =>
              h('span', { class: 'fr-period-group' }, [
                h('span', null, period.label),
                renderCellAction(h, {
                  className: 'fr-period-expand',
                  expanded,
                  label: `${expanded ? 'Hide' : 'Show'} months in ${period.label}`,
                  content: (h) => renderExpandIcon(h, expanded, 'chevron'),
                  onActivate: (event) => {
                    event.stopPropagation();
                    togglePeriod(period.id);
                  },
                }),
              ])
          : undefined,
        children: [
          ...(expanded ? detailColumns : []),
          ...MEASURES.filter((measure) => !details || measure === 'actual')
            .filter(
              (measure) =>
                !prefs.hidden.includes(measure) ||
                details ||
                (prefs.hidden.length >= MEASURES.length &&
                  measure === 'actual'),
            )
            .map((measure) =>
              numberColumn(period, measure, options, period === pinnedPeriod),
            ),
        ],
      };
    },
  );
  return [account, ...groups];
}
