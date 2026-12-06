import { defineCustomElements } from '@revolist/revogrid/loader';
import { PivotPlugin, HttpPivotRemoteStore } from '@revolist/pivot';
import { PaginationPlugin } from '@revolist/revogrid-pro';
import '@revolist/revogrid-pro/styles.css';
import '@revolist/pivot/styles.css';
import './style.css';

defineCustomElements();
const grid = document.querySelector('#sales');
const status = document.querySelector('#status');
const response = document.querySelector('#response');

const remoteStore = new HttpPivotRemoteStore({
  baseUrl: '',
  fetchImpl: async (input, init) => {
    status.textContent = 'Loading analytical results…';
    try {
      const result = await fetch(input, init);
      if (!result.ok) throw new Error(await result.text());
      const payload = await result.clone().json();
      response.textContent = JSON.stringify(payload, null, 2);
      status.textContent = `${payload.rowAxis.totalCount} matching regions; row offset ${payload.rowAxis.offset}.`;
      return result;
    } catch (error) {
      if (error.name !== 'AbortError') status.textContent = error.message;
      throw error;
    }
  },
});

const pivot = {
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
  values: [
    { id: 'revenue', prop: 'sales', aggregator: 'sum', label: 'Revenue' },
  ],
  totals: { grandTotal: true },
  columnCollapse: false,
  contextMenu: false,
  engine: {
    mode: 'server',
    remoteStore,
    viewId: 'sales',
    fieldsVersion: 'v1',
    rowAxis: { offset: 0, limit: 1 },
    columnAxis: { offset: 0, limit: 20 },
    capabilities: {
      aggregation: true,
      filter: true,
      calculations: false,
      sort: false,
      drilldown: false,
      filterValues: false,
      fullExport: false,
      query: {
        version: 1,
        summaryTypes: ['sum'],
        summaryTypesByField: { sales: ['sum'] },
        allowedRowFields: ['region'],
        allowedColumnFields: ['quarter'],
        maxRowDepth: 1,
        maxColumnDepth: 1,
      },
    },
  },
};
grid.plugins = [PivotPlugin, PaginationPlugin];
grid.pagination = { itemsPerPage: 1, initialPage: 0, total: 0 };
grid.pivot = pivot;
document.querySelector('#channel').addEventListener('change', (event) => {
  const channel = event.target.value;
  grid.pivot = {
    ...pivot,
    filterSelections: channel ? { channel: [channel] } : {},
  };
});
