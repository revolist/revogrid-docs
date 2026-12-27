import { report } from './variance.mjs';

// One entity, currency, plan version and closed February.
const chart = new Map([
  [400, { line: 'Sales', kind: 'income' }],
  [510, { line: 'Materials', kind: 'cost' }],
  [520, { line: 'Delivery', kind: 'cost' }],
  [525, { line: 'Rush fees', kind: 'cost' }],
]);

export function february(plan, postings, closed) {
  if (!closed) throw new Error('Wait for the complete February ledger');
  const actual = new Map();
  for (const [id, amount] of postings) {
    if (!Number.isSafeInteger(amount) || amount < 0)
      throw new Error('Check posting for ' + id);
    actual.set(id, (actual.get(id) ?? 0) + amount);
  }

  const ids = new Set([...plan.keys(), ...actual.keys()]);
  const rows = Array.from(ids, (id) => {
    if (!chart.has(id)) throw new Error('Unmapped account ' + id);
    return {
      ...chart.get(id),
      feb: [plan.has(id) ? plan.get(id) : 0, actual.get(id) ?? 0],
    };
  });
  return {
    ...report('feb', rows),
    unplanned: [...actual.keys()].filter((id) => !plan.has(id)),
  };
}
