import { expandLedgerRow } from '../finance/index.ts';
import type { LedgerRow } from '../finance/types.ts';

export const ledgerSizes = [10_000, 100_000, 500_000, 1_000_000] as const;
export type LedgerSize = (typeof ledgerSizes)[number];
type SortDirection = 'asc' | 'desc';
export type LedgerOrder = Readonly<Record<string, SortDirection | undefined>>;

type ProjectionSpan = {
  source: LedgerRow;
  count: number;
  start: number;
  offset: number;
  splits: number;
};

export function ledgerMatches(row: LedgerRow, search: string): boolean {
  const values = [
    row.journalId,
    row.account,
    row.accountId,
    row.entityName,
    row.department,
    row.counterparty,
    row.description,
    row.reference,
    row.costCenter,
  ];
  return values.some((value) =>
    value.toLocaleLowerCase('en-US').includes(search),
  );
}

function stableOrder(a: LedgerRow, b: LedgerRow, order: LedgerOrder): number {
  for (const [field, direction] of Object.entries(order)) {
    const left = a[field as keyof LedgerRow];
    const right = b[field as keyof LedgerRow];
    if (typeof left !== 'string' || typeof right !== 'string') continue;
    const comparison = left.localeCompare(right, 'en-US');
    if (comparison) return direction === 'desc' ? -comparison : comparison;
  }
  return a.id.localeCompare(b.id, 'en-US');
}

function indexOfSpan(spans: readonly ProjectionSpan[], index: number) {
  let lo = 0;
  let hi = spans.length;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (spans[mid].start + spans[mid].count <= index) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** Allocate one span per base posting and generate only the requested block. */
export function createLedgerProjection(
  rows: readonly LedgerRow[],
  size: LedgerSize,
  search = '',
  accountIds?: ReadonlySet<string>,
) {
  const journalIds = [...new Set(rows.map((row) => row.journalId))].sort();
  const projectedJournals = size / 2;
  const quotient = Math.floor(projectedJournals / journalIds.length);
  const remainder = projectedJournals % journalIds.length;
  const splitCounts = new Map(
    journalIds.map((id, index) => [id, quotient + Number(index < remainder)]),
  );
  const journals = new Map<string, LedgerRow[]>();
  for (const row of rows) {
    const legs = journals.get(row.journalId);
    if (legs) legs.push(row);
    else journals.set(row.journalId, [row]);
  }
  const needle = search.toLocaleLowerCase('en-US').trim();
  const projectedId = /^((?:je|ref)-\d+)-([1-9]\d*)$/.exec(needle);
  const offset = projectedId ? Number(projectedId[2]) - 1 : 0;
  const matching =
    !needle && !accountIds
      ? rows
      : rows.filter((row) => {
          if (accountIds && !accountIds.has(row.accountId)) return false;
          if (projectedId) {
            const baseId = projectedId[1];
            return (
              row.journalId.toLowerCase() === baseId ||
              row.reference.toLowerCase() === baseId
            );
          }
          return !needle || ledgerMatches(row, needle);
        });
  let currentOrder = '';
  let spans: ProjectionSpan[] = [];
  let total = 0;

  function ensureIndex(order: LedgerOrder) {
    const key = JSON.stringify(order);
    if (key === currentOrder) return;
    currentOrder = key;
    total = 0;
    spans = [];
    for (const source of [...matching].sort((a, b) =>
      stableOrder(a, b, order),
    )) {
      const splits = splitCounts.get(source.journalId) ?? 0;
      if (offset >= splits) continue;
      const count = projectedId ? 1 : splits;
      spans.push({ source, count, start: total, offset, splits });
      total += count;
    }
  }

  return {
    journal(id: string) {
      const position = id.lastIndexOf('-');
      const original = id.slice(0, position);
      const index = Number(id.slice(position + 1)) - 1;
      const count = splitCounts.get(original) ?? 0;
      if (!Number.isInteger(index) || index < 0 || index >= count) return [];
      return (journals.get(original) ?? []).map((row) =>
        expandLedgerRow(row, index, count),
      );
    },
    load(skip: number, limit: number, order: LedgerOrder = {}) {
      ensureIndex(order);
      const data: LedgerRow[] = [];
      const end = Math.min(total, skip + limit);
      let index = skip;
      let spanIndex = indexOfSpan(spans, index);
      while (index < end) {
        const { source, count, start, offset, splits } = spans[spanIndex];
        data.push(expandLedgerRow(source, offset + index - start, splits));
        index++;
        if (index >= start + count) spanIndex++;
      }
      return { data, total, hasMore: end < total };
    },
  };
}
