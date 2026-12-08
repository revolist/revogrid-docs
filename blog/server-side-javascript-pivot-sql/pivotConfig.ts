import type { PivotConfig, PivotRemoteStore } from '@revolist/pivot';
import { capabilities, type SalesChannel } from './report';

export function salesConfig(
  remoteStore: PivotRemoteStore,
  channel: SalesChannel,
): PivotConfig {
  return {
    aggregationSemantics: 'server',
    dimensions: [
      { prop: 'region', name: 'Region' },
      { prop: 'quarter', name: 'Quarter' },
      { prop: 'sales', name: 'Revenue' },
      { prop: 'channel', name: 'Channel' },
    ],
    rows: ['region'],
    columns: ['quarter'],
    filters: ['channel'],
    filterSelections: channel ? { channel: [channel] } : {},
    values: [
      { id: 'revenue', prop: 'sales', aggregator: 'sum', label: 'Revenue' },
    ],
    totals: { grandTotal: true },
    columnCollapse: false,
    contextMenu: false,
    hasConfigurator: false,
    fieldPanel: { visible: false },
    engine: {
      mode: 'server',
      remoteStore,
      capabilities,
      viewId: 'sales',
      fieldsVersion: 'v1',
      rowAxis: { offset: 0, limit: 1 },
      columnAxis: { offset: 0, limit: 20 },
    },
  };
}
