import type { Currency, Polarity, RowKind } from './types.ts';

export const ENTITIES = [
  {
    id: 'us',
    name: 'Meridian Systems Inc.',
    region: 'North America',
    country: 'United States',
    currency: 'USD',
    weight: 100,
  },
  {
    id: 'gb',
    name: 'Meridian UK Ltd.',
    region: 'Europe',
    country: 'United Kingdom',
    currency: 'GBP',
    weight: 42,
  },
  {
    id: 'de',
    name: 'Meridian DACH GmbH',
    region: 'Europe',
    country: 'Germany',
    currency: 'EUR',
    weight: 35,
  },
  {
    id: 'nl',
    name: 'Meridian Benelux BV',
    region: 'Europe',
    country: 'Netherlands',
    currency: 'EUR',
    weight: 20,
  },
] as const satisfies readonly {
  id: string;
  name: string;
  region: string;
  country: string;
  currency: Currency;
  weight: number;
}[];

export type Entity = (typeof ENTITIES)[number];
export const DEPARTMENTS = [
  'Commercial',
  'Operations',
  'Engineering',
  'Marketing',
  'Corporate',
] as const;
export type Department = (typeof DEPARTMENTS)[number];
export const SCENARIOS = ['Base Case', 'Optimistic', 'Conservative'] as const;

export interface IncomeAccount {
  id: string;
  label: string;
  department: Department;
  group:
    'revenue' | 'cost-of-revenue' | 'research' | 'sales' | 'admin' | 'other';
  monthly: number;
  product?: string;
}

export const INCOME: readonly IncomeAccount[] = [
  {
    id: 'enterprise-subscriptions',
    label: 'Enterprise Subscriptions',
    department: 'Commercial',
    group: 'revenue',
    monthly: 1_090_000,
    product: 'Meridian Enterprise',
  },
  {
    id: 'self-service',
    label: 'Self-service Subscriptions',
    department: 'Commercial',
    group: 'revenue',
    monthly: 490_000,
    product: 'Meridian Cloud',
  },
  {
    id: 'professional-services',
    label: 'Professional Services',
    department: 'Commercial',
    group: 'revenue',
    monthly: 230_000,
    product: 'Implementation Services',
  },
  {
    id: 'other-revenue',
    label: 'Other Revenue',
    department: 'Commercial',
    group: 'revenue',
    monthly: 88_000,
  },
  {
    id: 'cloud-infrastructure',
    label: 'Cloud Infrastructure',
    department: 'Operations',
    group: 'cost-of-revenue',
    monthly: 290_000,
    product: 'Meridian Cloud',
  },
  {
    id: 'customer-support',
    label: 'Customer Support',
    department: 'Operations',
    group: 'cost-of-revenue',
    monthly: 130_000,
    product: 'Meridian Enterprise',
  },
  {
    id: 'third-party-services',
    label: 'Third-party Services',
    department: 'Operations',
    group: 'cost-of-revenue',
    monthly: 78_000,
    product: 'Implementation Services',
  },
  {
    id: 'engineering-payroll',
    label: 'Engineering',
    department: 'Engineering',
    group: 'research',
    monthly: 222_000,
  },
  {
    id: 'research-infrastructure',
    label: 'Infrastructure',
    department: 'Engineering',
    group: 'research',
    monthly: 56_000,
  },
  {
    id: 'product-development',
    label: 'Product Development',
    department: 'Engineering',
    group: 'research',
    monthly: 99_000,
  },
  {
    id: 'advertising',
    label: 'Advertising',
    department: 'Marketing',
    group: 'sales',
    monthly: 116_000,
  },
  {
    id: 'sales-operations',
    label: 'Sales Operations',
    department: 'Marketing',
    group: 'sales',
    monthly: 57_000,
  },
  {
    id: 'commissions',
    label: 'Commissions',
    department: 'Marketing',
    group: 'sales',
    monthly: 99_000,
  },
  {
    id: 'finance',
    label: 'Finance',
    department: 'Corporate',
    group: 'admin',
    monthly: 53_000,
  },
  {
    id: 'legal',
    label: 'Legal',
    department: 'Corporate',
    group: 'admin',
    monthly: 33_000,
  },
  {
    id: 'hr',
    label: 'Human Resources',
    department: 'Corporate',
    group: 'admin',
    monthly: 43_000,
  },
  {
    id: 'depreciation',
    label: 'Depreciation & Amortization',
    department: 'Corporate',
    group: 'other',
    monthly: 43_000,
  },
  {
    id: 'interest-income',
    label: 'Interest Income',
    department: 'Corporate',
    group: 'other',
    monthly: 6_000,
  },
  {
    id: 'interest-expense',
    label: 'Interest Expense',
    department: 'Corporate',
    group: 'other',
    monthly: 18_000,
  },
  {
    id: 'income-tax',
    label: 'Income Tax',
    department: 'Corporate',
    group: 'other',
    monthly: 61_000,
  },
];

export const BALANCE_ACCOUNTS: Record<string, string> = {
  cash: 'Cash and Cash Equivalents',
  receivables: 'Accounts Receivable',
  inventory: 'Inventory',
  'prepaid-expenses': 'Prepaid Expenses',
  'property-equipment': 'Property and Equipment',
  intangible: 'Intangible Assets',
  'other-assets': 'Other Assets',
  payables: 'Accounts Payable',
  'accrued-expenses': 'Accrued Expenses',
  'short-term-debt': 'Short-term Debt',
  'long-term-debt': 'Long-term Debt',
  'other-liabilities': 'Other Liabilities',
  'share-capital': 'Share Capital',
  dividends: 'Dividends',
};

export const ACCOUNT_LABELS = {
  ...BALANCE_ACCOUNTS,
  ...Object.fromEntries(INCOME.map(({ id, label }) => [id, label])),
};

export function isIncomeCredit(account: IncomeAccount): boolean {
  return account.group === 'revenue' || account.id === 'interest-income';
}

export interface Definition {
  id: string;
  label: string;
  kind: RowKind;
  depth: number;
  parentId?: string;
  polarity: Polarity;
  terms?: readonly [string, number][];
  ratio?: readonly [string, string];
}

export function line(
  id: string,
  label: string,
  kind: RowKind,
  options: Partial<Definition> = {},
): Definition {
  return { id, label, kind, depth: 0, polarity: 'neutral', ...options };
}

export function terms(...ids: string[]): [string, number][] {
  return ids.map((id) => [id.replace(/^-/, ''), id.startsWith('-') ? -1 : 1]);
}
