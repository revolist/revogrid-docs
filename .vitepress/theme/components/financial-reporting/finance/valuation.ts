import {
  ACCOUNT_LABELS,
  ENTITIES,
  INCOME,
  isIncomeCredit,
} from './accounts.ts';
import type { Entity } from './accounts.ts';
import { mulDiv, splitAmount } from './generator.ts';
import type { Journal } from './generator.ts';
import { ACTUAL_THROUGH, FIRST_MONTH, LAST_MONTH } from './periods.ts';
import type {
  Currency,
  LedgerRow,
  ReportOptions,
  ReportPeriod,
  ReportView,
} from './types.ts';
import { calculate } from './statements.ts';

export const USD_RATES = { USD: 10_000, EUR: 10_850, GBP: 12_650 };
export type Version = 'blended' | 'budget' | 'forecast' | 'actual';
export type Entries = Record<string, number>;
const incomeSigns = Object.fromEntries(
  INCOME.map((account) => [account.id, isIncomeCredit(account) ? -1 : 1]),
);
const workingCapital = [
  'receivables',
  'inventory',
  'prepaid-expenses',
  'payables',
  'accrued-expenses',
];

export function matchesEntity(entity: Entity, options: ReportOptions): boolean {
  return (
    (!options.entities?.length || options.entities.includes(entity.id)) &&
    (!options.regions?.length || options.regions.includes(entity.region))
  );
}

export function reportingCurrency(options: ReportOptions): Currency {
  if (options.currency !== 'local') return options.currency ?? 'USD';
  const scope = ENTITIES.filter((entity) => matchesEntity(entity, options));
  if (scope.length !== 1)
    throw new RangeError('Local currency requires exactly one legal entity.');
  return scope[0].currency;
}

export function translate(cents: number, from: Currency, to: Currency): number {
  return from === to ? cents : mulDiv(cents, USD_RATES[from], USD_RATES[to]);
}

export function planningId(entityId: string, accountId: string): string {
  return `${entityId}:${accountId}`;
}

export function planningKey(rowId: string, month: string): string {
  return `${rowId}:${month}`;
}

export function scenarioAmount(
  base: number,
  credit: boolean,
  scenario?: string,
): number {
  const optimistic = credit ? 10_850 : 9750;
  const conservative = credit ? 9200 : 10_280;
  const factor =
    scenario === 'Optimistic'
      ? optimistic
      : scenario === 'Conservative'
        ? conservative
        : 10_220;
  return mulDiv(base, factor);
}

export function matchesJournal(
  journal: Journal,
  options: ReportOptions,
): boolean {
  return (
    matchesEntity(journal.entity, options) &&
    (!options.departments?.length ||
      options.departments.includes(journal.department))
  );
}

export function journalAmount(
  journal: Journal,
  options: ReportOptions,
  version: Version,
): number {
  if (
    !journal.account ||
    version === 'actual' ||
    (version === 'blended' && journal.month <= ACTUAL_THROUGH)
  ) {
    return journal.amount;
  }
  const planId = planningKey(
    planningId(journal.entity.id, journal.account.id),
    journal.month,
  );
  const override =
    journal.month > ACTUAL_THROUGH ? options.overrides?.[planId] : undefined;
  let monthAmount = journal.plan;
  if (version !== 'budget') {
    monthAmount =
      Number.isSafeInteger(override) &&
      override! >= 0 &&
      override! <= 10_000_000_000
        ? override!
        : scenarioAmount(
            monthAmount,
            isIncomeCredit(journal.account),
            options.scenario,
          );
  }
  return mulDiv(
    splitAmount(monthAmount, journal.piece, journal.pieces),
    journal.fraction,
  );
}

export function isAvailable(period: ReportPeriod, version: Version): boolean {
  const limit = version === 'actual' ? ACTUAL_THROUGH : LAST_MONTH;
  return (
    period.start >= FIRST_MONTH &&
    period.end <= limit &&
    period.start <= period.end
  );
}

export function ledgerLegs(
  journal: Journal,
  local: number,
  currency: Currency,
): [LedgerRow, LedgerRow] {
  const reporting = translate(local, journal.entity.currency, currency);
  const base = {
    date: journal.date,
    journalId: journal.id,
    entity: journal.entity.id,
    entityName: journal.entity.name,
    region: journal.entity.region,
    department: journal.department,
    counterparty: journal.counterparty,
    description: `${journal.type} · ${ACCOUNT_LABELS[journal.account?.id ?? journal.debit]}`,
    currency: journal.entity.currency,
    costCenter: `${journal.entity.id.toUpperCase()}-${journal.department.slice(0, 3).toUpperCase()}`,
    type: journal.type,
    reference: `REF-${journal.id.slice(3)}`,
  };
  return [
    {
      ...base,
      id: `${journal.id}-d`,
      accountId: journal.debit,
      account: ACCOUNT_LABELS[journal.debit],
      localAmount: local,
      reportingAmount: reporting,
    },
    {
      ...base,
      id: `${journal.id}-c`,
      accountId: journal.credit,
      account: ACCOUNT_LABELS[journal.credit],
      localAmount: -local,
      reportingAmount: -reporting,
    },
  ];
}

