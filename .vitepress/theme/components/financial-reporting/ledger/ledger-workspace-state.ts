import type { LedgerSize } from './ledger-projection';

export interface LedgerWorkspaceState {
  dataset: 'book' | LedgerSize;
  search: string;
  account: string;
  group: string;
  pinDate: boolean;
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
