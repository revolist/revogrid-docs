import { ACCOUNT_LABELS } from '../finance/accounts.ts';
import { STATEMENTS } from '../finance/statements.ts';

const incomeRows = new Map(
  STATEMENTS['profit-loss'].map((row) => [row.id, row]),
);

function postingAccounts(id: string): string[] {
  const row = incomeRows.get(id);
  if (row?.kind !== 'group') return [id];
  return row.terms?.flatMap(([child]) => postingAccounts(child)) ?? [];
}

const groups = STATEMENTS['profit-loss'].filter(({ kind }) => kind === 'group');
const accounts = Object.entries(ACCOUNT_LABELS).sort(([, left], [, right]) =>
  left.localeCompare(right, 'en-US'),
);
const filterAccounts = new Map([
  ...groups.map(({ id }) => [id, new Set(postingAccounts(id))] as const),
  ...accounts.map(([id]) => [id, new Set([id])] as const),
]);

export const ledgerAccountChoices = [
  { value: 'all', label: 'All accounts' },
  ...groups.map(({ id, label }) => ({ value: id, label })),
  ...accounts.map(([value, label]) => ({ value, label })),
];

export function ledgerAccountFilter(
  account: string,
): ReadonlySet<string> | undefined {
  if (account === 'all') return;
  const ids = filterAccounts.get(account);
  if (!ids) throw new RangeError('Invalid account');
  return ids;
}