export function expandLedgerRow(
  row: LedgerRow,
  splitIndex: number,
  numberOfSplits: number,
): LedgerRow {
  const suffix = `-${splitIndex + 1}`;
  return {
    ...row,
    id: row.id + suffix,
    journalId: row.journalId + suffix,
    reference: row.reference + suffix,
    localAmount: splitAmount(row.localAmount, splitIndex, numberOfSplits),
    reportingAmount: splitAmount(
      row.reportingAmount,
      splitIndex,
      numberOfSplits,
    ),
  };
}

function addPosting(target: Entries, journal: Journal, amount: number) {
  target[journal.debit] = (target[journal.debit] ?? 0) + amount;
  target[journal.credit] = (target[journal.credit] ?? 0) - amount;
}

function activityEarnings(entries: Entries, signs: Entries): Entries {
  return Object.fromEntries(
    Object.keys(signs).map((id) => [id, (entries[id] ?? 0) * signs[id]]),
  );
}

export interface PeriodActivity {
  opening: Entries;
  closing: Entries;
  activity: Entries;
  fiscalEarnings: number;
  cashTypes: Entries;
}

export function collect(
  journals: readonly Journal[],
  period: ReportPeriod,
  options: ReportOptions,
  version: Version,
): PeriodActivity {
  const currency = reportingCurrency(options);
  const opening: Entries = {};
  const closing: Entries = {};
  const activity: Entries = {};
  const cashTypes: Entries = {};
  let fiscalEarnings = 0;
  const fiscalStart = `${period.end.slice(0, 4)}-01`;
  for (const journal of journals) {
    if (journal.month > period.end || !matchesJournal(journal, options))
      continue;
    const local = journalAmount(journal, options, version);
    const amount = translate(local, journal.entity.currency, currency);
    addPosting(closing, journal, amount);
    if (journal.month >= fiscalStart) {
      if (incomeSigns[journal.debit]) fiscalEarnings -= amount;
      if (incomeSigns[journal.credit]) fiscalEarnings += amount;
    }
    if (journal.month < period.start) {
      addPosting(opening, journal, amount);
      continue;
    }
    addPosting(activity, journal, amount);
    const cash =
      journal.debit === 'cash'
        ? amount
        : journal.credit === 'cash'
          ? -amount
          : 0;
    cashTypes[journal.type] = (cashTypes[journal.type] ?? 0) + cash;
  }
  return { opening, closing, activity, fiscalEarnings, cashTypes };
}

export function statementValues(
  view: ReportView,
  { opening, closing, activity, fiscalEarnings, cashTypes }: PeriodActivity,
) {
  const earnings = activityEarnings(activity, incomeSigns);
  if (view === 'profit-loss') return calculate(view, earnings);
  if (view === 'balance-sheet') {
    const liabilities = [
      'payables',
      'accrued-expenses',
      'short-term-debt',
      'long-term-debt',
      'other-liabilities',
      'share-capital',
    ];
    const lifetimeEarnings = Object.keys(incomeSigns).reduce(
      (total, id) => total - (closing[id] ?? 0),
      0,
    );
    return calculate(view, {
      ...closing,
      ...Object.fromEntries(liabilities.map((id) => [id, -(closing[id] ?? 0)])),
      'retained-earnings':
        lifetimeEarnings - fiscalEarnings - (closing.dividends ?? 0),
      'current-period-earnings': fiscalEarnings,
    });
  }
  const netIncome = calculate('profit-loss', earnings).get('net-income') ?? 0;
  return calculate(view, {
    'opening-cash': opening.cash ?? 0,
    'net-income': netIncome,
    depreciation: earnings.depreciation,
    'working-capital': -workingCapital.reduce(
      (total, id) => total + (activity[id] ?? 0),
      0,
    ),
    capex: cashTypes['Capital expenditure'] ?? 0,
    disposals: cashTypes['Disposal at carrying value'] ?? 0,
    borrowings: cashTypes['Loan proceeds'] ?? 0,
    repayments: cashTypes['Loan repayment'] ?? 0,
    dividends: cashTypes.Dividend ?? 0,
    'ledger-closing-cash': closing.cash ?? 0,
    'fx-effect': 0,
  });
}
