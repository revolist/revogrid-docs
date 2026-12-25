import assert from 'node:assert/strict';

type Sheet = readonly (readonly unknown[])[];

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
) {
  function cents(value: unknown, label: string) {
    assert.equal(typeof value, 'number', label);
    assert.ok(Number.isFinite(value), label);
    return Math.round((value as number) * 100);
  }
  function column(sheet: Sheet, header: string) {
    const index = sheet[0]?.indexOf(header) ?? -1;
    assert.ok(index > 0, `Missing period header ${header}`);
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
  ] as const) {
    const period = `Q${quarter} 2026`;
    const profitColumn = column(profit, period);
    const cashColumn = column(cash, period);
    const comparisonColumn = column(comparison, period);
    const balanceColumn = column(balance, closingDate);
    const ledgerAmount = (name: string) => {
      const key = `${quarter}:${name}`;
      assert.ok(quarterSums.has(key), `Missing postings for ${key}`);
      return quarterSums.get(key)!;
    };
    for (const name of revenueAccounts) {
      // The ledger uses signed debit/credit amounts; the statement presents
      // revenue (credit balances) as positive values.
      assert.equal(
        amount(profit, name, profitColumn),
        -ledgerAmount(name),
        `${period} ${name}`,
      );
    }
    for (const name of [...expenseAccounts, 'Advertising']) {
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
    assert.equal(amount(comparison, 'Revenue', comparisonColumn), revenue);
    assert.equal(
      amount(profit, 'Advertising', profitColumn + 2),
      amount(profit, 'Advertising', profitColumn) -
        amount(profit, 'Advertising', profitColumn + 1),
      `${period} signed expense variance`,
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
