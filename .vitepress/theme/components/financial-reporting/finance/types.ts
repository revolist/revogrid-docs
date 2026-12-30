export type Currency = 'USD' | 'EUR' | 'GBP';
export type ReportingCurrency = Currency | 'local';
export type PeriodMode = 'monthly' | 'quarterly' | 'annual' | 'ytd' | 'rolling';
export type Comparison =
  'budget' | 'previous-year' | 'previous-period' | 'forecast';
export type ReportView = 'profit-loss' | 'balance-sheet' | 'cash-flow';
export type Measure = 'actual' | 'comparison' | 'variance' | 'variancePercent';
export type RowKind = 'group' | 'account' | 'calculated' | 'ratio';
export type Polarity = 'higher' | 'lower' | 'neutral';

export interface ReportPeriod {
  id: string;
  label: string;
  start: string;
  end: string;
}

export interface ReportOptions {
  entities?: readonly string[];
  departments?: readonly string[];
  regions?: readonly string[];
  currency?: ReportingCurrency;
  comparison?: Comparison;
  scenario?: string;
  overrides?: Readonly<Record<string, number>>;
}

export interface ReportCell {
  actual: number | null;
  comparison: number | null;
  variance: number | null;
  variancePercent: number | null;
  favorable: boolean | null;
  basis: 'actual' | 'forecast';
}

export interface ReportRow {
  id: string;
  label: string;
  depth: number;
  parentId?: string;
  kind: RowKind;
  polarity: Polarity;
  cells: Record<string, ReportCell>;
}

export interface LedgerRow {
  id: string;
  date: string;
  journalId: string;
  entity: string;
  entityName: string;
  region: string;
  department: string;
  account: string;
  accountId: string;
  counterparty: string;
  description: string;
  currency: Currency;
  localAmount: number;
  reportingAmount: number;
  costCenter: string;
  type: string;
  reference: string;
}

export interface DrillResult {
  total: number | null;
  rows: LedgerRow[];
  breakdown: { label: string; value: number | null }[];
  opening?: number;
  detail?: string;
}

export interface PlanningRow {
  id: string;
  accountId: string;
  account: string;
  entity: string;
  entityName: string;
  currency: Currency;
  department: string;
  values: Record<string, number>;
  baseline: Record<string, number>;
  historical: Record<string, number>;
}

export interface PivotFact {
  fiscalYear: string;
  quarter: string;
  month: string;
  region: string;
  country: string;
  entity: string;
  department: string;
  account: string;
  costCenter: string;
  product: string;
  customerSegment: string;
  scenario: string;
  actual: number;
  revenue: number;
  expenses: number;
  grossProfit: number;
  ebitda: number;
  netIncome: number;
  budget: number;
  forecast: number;
  variance: number;
}
