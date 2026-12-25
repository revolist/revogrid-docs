import { ACCOUNT_LABELS, INCOME, line, terms } from './accounts.ts';
import type { Definition } from './accounts.ts';
import type { ReportView } from './types.ts';
import { mulDiv } from './generator.ts';

const incomeLeaf = (id: string, depth = 0, parentId?: string): Definition => {
  const account = INCOME.find((item) => item.id === id)!;
  const polarity =
    account.group === 'revenue' || id === 'interest-income'
      ? 'higher'
      : 'lower';
  return line(id, account.label, 'account', { depth, parentId, polarity });
};

const incomeGroup = (
  id: string,
  label: string,
  children: string[],
  depth = 0,
  parentId?: string,
  polarity: Definition['polarity'] = 'lower',
) =>
  line(id, label, 'group', {
    terms: terms(...children),
    depth,
    parentId,
    polarity,
  });
const calculation = (id: string, label: string, ...components: string[]) =>
  line(id, label, 'calculated', {
    terms: terms(...components),
    polarity: 'higher',
  });
const margin = (id: string, label: string, numerator: string) =>
  line(id, label, 'ratio', {
    ratio: [numerator, 'revenue'],
    polarity: 'higher',
  });

const productRevenue = [
  'enterprise-subscriptions',
  'self-service',
  'professional-services',
];
const groupAccounts = (group: string) =>
  INCOME.filter((account) => account.group === group).map(
    (account) => account.id,
  );
const costs = groupAccounts('cost-of-revenue');
const operating = [
  { id: 'research', label: 'Research & Development' },
  { id: 'sales', label: 'Sales & Marketing' },
  { id: 'admin', label: 'General & Administrative' },
];

const profitLoss = [
  incomeGroup(
    'revenue',
    'Revenue',
    ['product-revenue', 'other-revenue'],
    0,
    undefined,
    'higher',
  ),
  incomeGroup(
    'product-revenue',
    'Product Revenue',
    productRevenue,
    1,
    'revenue',
    'higher',
  ),
  ...productRevenue.map((id) => incomeLeaf(id, 2, 'product-revenue')),
  incomeLeaf('other-revenue', 1, 'revenue'),
  incomeGroup('cost-of-revenue', 'Cost of Revenue', costs),
  ...costs.map((id) => incomeLeaf(id, 1, 'cost-of-revenue')),
  calculation('gross-profit', 'Gross Profit', 'revenue', '-cost-of-revenue'),
  margin('gross-margin', 'Gross Margin %', 'gross-profit'),
  incomeGroup(
    'operating-expenses',
    'Operating Expenses',
    operating.map(({ id }) => id),
  ),
  ...operating.flatMap(({ id, label }) => [
    incomeGroup(id, label, groupAccounts(id), 1, 'operating-expenses'),
    ...groupAccounts(id).map((account) => incomeLeaf(account, 2, id)),
  ]),
  calculation('ebitda', 'EBITDA', 'gross-profit', '-operating-expenses'),
  margin('ebitda-margin', 'EBITDA Margin %', 'ebitda'),
  incomeLeaf('depreciation'),
  calculation(
    'operating-income',
    'Operating Income',
    'ebitda',
    '-depreciation',
  ),
  incomeLeaf('interest-income'),
  incomeLeaf('interest-expense'),
  calculation(
    'profit-before-tax',
    'Profit Before Tax',
    'operating-income',
    'interest-income',
    '-interest-expense',
  ),
  incomeLeaf('income-tax'),
  calculation('net-income', 'Net Income', 'profit-before-tax', '-income-tax'),
  margin('net-margin', 'Net Margin %', 'net-income'),
];

const balanceSection = (
  id: string,
  label: string,
  children: string[],
  parentId: string,
) => [
  line(id, label, 'group', { terms: terms(...children), depth: 1, parentId }),
  ...children.map((account) =>
    line(account, ACCOUNT_LABELS[account], 'account', {
      depth: 2,
      parentId: id,
    }),
  ),
];

