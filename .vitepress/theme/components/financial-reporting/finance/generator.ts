import { ENTITIES, INCOME, isIncomeCredit } from './accounts.ts';
import type { Department, Entity, IncomeAccount } from './accounts.ts';
import { MONTHS } from './periods.ts';

export interface Journal {
  id: string;
  month: string;
  date: string;
  entity: Entity;
  department: Department;
  debit: string;
  credit: string;
  amount: number;
  plan: number;
  account?: IncomeAccount;
  piece: number;
  pieces: number;
  fraction: number;
  type: string;
  counterparty: string;
}

const invoiceParties = [
  'Atlas Workspace',
  'Northstar Logistics',
  'Cedar Retail',
  'Keystone Capital',
  'Sable Infrastructure',
  'Waveform Health',
];
const suppliers = [
  'Vantage Cloud',
  'Brightline Media',
  'Aster Consulting',
  'Forge Partners',
  'Redwood Services',
  'Cobalt Networks',
];
export const OPENING_MONTH = '2023-12';

export function mulDiv(
  value: number,
  numerator: number,
  denominator = 10_000,
): number {
  const product = value * numerator;
  if (!Number.isSafeInteger(product)) {
    const magnitude = BigInt(Math.abs(value)) * BigInt(Math.abs(numerator));
    return (
      Math.sign(value) *
      Math.sign(numerator) *
      Number(
        (magnitude + BigInt(Math.floor(denominator / 2))) / BigInt(denominator),
      )
    );
  }
  return (
    Math.sign(product) *
    Math.floor((Math.abs(product) + Math.floor(denominator / 2)) / denominator)
  );
}

export function splitAmount(
  amount: number,
  piece: number,
  pieces: number,
): number {
  const quotient = Math.trunc(amount / pieces);
  return quotient + (piece < Math.abs(amount % pieces) ? Math.sign(amount) : 0);
}

function seededNoise(seed: number, key: number): number {
  const mixed = Math.imul(key ^ seed, 0x45d9f3b);
  return ((Math.imul(mixed ^ (mixed >>> 16), 0x45d9f3b) >>> 0) % 1201) - 600;
}

type Posting = Pick<
  Journal,
  'debit' | 'credit' | 'amount' | 'type' | 'department'
>;

function additionalPostings(entity: Entity, month: string): Posting[] {
  const treasury = (
    debit: string,
    credit: string,
    units: number,
    type: string,
  ): Posting => ({
    debit,
    credit,
    // The entity weight scales base-entity local units and converts to cents.
    amount: units * entity.weight,
    type,
    department: 'Corporate',
  });
  if (month === OPENING_MONTH) {
    return [
      treasury('cash', 'share-capital', 4_900_000, 'Opening capital'),
      treasury('cash', 'long-term-debt', 2_500_000, 'Opening debt'),
      treasury('property-equipment', 'cash', 2_650_000, 'Opening equipment'),
      treasury('intangible', 'cash', 320_000, 'Opening software'),
      treasury('other-assets', 'cash', 86_000, 'Opening deposits'),
      treasury('inventory', 'payables', 175_000, 'Opening inventory'),
    ];
  }
  const monthNumber = Number(month.slice(5));
  const postings = [
    treasury(
      'property-equipment',
      'cash',
      monthNumber % 3 === 0 ? 180_000 : 74_000,
      'Capital expenditure',
    ),
    treasury('long-term-debt', 'cash', 28_000, 'Loan repayment'),
    treasury('prepaid-expenses', 'cash', 1_700, 'Prepaids'),
    treasury(
      'inventory',
      'payables',
      monthNumber % 2 ? 10_500 : 7_900,
      'Stock purchase',
    ),
    treasury('payables', 'cash', 8_100, 'Supplier payment'),
  ];
  if (monthNumber === 3)
    postings.push(treasury('cash', 'long-term-debt', 275_000, 'Loan proceeds'));
  if (monthNumber === 6)
    postings.push(treasury('dividends', 'cash', 155_000, 'Dividend'));
  if (monthNumber === 9)
    postings.push(
      treasury(
        'cash',
        'property-equipment',
        43_000,
        'Disposal at carrying value',
      ),
    );
  return postings;
}

