import type { GridStateSnapshot } from '@revolist/revogrid-pro';
import type { LedgerSize } from './ledger-projection';

export type LedgerLayouts = Partial<
  Record<'book' | 'scaled', GridStateSnapshot>
>;

export interface LedgerWorkspaceState {
  dataset: 'book' | LedgerSize;
  search: string;
  account: string;
  group: string;
  pinDate: boolean;
  layouts?: LedgerLayouts;
}

export function createLedgerWorkspaceState(): LedgerWorkspaceState {
  return {
    dataset: 'book',
    search: '',
    account: 'all',
    group: '',
    pinDate: true,
  };
}
