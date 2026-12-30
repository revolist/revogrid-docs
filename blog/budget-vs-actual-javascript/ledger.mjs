import { report } from './variance.mjs';

// One entity, currency, plan version and closed February.
const chart = new Map([
  [400, { line: 'Sales', kind: 'income' }],
  [510, { line: 'Materials', kind: 'cost' }],
  [520, { line: 'Delivery', kind: 'cost' }],
  [525, { line: 'Rush fees', kind: 'cost' }],
]);

export function february(plan, postings, closed) {
  if (closed !== true) throw new Error('Wait for the complete February ledger');
  const actual = new Map();
  const postingIds = new Set();
  for (const { id, account, amount } of postings) {
    if (typeof id !== 'string' || !id.trim() || !Number.isSafeInteger(amount))
      throw new Error('Check posting for account ' + account);
    if (postingIds.has(id)) throw new Error('Duplicate posting ' + id);
    postingIds.add(id);
    actual.set(account, (actual.get(account) ?? 0n) + BigInt(amount));
  }

  const ids = new Set([...plan.keys(), ...actual.keys()]);
  const rows = Array.from(ids, (id) => {
    if (!chart.has(id)) throw new Error('Unmapped account ' + id);
    const netActual = Number(actual.get(id) ?? 0n);
    if (!Number.isSafeInteger(netActual) || netActual < 0)
      throw new Error('Check net actual for account ' + id);
    return {
      ...chart.get(id),
      feb: [plan.has(id) ? plan.get(id) : 0, netActual],
    };
  });
  return {
    ...report('feb', rows),
    unplanned: [...actual.keys()].filter((id) => !plan.has(id)),
  };
}
