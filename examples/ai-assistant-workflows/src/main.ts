import { defineCustomElements } from '@revolist/revogrid/loader';
import {
  AdvanceFilterPlugin,
  AiAssistantPlugin,
  HistoryPlugin,
  type AiViewInterpreter,
} from '@revolist/revogrid-pro';
import { createPivotAiActions, PivotPlugin } from '@revolist/pivot';
import '@revolist/revogrid-pro/styles.css';
import '@revolist/pivot/styles.css';
import './style.css';

function host(id: string): HTMLElement {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing ${id}.`);
  return element;
}

function interpreter(scope: 'grid' | 'pivot'): AiViewInterpreter {
  return async (request, { signal }) => {
    const response = await fetch(`/api/interpret/${scope}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      // This service has a fixed catalog. Only the prompt leaves this browser.
      body: JSON.stringify({ prompt: request.prompt }),
      signal,
    });
    const body = await response.json();
    if (!response.ok) throw new Error(body.error ?? 'Interpretation failed.');
    return body;
  };
}

async function mountOrders() {
  const grid = document.createElement('revo-grid');
  grid.hideAttribution = true;
  grid.id = 'orders';
  grid.plugins = [AdvanceFilterPlugin, HistoryPlugin, AiAssistantPlugin];
  grid.filter = true;
  grid.columns = [
    { prop: 'id', name: 'Order', readonly: true, size: 110, filter: 'number' },
    {
      prop: 'region',
      name: 'Region',
      readonly: true,
      size: 190,
      filter: 'string',
    },
    {
      prop: 'amount',
      name: 'Amount',
      size: 160,
      filter: 'number',
      sortable: true,
    },
  ];
  grid.source = [
    { id: 101, region: 'Europe', amount: 1200 },
    { id: 102, region: 'Asia', amount: 800 },
    { id: 103, region: 'Europe', amount: 2400 },
    { id: 104, region: 'North America', amount: 600 },
  ];
  host('orders-grid').append(grid);
  await grid.componentOnReady();
  await grid.getPlugins();
  grid.aiAssistant = {
    interpret: interpreter('grid'),
    mountTo: host('orders-assistant'),
    fields: [
      {
        field: 'region',
        label: 'Region',
        valueType: 'string',
        operators: ['equal'],
      },
      {
        field: 'amount',
        label: 'Amount',
        valueType: 'number',
        operators: ['equal'],
      },
    ],
    dataActions: {
      rowKey: 'id',
      enabled: ['cells.update'],
      maxRows: 1,
      canMutate: ({ before, after }) =>
        before?.id === 101 &&
        after?.id === 101 &&
        typeof after.amount === 'number' &&
        Number.isFinite(after.amount) &&
        after.amount >= 0 &&
        after.amount <= 10000,
    },
    ui: {
      mode: 'chat',
      suggestions: ['Only Europe', 'Set order 101 amount to 1500'],
    },
  };
  return grid;
}

async function waitForReport(pivot: PivotPlugin) {
  const deadline = performance.now() + 10000;
  while (!pivot.getRuntimeSnapshot()) {
    if (performance.now() > deadline)
      throw new Error('The Pivot report did not become ready.');
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => resolve()),
    );
  }
}

async function mountReport() {
  const grid = document.createElement('revo-grid');
  grid.hideAttribution = true;
  grid.id = 'report';
  grid.plugins = [PivotPlugin, AiAssistantPlugin];
  grid.pivot = {
    dimensions: [
      { prop: 'region', name: 'Region' },
      { prop: 'year', name: 'Year' },
      { prop: 'amount', name: 'Amount', dataType: 'number' },
    ],
    rows: ['region'],
    columns: ['year'],
    values: [{ prop: 'amount', aggregator: 'sum' }],
    totals: { grandTotal: true },
    hasConfigurator: false,
    contextMenu: false,
  };
  grid.source = [
    { region: 'Europe', year: '2025', amount: 100 },
    { region: 'Europe', year: '2026', amount: 200 },
    { region: 'Asia', year: '2025', amount: 300 },
    { region: 'Asia', year: '2026', amount: 400 },
  ];
  host('pivot-grid').append(grid);
  await grid.componentOnReady();
  const plugins = await grid.getPlugins();
  const pivot = plugins.find(
    (plugin): plugin is PivotPlugin => plugin instanceof PivotPlugin,
  );
  if (!pivot) throw new Error('PivotPlugin was not installed.');
  await waitForReport(pivot);
  grid.aiAssistant = {
    interpret: interpreter('pivot'),
    mountTo: host('pivot-assistant'),
    fields: [],
    executor: {
      read: () => ({ sort: [] }),
      async apply() {
        throw new Error('Use native Pivot actions for this report.');
      },
    },
    actions: createPivotAiActions(pivot, {
      fields: ['region', 'year', 'amount'],
      readRows: false,
    }),
    ui: { mode: 'chat', suggestions: ['Show total amount by region'] },
  };
  return grid;
}

async function start() {
  await defineCustomElements();
  const response = await fetch('/api/status');
  if (!response.ok)
    throw new Error('Run npm run dev so the interpretation API is available.');
  const status = await response.json();
  host('mode').textContent =
    status.mode === 'live'
      ? 'Live model connected. Requests are restricted to the operations shown below.'
      : 'Scripted mode: only the displayed suggestions are recognized. No model calls or credentials.';
  const grids = await Promise.all([mountOrders(), mountReport()]);
  window.addEventListener(
    'pagehide',
    () => {
      for (const grid of grids) grid.aiAssistant = undefined;
    },
    { once: true },
  );
}

start().catch((error: unknown) => {
  host('error').textContent =
    error instanceof Error ? error.message : 'The example could not start.';
});
