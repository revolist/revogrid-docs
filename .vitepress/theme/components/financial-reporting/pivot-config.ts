import type {
  PivotConfig,
  PivotConfigDimension,
  PivotConfigValue,
} from '@revolist/pivot';
import type { Currency, PivotFact } from './finance/types';

const fieldLabels = {
  fiscalYear: 'Fiscal year',
  quarter: 'Quarter',
  month: 'Month',
  region: 'Region',
  country: 'Country',
  entity: 'Legal entity',
  department: 'Department',
  account: 'Account',
  costCenter: 'Cost center',
  product: 'Product',
  customerSegment: 'Customer segment',
  scenario: 'Scenario',
  actual: 'Actual to date',
  revenue: 'Revenue',
  expenses: 'Expenses',
  grossProfit: 'Gross profit',
  ebitda: 'EBITDA',
  netIncome: 'Net income',
  budget: 'Budget',
  forecast: 'Forecast',
  variance: 'Closed-period variance',
} satisfies Record<keyof PivotFact, string>;

type Measure =
  | keyof Pick<
      PivotFact,
      | 'actual'
      | 'revenue'
      | 'expenses'
      | 'grossProfit'
      | 'ebitda'
      | 'netIncome'
      | 'budget'
      | 'forecast'
      | 'variance'
    >
  | 'margin';

const sum = (values: unknown[]) =>
  values.reduce<number>(
    (total, value) => total + Math.round(Number(value ?? 0) * 100),
    0,
  ) / 100;

export const pivotFields: PivotConfigDimension[] = Object.entries(
  fieldLabels,
).map(([prop, name]) => ({
  prop,
  name,
  size: [
    'fiscalYear',
    'quarter',
    'month',
    'region',
    'country',
    'entity',
    'department',
    'account',
    'costCenter',
    'product',
    'customerSegment',
    'scenario',
  ].includes(prop)
    ? 210
    : undefined,
  sortable: true,
  aggregators: { sum },
}));

export const pivotPresets = {
  'Revenue by Region': {
    rows: ['region', 'country'],
    columns: ['quarter'],
    values: ['revenue'],
  },
  'Expenses by Department': {
    rows: ['department', 'account'],
    columns: ['quarter'],
    values: ['expenses'],
  },
  'Profitability by Product': {
    rows: ['product', 'customerSegment'],
    columns: ['quarter'],
    values: ['revenue', 'grossProfit', 'margin'],
  },
  'Actual versus Budget': {
    rows: ['entity', 'department'],
    columns: ['quarter'],
    values: ['actual', 'budget', 'forecast', 'variance'],
  },
  'Quarterly Financial Performance': {
    rows: ['fiscalYear'],
    columns: ['quarter'],
    values: ['revenue', 'grossProfit', 'ebitda', 'netIncome'],
  },
} satisfies Record<
  string,
  {
    rows: (keyof PivotFact)[];
    columns: (keyof PivotFact)[];
    values: Measure[];
  }
>;

export type PivotPreset = keyof typeof pivotPresets;
export type PivotLayout = Pick<
  PivotConfig,
  | 'rows'
  | 'columns'
  | 'values'
  | 'filters'
  | 'filterSelections'
  | 'expanded'
  | 'expandedKeyEncoding'
>;

export interface PivotWorkspaceDraft {
  preset: PivotPreset;
  layout?: PivotLayout;
}

export function capturePivotLayout(config: PivotLayout): PivotLayout {
  const {
    rows,
    columns,
    values,
    filters,
    filterSelections,
    expanded,
    expandedKeyEncoding,
  } = config;
  return {
    rows,
    columns,
    values,
    filters,
    filterSelections,
    expanded,
    expandedKeyEncoding,
  };
}

export function createPivotLayout(
  preset: PivotPreset,
  currency: Currency,
): PivotLayout {
  const definition = pivotPresets[preset];
  return {
    rows: [...definition.rows],
    columns: [...definition.columns],
    values: definition.values.map((measure) =>
      createMeasure(measure, currency),
    ),
    filters: ['fiscalYear', 'scenario'],
  };
}

function createMeasure(measure: Measure, currency: Currency): PivotConfigValue {
  if (measure === 'margin') {
    return {
      id: 'margin',
      prop: 'grossProfit',
      label: 'Gross margin',
      aggregator: 'sum',
      calculation: {
        type: 'formula',
        expression: {
          type: 'binary',
          operator: '/',
          left: { type: 'measure', id: 'grossProfit' },
          right: { type: 'measure', id: 'revenue' },
        },
      },
      format: { preset: 'percent', options: { maximumFractionDigits: 1 } },
    };
  }
  return {
    id: measure,
    prop: measure,
    label: fieldLabels[measure],
    aggregator: 'sum',
    format: {
      preset: 'currency',
      currency,
      options: { maximumFractionDigits: 0 },
    },
  };
}

export function formatPivotLayout(
  layout: PivotLayout,
  currency: Currency,
): PivotLayout {
  const ids = new Set(layout.values.map(({ id }) => id));
  const values = layout.values
    .filter(
      ({ id }) =>
        id !== 'margin' || (ids.has('revenue') && ids.has('grossProfit')),
    )
    .map((value) =>
      value.format?.preset === 'currency'
        ? { ...value, format: { ...value.format, currency } }
        : value,
    );
  return { ...layout, values };
}