const balanceSheet = [
  line('total-assets', 'Total Assets', 'group', {
    terms: terms('current-assets', 'non-current-assets'),
  }),
  ...balanceSection(
    'current-assets',
    'Current Assets',
    ['cash', 'receivables', 'inventory', 'prepaid-expenses'],
    'total-assets',
  ),
  ...balanceSection(
    'non-current-assets',
    'Non-current Assets',
    ['property-equipment', 'intangible', 'other-assets'],
    'total-assets',
  ),
  line('total-liabilities', 'Total Liabilities', 'group', {
    terms: terms('current-liabilities', 'non-current-liabilities'),
  }),
  ...balanceSection(
    'current-liabilities',
    'Current Liabilities',
    ['payables', 'accrued-expenses', 'short-term-debt'],
    'total-liabilities',
  ),
  ...balanceSection(
    'non-current-liabilities',
    'Non-current Liabilities',
    ['long-term-debt', 'other-liabilities'],
    'total-liabilities',
  ),
  line('total-equity', 'Total Equity', 'group', {
    terms: terms(
      'share-capital',
      'retained-earnings',
      'current-period-earnings',
    ),
  }),
  line('share-capital', 'Share Capital', 'account', {
    depth: 1,
    parentId: 'total-equity',
  }),
  line('retained-earnings', 'Retained Earnings', 'calculated', {
    depth: 1,
    parentId: 'total-equity',
  }),
  line('current-period-earnings', 'Current Period Earnings', 'calculated', {
    depth: 1,
    parentId: 'total-equity',
  }),
  line('balance-check', 'Balance Sheet Check', 'calculated', {
    terms: terms('total-assets', '-total-liabilities', '-total-equity'),
  }),
];

const cashSection = (
  id: string,
  label: string,
  children: [string, string][],
) => [
  line(id, label, 'group', {
    terms: terms(...children.map(([child]) => child)),
  }),
  ...children.map(([child, title]) =>
    line(child, title, 'calculated', { depth: 1, parentId: id }),
  ),
];

export const workingCapitalComponents = [
  {
    id: 'working-receivables',
    label: 'Receivables',
    accounts: ['receivables'],
  },
  {
    id: 'working-inventory-prepaids',
    label: 'Inventory and Prepaid Expenses',
    accounts: ['inventory', 'prepaid-expenses'],
  },
  {
    id: 'working-payables-accruals',
    label: 'Payables and Accruals',
    accounts: ['payables', 'accrued-expenses'],
  },
] as const;

const cashFlow = [
  line('opening-cash', 'Opening Cash Balance', 'calculated'),
  ...cashSection('operating-activities', 'Operating Activities', [
    ['net-income', 'Net Income'],
    ['depreciation', 'Depreciation & Amortization'],
    ['working-capital', 'Changes in Working Capital'],
  ]).map((definition) =>
    definition.id === 'working-capital'
      ? line(definition.id, definition.label, 'group', {
          depth: definition.depth,
          parentId: definition.parentId,
          terms: terms(...workingCapitalComponents.map(({ id }) => id)),
        })
      : definition,
  ),
  ...workingCapitalComponents.map(({ id, label }) =>
    line(id, label, 'calculated', { depth: 2, parentId: 'working-capital' }),
  ),
  ...cashSection('investing-activities', 'Investing Activities', [
    ['capex', 'Capital Expenditure'],
    ['disposals', 'Asset Disposals'],
  ]),
  ...cashSection('financing-activities', 'Financing Activities', [
    ['borrowings', 'Borrowings'],
    ['repayments', 'Loan Repayments'],
    ['dividends', 'Dividends'],
  ]),
  line('net-cash-movement', 'Net Change in Cash', 'calculated', {
    terms: terms(
      'operating-activities',
      'investing-activities',
      'financing-activities',
    ),
  }),
  line('fx-effect', 'Exchange Rate Effects', 'calculated'),
  line('closing-cash', 'Closing Cash Balance', 'calculated', {
    terms: terms('opening-cash', 'net-cash-movement', 'fx-effect'),
  }),
  line('cash-check', 'Cash Flow Check', 'calculated', {
    terms: terms('ledger-closing-cash', '-closing-cash'),
  }),
];

export const STATEMENTS: Record<ReportView, readonly Definition[]> = {
  'profit-loss': profitLoss,
  'balance-sheet': balanceSheet,
  'cash-flow': cashFlow,
};

export function calculate(view: ReportView, values: Record<string, number>) {
  const definitions = new Map(
    STATEMENTS[view].map((definition) => [definition.id, definition]),
  );
  const result = new Map<string, number | null>();
  function value(id: string): number | null {
    if (result.has(id)) return result.get(id)!;
    const definition = definitions.get(id);
    if (definition?.ratio) {
      const [numerator, denominator] = definition.ratio.map(value);
      const ratioValue =
        denominator && numerator !== null
          ? mulDiv(numerator, 10_000, denominator)
          : null;
      result.set(id, ratioValue);
      return ratioValue;
    }
    const computed = definition?.terms
      ? definition.terms.reduce(
          (total, [child, sign]) => total + (value(child) ?? 0) * sign,
          0,
        )
      : (values[id] ?? 0);
    result.set(id, computed);
    return computed;
  }
  for (const id of definitions.keys()) value(id);
  return result;
}
