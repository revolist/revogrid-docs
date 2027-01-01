// Each month holds [budget, actual] in whole US dollars.
export const accounts = [
  { line: 'Sales', kind: 'income', jan: [70000, 72000], feb: [50000, 53000] },
  { line: 'Materials', kind: 'cost', jan: [30000, 29000], feb: [20000, 23000] },
  { line: 'Delivery', kind: 'cost', jan: [7000, 7200], feb: [5000, 4000] },
  { line: 'Rush fees', kind: 'cost', jan: [0, 0], feb: [0, 1600] },
];

function safe(value) {
  if (!Number.isSafeInteger(value))
    throw new Error('Amount exceeds safe integer range');
  return value;
}

function compare(line, budget, actual, sign) {
  const impact = safe(sign * (actual - budget)) || 0;
  return {
    line,
    budget,
    actual,
    impact,
    rate: budget > 0 ? impact / budget : null,
  };
}

export function report(period, data = accounts) {
  const months = { jan: ['jan'], feb: ['feb'], ytd: ['jan', 'feb'] }[period];
  if (!Array.isArray(months)) throw new Error('Unknown period');

  if (!data.length) throw new Error('No accounts');
  let plannedProfit = 0n;
  let actualProfit = 0n;
  const rows = data.map((account) => {
    const { line, kind } = account;
    if (kind !== 'income' && kind !== 'cost') throw new Error(line);
    const sign = kind === 'income' ? 1 : -1;
    let budget = 0;
    let actual = 0;
    for (const month of months) {
      const pair = account[month];
      if (
        !Array.isArray(pair) ||
        pair.length !== 2 ||
        !Number.isSafeInteger(pair[0]) ||
        !Number.isSafeInteger(pair[1]) ||
        pair[0] < 0 ||
        pair[1] < 0
      ) {
        throw new Error(`Check ${line} for ${month}`);
      }
      budget = safe(budget + pair[0]);
      actual = safe(actual + pair[1]);
    }
    plannedProfit += BigInt(sign * budget);
    actualProfit += BigInt(sign * actual);
    return compare(line, budget, actual, sign);
  });
  return {
    rows,
    profit: compare(
      'Profit',
      safe(Number(plannedProfit)),
      safe(Number(actualProfit)),
      1,
    ),
  };
}