function monthlyActivity(
  account: IncomeAccount,
  entity: Entity,
  month: string,
  index: number,
  seed: number,
) {
  const monthIndex = Number(month.slice(5)) - 1;
  const yearIndex = Number(month.slice(0, 4)) - 2024;
  const seasonalRevenue = [
    9100, 9300, 10300, 9700, 10100, 10700, 9800, 9600, 10900, 10500, 11200,
    12200,
  ];
  const season =
    account.group === 'revenue'
      ? seasonalRevenue[monthIndex]
      : 9750 + (monthIndex % 3) * 295;
  const plan = mulDiv(
    account.monthly * entity.weight,
    season + yearIndex * 950,
  );
  const event =
    account.id === 'advertising' && month === '2026-05' && entity.id === 'us'
      ? 5600
      : 0;
  const market = account.group === 'revenue' && entity.id === 'de' ? -430 : 0;
  const actual = mulDiv(
    plan,
    10_000 + event + market + seededNoise(seed, index),
  );
  return { actual, plan, unusual: event > 0 };
}

function incomePostings(
  account: IncomeAccount,
  actual: number,
  unusual: boolean,
): (Posting & { primary: boolean; fraction: number })[] {
  const department = account.department;
  if (account.group === 'revenue') {
    return [
      {
        debit: 'receivables',
        credit: account.id,
        amount: actual,
        type: 'Customer invoice',
        department,
        primary: true,
        fraction: 10_000,
      },
      {
        debit: 'cash',
        credit: 'receivables',
        amount: mulDiv(actual, 9560),
        type: 'Customer receipt',
        department,
        primary: false,
        fraction: 9560,
      },
    ];
  }
  if (account.id === 'depreciation') {
    return [
      {
        debit: account.id,
        credit: 'property-equipment',
        amount: actual,
        type: 'Depreciation',
        department,
        primary: true,
        fraction: 10_000,
      },
    ];
  }
  if (account.id === 'interest-income') {
    return [
      {
        debit: 'cash',
        credit: account.id,
        amount: actual,
        type: 'Interest receipt',
        department,
        primary: true,
        fraction: 10_000,
      },
    ];
  }
  const liability =
    account.id.includes('payroll') || account.id === 'income-tax'
      ? 'accrued-expenses'
      : 'payables';
  return [
    {
      debit: account.id,
      credit: liability,
      amount: actual,
      type: unusual ? 'Campaign true-up' : 'Expense accrual',
      department,
      primary: true,
      fraction: 10_000,
    },
    {
      debit: liability,
      credit: 'cash',
      amount: mulDiv(actual, 9780),
      type: 'Cash disbursement',
      department,
      primary: false,
      fraction: 9780,
    },
  ];
}

export function generateJournal(seed: number): Journal[] {
  const result: Journal[] = [];
  let sequence = 0;
  for (const month of [OPENING_MONTH, ...MONTHS]) {
    for (const entity of ENTITIES) {
      function post(
        posting: Posting,
        plan: number,
        detail: Partial<Journal> = {},
      ) {
        const serial = ++sequence;
        result.push({
          id: `JE-${String(serial).padStart(6, '0')}`,
          date: `${month}-${String(1 + (serial % 27)).padStart(2, '0')}`,
          month,
          entity,
          ...posting,
          plan,
          piece: 0,
          pieces: 1,
          fraction: 10_000,
          counterparty: 'Meridian Treasury',
          ...detail,
        });
      }
      for (const posting of additionalPostings(entity, month))
        post(posting, posting.amount);
      if (month === OPENING_MONTH) continue;
      for (const account of INCOME) {
        const { actual, plan, unusual } = monthlyActivity(
          account,
          entity,
          month,
          sequence,
          seed,
        );
        const pieces = account.group === 'other' ? 1 : 4;
        const parties = isIncomeCredit(account) ? invoiceParties : suppliers;
        const firstPiece = unusual ? 0 : -1;
        const trueUp = unusual ? mulDiv(actual, 4200) : 0;
        for (let piece = 0; piece < pieces; piece++) {
          const base = splitAmount(actual - trueUp, piece, pieces);
          const pieceActual = piece === firstPiece ? base + trueUp : base;
          const party =
            piece === firstPiece
              ? 'Brightline Media'
              : parties[(sequence + piece) % parties.length];
          const bookedDay = 1 + (sequence % 24);
          for (const posting of incomePostings(
            account,
            pieceActual,
            piece === firstPiece,
          )) {
            const day = bookedDay + (posting.primary ? 0 : 2);
            post(posting, plan, {
              account,
              date: `${month}-${String(day).padStart(2, '0')}`,
              counterparty: party,
              piece,
              pieces,
              fraction: posting.fraction,
            });
          }
        }
      }
    }
  }
  return result;
}
