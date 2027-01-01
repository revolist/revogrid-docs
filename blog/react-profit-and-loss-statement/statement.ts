export type Bucket = 'sales' | 'direct' | 'overhead' | 'tax';
export type Mapping = Partial<Record<string, Bucket>>;
export type Entry = { account: string; cents: number };

// The close checklist is independent of the incoming rows and their mappings.
export const aprilAccounts = ['4000', '5000', '5100', '6000', '7000'];

export const balances: Entry[] = [
  { account: '4000', cents: 10_000_000 }, // sales
  { account: '5000', cents: -5_000_000 }, // materials
  { account: '5100', cents: -800_000 }, // packing
  { account: '6000', cents: -2_000_000 }, // administration
  { account: '7000', cents: -400_000 }, // tax
];

export const base: Mapping = {
  '4000': 'sales',
  '5000': 'direct',
  '6000': 'overhead',
  '7000': 'tax',
};

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

// Keep the last two digits exact even at the safe-integer boundary.
export function formatCents(cents: number) {
  if (!Number.isSafeInteger(cents)) throw new Error('Expected integer cents');
  const fraction = String(Math.abs(cents % 100)).padStart(2, '0');
  return usd
    .formatToParts(Math.trunc(cents / 100))
    .map((part) => (part.type === 'fraction' ? fraction : part.value))
    .join('');
}

export function statement(
  entries: readonly Entry[],
  map: Mapping,
  requiredAccounts: readonly string[] = [],
) {
  const present = new Set<string>();
  for (const { account } of entries) {
    if (present.has(account)) {
      return {
        error: 'Duplicate balance for account ' + account + '. Check the feed.',
      } as const;
    }
    present.add(account);
  }
  const missing = requiredAccounts.find((account) => !present.has(account));
  if (missing !== undefined) {
    return {
      error: 'Missing balance for account ' + missing + '. Restore the feed.',
    } as const;
  }

  const sums = { sales: 0n, direct: 0n, overhead: 0n, tax: 0n };
  for (const { account, cents } of entries) {
    const bucket = Object.hasOwn(map, account) && map[account];
    if (typeof bucket !== 'string' || !Object.hasOwn(sums, bucket)) {
      return {
        error: 'Map account ' + account + ' before reporting.',
      } as const;
    }
    if (!Number.isSafeInteger(cents)) {
      return { error: 'Check the cents for account ' + account } as const;
    }
    sums[bucket] += BigInt(cents);
  }
  const gross = sums.sales + sums.direct;
  const operating = gross + sums.overhead;
  const net = operating + sums.tax;
  const lines = [
    { label: 'Revenue', cents: Number(sums.sales) },
    { label: 'Cost of sales', cents: Number(sums.direct) },
    { label: 'Gross profit', cents: Number(gross) },
    { label: 'Operating expenses', cents: Number(sums.overhead) },
    { label: 'Operating profit', cents: Number(operating) },
    { label: 'Income tax', cents: Number(sums.tax) },
    { label: 'Net income', cents: Number(net) },
  ];
  if (!lines.every(({ cents }) => Number.isSafeInteger(cents))) {
    return { error: 'Subtotal exceeds the safe integer range.' } as const;
  }
  return {
    gross: Number(gross),
    net: Number(net),
    margin: sums.sales > 0n ? Number(gross) / Number(sums.sales) : null,
    lines,
  };
}
