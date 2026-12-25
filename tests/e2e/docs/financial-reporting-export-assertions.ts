import assert from 'node:assert/strict';

type Sheet = readonly (readonly unknown[])[];

type SourcePosting = {
  date: string;
  journalId: string;
  entity: string;
  department: string;
  account: string;
  counterparty: string;
  description: string;
  currency: string;
  localAmount: number;
  reportingAmount: number;
  costCenter: string;
  type: string;
  reference: string;
};
const operatingAccounts = [
  'Engineering',
  'Infrastructure',
  'Product Development',
  'Advertising',
  'Sales Operations',
  'Commissions',
  'Finance',
  'Legal',
  'Human Resources',
] as const;
const otherAccounts = [
  'Depreciation & Amortization',
  'Interest Income',
  'Interest Expense',
  'Income Tax',
] as const;

const revenueAccounts = [
  'Enterprise Subscriptions',
  'Self-service Subscriptions',
  'Professional Services',
  'Other Revenue',
] as const;
const expenseAccounts = [
  'Cloud Infrastructure',
  'Customer Support',
  'Third-party Services',
] as const;

export function assertFinancialWorkbookReconciles(
  profit: Sheet,
  balance: Sheet,
  cash: Sheet,
  comparison: Sheet,
  details: Sheet,
  sourcePostings: readonly SourcePosting[],
) {
  function cents(value: unknown, label: string) {
    assert.equal(typeof value, 'number', label);
    assert.ok(Number.isFinite(value), label);
    const scaled = (value as number) * 100;
    const integer = Math.round(scaled);
    assert.ok(Number.isSafeInteger(integer), label);
    assert.ok(
      Math.abs(scaled - integer) < 0.00001,
      `${label}: fractional cent`,
    );
    return integer;
  }
  function column(sheet: Sheet, header: string) {
    const index = sheet[0]?.indexOf(header) ?? -1;
    assert.ok(index > 0, `Missing period header ${header}`);
    assert.equal(
      sheet[0].filter((value) => value === header).length,
      1,
      header,
    );
    return index;
  }
  function row(sheet: Sheet, name: string) {
    const matches = sheet.filter((entry) => entry[0] === name);
    assert.equal(matches.length, 1, `Expected one ${name} row`);
    return matches[0];
  }
  function amount(sheet: Sheet, name: string, index: number) {
    return cents(row(sheet, name)[index], name);
  }

  const header = details[0];
  assert.ok(header, 'Missing supporting details header');
  const expectedHeader = [
    'Date',
    'Journal',
    'Entity',
    'Department',
    'Account',
    'Counterparty',
    'Description',
    'Local currency',
    'Local amount',
    'Reporting amount (EUR)',
    'Cost center',
    'Type',
    'Reference',
  ];
  assert.deepEqual(header, expectedHeader);
  const expectedRows = sourcePostings
    .filter(({ date }) => date.startsWith('2026'))
    .map((post) =>
      JSON.stringify([
        post.date,
        post.journalId,
        post.entity,
        post.department,
        post.account,
        post.counterparty,
        post.description,
        post.currency,
        post.localAmount,
        post.reportingAmount,
        post.costCenter,
        post.type,
        post.reference,
      ]),
    )
    .sort();
  const actualRows = details
    .slice(1)
    .map((entry) =>
      JSON.stringify(
        entry.map((value, index) =>
          index === 8 || index === 9
            ? cents(value, 'Supporting amount')
            : value,
        ),
      ),
    )
    .sort();
  assert.equal(
    actualRows.length,
    expectedRows.length,
    'Complete source posting scope',
  );
  for (let index = 0; index < expectedRows.length; index++) {
    assert.equal(
      actualRows[index],
      expectedRows[index],
      'Source posting identity and amount',
    );
  }
  const field = (name: string) => {
    const index = header.indexOf(name);
    assert.ok(index >= 0, `Missing supporting details field ${name}`);
    return index;
  };
  const dateIndex = field('Date');
  const journalIndex = field('Journal');
  const currencyIndex = field('Local currency');
  const entityIndex = field('Entity');
  const accountIndex = field('Account');
  const localIndex = field('Local amount');
  const reportingIndex = field('Reporting amount (EUR)');

  const journals = new Map<
    string,
    {
      local: number;
      reporting: number;
      count: number;
      entity: unknown;
      currency: unknown;
    }
  >();
  const quarterSums = new Map<string, number>();
  for (const entry of details.slice(1)) {
    const journal = entry[journalIndex];
    const account = entry[accountIndex];
    const date = entry[dateIndex];
    assert.equal(typeof journal, 'string', 'Journal identity');
    assert.equal(typeof account, 'string', 'Account identity');
    assert.equal(typeof date, 'string', 'ISO posting date');
    assert.match(date as string, /^2026-\d\d-\d\d$/);
    const local = cents(entry[localIndex], `${journal} local amount`);
    const reporting = cents(
      entry[reportingIndex],
      `${journal} reporting amount`,
    );
    const previous = journals.get(journal as string) ?? {
      local: 0,
      reporting: 0,
      count: 0,
      entity: entry[entityIndex],
      currency: entry[currencyIndex],
    };
    assert.equal(previous.entity, entry[entityIndex], 'Journal entity');
    assert.equal(
      previous.currency,
      entry[currencyIndex],
      'Journal local currency',
    );
    previous.local += local;
    previous.reporting += reporting;
    previous.count++;
    journals.set(journal as string, previous);
    const month = Number((date as string).slice(5, 7));
    const quarter = Math.ceil(month / 3);
    const key = `${quarter}:${account}`;
    quarterSums.set(key, (quarterSums.get(key) ?? 0) + reporting);
  }
  assert.ok(journals.size > 0, 'Expected supporting journals');
  for (const [id, journal] of journals) {
    assert.equal(journal.count, 2, `${id} must have both posting legs`);
    assert.equal(
      journal.local,
      0,
      `${id} local debits and credits must balance`,
    );
    assert.equal(
      journal.reporting,
      0,
      `${id} reporting debits and credits must balance`,
    );
  }

  for (const [quarter, closingDate] of [
    [1, 'As of 31 Mar 2026'],
    [2, 'As of 30 Jun 2026'],
    [3, 'As of 30 Jun 2026'],
  ] as const) {
    const period = quarter === 3 ? 'YTD 2026' : `Q${quarter} 2026`;
    const profitColumn = column(profit, period);
    const cashColumn = column(cash, period);
    const comparisonColumn = column(comparison, period);
    const balanceColumn = column(balance, closingDate);
    for (const [sheet, col, headers] of [
      [profit, profitColumn, ['Actual', 'Budget', 'Variance', 'Var %']],
      [comparison, comparisonColumn, ['Actual', 'Budget', 'Variance', 'Var %']],
      [cash, cashColumn, ['Actual', 'Prior year', 'Variance', 'Var %']],
      [balance, balanceColumn, ['Closing', 'Opening', 'Change', 'Chg %']],
    ] as const) {
      assert.deepEqual(
        sheet[1].slice(col, col + 4),
        headers,
        `${period} measure headers`,
      );
    }
    const ledgerAmount = (name: string) => {
      if (quarter === 3) {
        return [1, 2].reduce(
          (sum, q) => sum + (quarterSums.get(`${q}:${name}`) ?? 0),
          0,
        );
      }
      const key = `${quarter}:${name}`;
      assert.ok(quarterSums.has(key), `Missing postings for ${key}`);
      return quarterSums.get(key)!;
    };
    for (const name of [...revenueAccounts, 'Interest Income']) {
      // The ledger uses signed debit/credit amounts; the statement presents
      // revenue (credit balances) as positive values.
      assert.equal(
        amount(profit, name, profitColumn),
        -ledgerAmount(name),
        `${period} ${name}`,
      );
    }
    for (const name of [
      ...expenseAccounts,
      ...operatingAccounts,
      ...otherAccounts.filter((name) => name !== 'Interest Income'),
    ]) {
      assert.equal(
        amount(profit, name, profitColumn),
        ledgerAmount(name),
        `${period} ${name}`,
      );
    }
    const revenue = revenueAccounts.reduce(
      (sum, name) => sum - ledgerAmount(name),
      0,
    );
    const cost = expenseAccounts.reduce(
      (sum, name) => sum + ledgerAmount(name),
      0,
    );
    const grossProfit = revenue - cost;
    assert.equal(amount(profit, 'Revenue', profitColumn), revenue, period);
    assert.equal(
      amount(profit, 'Gross Profit', profitColumn),
      grossProfit,
      period,
    );
    const grossMargin = row(profit, 'Gross Margin %')[profitColumn];
    assert.equal(typeof grossMargin, 'number');
    assert.ok(
      Math.abs((grossMargin as number) - grossProfit / revenue) <= 0.00005,
      `${period} gross margin should be weighted from totals to one basis point`,
    );
    const operating = operatingAccounts.reduce(
      (sum, name) => sum + ledgerAmount(name),
      0,
    );
    const ebitda = grossProfit - operating;
    const operatingIncome =
      ebitda - ledgerAmount('Depreciation & Amortization');
    const beforeTax =
      operatingIncome -
      ledgerAmount('Interest Income') -
      ledgerAmount('Interest Expense');
    const netIncome = beforeTax - ledgerAmount('Income Tax');
    for (const [name, expected] of [
      ['Cost of Revenue', cost],
      ['Operating Expenses', operating],
      ['EBITDA', ebitda],
      ['Operating Income', operatingIncome],
      ['Profit Before Tax', beforeTax],
      ['Net Income', netIncome],
    ] as const) {
      assert.equal(
        amount(profit, name, profitColumn),
        expected,
        `${period} ${name}`,
      );
    }
    for (const [name, numerator] of [
      ['EBITDA Margin %', ebitda],
      ['Net Margin %', netIncome],
    ] as const) {
      const ratio = row(profit, name)[profitColumn];
      assert.equal(typeof ratio, 'number', name);
      assert.ok(
        Math.abs((ratio as number) - numerator / revenue) <= 0.00005,
        name,
      );
    }
    for (const entry of profit.slice(2)) {
      const name = entry[0] as string;
      const actual = entry[profitColumn];
      assert.equal(typeof actual, 'number', name);
      assert.equal(
        row(comparison, name)[comparisonColumn],
        actual,
        `${period} ${name} budget sheet actual`,
      );
    }
    const previousCash = sourcePostings
      .filter(
        ({ date, account }) =>
          date < '2026-01-01' && account === 'Cash and Cash Equivalents',
      )
      .reduce((sum, post) => sum + post.reportingAmount, 0);
    const q1Cash = quarterSums.get('1:Cash and Cash Equivalents')!;
    const openingCash = amount(cash, 'Opening Cash Balance', cashColumn);
    assert.equal(
      openingCash,
      previousCash + (quarter === 2 ? q1Cash : 0),
      `${period} source opening cash`,
    );
    const closingCash = amount(cash, 'Closing Cash Balance', cashColumn);
    const cashMovement = ledgerAmount('Cash and Cash Equivalents');
    assert.equal(
      closingCash - openingCash,
      cashMovement,
      `${period} posted cash movement`,
    );
    assert.equal(
      amount(cash, 'Net Change in Cash', cashColumn) +
        amount(cash, 'Exchange Rate Effects', cashColumn),
      cashMovement,
      `${period} cash flow movement`,
    );
    assert.equal(
      amount(cash, 'Net Income', cashColumn),
      netIncome,
      `${period} cash flow net income`,
    );
    assert.equal(amount(cash, 'Cash Flow Check', cashColumn), 0);
    if (quarter !== 3) {
      assert.equal(
        amount(balance, 'Cash and Cash Equivalents', balanceColumn + 1),
        openingCash,
      );
      assert.equal(
        amount(balance, 'Cash and Cash Equivalents', balanceColumn + 2),
        cashMovement,
      );
    }
    assert.equal(
      amount(profit, 'Advertising', profitColumn + 2),
      amount(profit, 'Advertising', profitColumn) -
        amount(profit, 'Advertising', profitColumn + 1),
      `${period} signed expense variance`,
    );
    const assetAccounts = [
      'Cash and Cash Equivalents',
      'Accounts Receivable',
      'Inventory',
      'Prepaid Expenses',
      'Property and Equipment',
      'Intangible Assets',
      'Other Assets',
    ];
    const liabilityAccounts = [
      'Accounts Payable',
      'Accrued Expenses',
      'Short-term Debt',
      'Long-term Debt',
      'Other Liabilities',
    ];
    for (const [accounts, sign] of [
      [assetAccounts, 1],
      [liabilityAccounts, -1],
    ] as const) {
      for (const name of accounts) {
        const opening = sourcePostings
          .filter(
            ({ date, account }) => date < '2026-01-01' && account === name,
          )
          .reduce((sum, post) => sum + post.reportingAmount, 0);
        const closing =
          opening +
          (quarterSums.get(`1:${name}`) ?? 0) +
          (quarter === 1 ? 0 : (quarterSums.get(`2:${name}`) ?? 0));
        assert.equal(
          amount(balance, name, balanceColumn),
          sign * closing || 0,
          `${period} ${name} closing`,
        );
      }
    }
    assert.equal(
      amount(balance, 'Total Assets', balanceColumn),
      assetAccounts.reduce(
        (sum, name) => sum + amount(balance, name, balanceColumn),
        0,
      ),
    );
    assert.equal(
      amount(balance, 'Total Liabilities', balanceColumn),
      liabilityAccounts.reduce(
        (sum, name) => sum + amount(balance, name, balanceColumn),
        0,
      ),
    );
    assert.equal(
      amount(balance, 'Total Assets', balanceColumn),
      amount(balance, 'Total Liabilities', balanceColumn) +
        amount(balance, 'Total Equity', balanceColumn),
      `${period} balance sheet equation`,
    );
    assert.equal(amount(balance, 'Balance Sheet Check', balanceColumn), 0);
    assert.equal(
      amount(cash, 'Closing Cash Balance', cashColumn),
      amount(balance, 'Cash and Cash Equivalents', balanceColumn),
      `${period} closing cash ties to balance sheet`,
    );
  }
}
