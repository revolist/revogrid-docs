export type Bucket = 'sales' | 'direct' | 'overhead' | 'tax';
export type Mapping = Partial<Record<string, Bucket>>;
export type Entry = { account: string; cents: number };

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

export function statement(entries: Entry[], map: Mapping) {
  const sums = { sales: 0, direct: 0, overhead: 0, tax: 0 };
  for (const { account, cents } of entries) {
    const bucket = Object.hasOwn(map, account) && map[account];
    if (!bucket || !Object.hasOwn(sums, bucket)) {
      return {
        error: 'Map account ' + account + ' before reporting.',
      } as const;
    }
    if (
      !Number.isSafeInteger(cents) ||
      !Number.isSafeInteger(sums[bucket] + cents)
    ) {
      return { error: 'Check the cents for account ' + account } as const;
    }
    sums[bucket] += cents;
  }
  const gross = sums.sales + sums.direct;
  const operating = gross + sums.overhead;
  const net = operating + sums.tax;
  if (![gross, operating, net].every(Number.isSafeInteger)) {
    return { error: 'Subtotal exceeds the safe integer range.' } as const;
  }
  return {
    gross,
    net,
    margin: sums.sales > 0 ? gross / sums.sales : null,
    lines: [
      { label: 'Revenue', cents: sums.sales },
      { label: 'Cost of sales', cents: sums.direct },
      { label: 'Gross profit', cents: gross },
      { label: 'Operating expenses', cents: sums.overhead },
      { label: 'Operating profit', cents: operating },
      { label: 'Income tax', cents: sums.tax },
      { label: 'Net income', cents: net },
    ],
  };
}
