import { defineCustomElements } from '@revolist/revogrid/loader';
import {
  AdvanceFilterPlugin,
  AiAssistantPlugin,
  CellValidatePlugin,
  ColumnNumber,
  HistoryPlugin,
  createAiViewHttpInterpreter,
  defineHistoryControls,
} from '@revolist/revogrid-pro';
import '@revolist/revogrid-pro/styles.css';
import { demosPortalUrl } from '../../.vitepress/configs/demoPortal';
import {
  createOrderInterpreter,
  createOrders,
  orderRequests,
} from './orderScenario';

const interpretOrderRequest = createOrderInterpreter(
  createAiViewHttpInterpreter(demosPortalUrl('/api/ai-view/interpret')),
);

type OrdersDemoHosts = {
  grid: HTMLElement;
  assistant: HTMLElement;
  history: HTMLElement;
};

export type OrdersDemoHandle = {
  setDarkMode(isDark: boolean): void;
  destroy(): void;
};

function isValidAmount(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 10000
  );
}

function createOrdersGrid() {
  const grid = document.createElement('revo-grid');
  grid.setAttribute('aria-label', 'Sample orders for AI edit approval');
  grid.plugins = [
    AdvanceFilterPlugin,
    CellValidatePlugin,
    HistoryPlugin,
    AiAssistantPlugin,
  ];
  grid.filter = true;
  grid.rowSize = 42;
  grid.columnTypes = { number: ColumnNumber };
  grid.columns = [
    { prop: 'id', name: 'Order', readonly: true, size: 78, filter: 'number' },
    {
      prop: 'region',
      name: 'Region',
      readonly: true,
      size: 140,
      filter: 'string',
    },
    {
      prop: 'amount',
      name: 'Amount',
      size: 110,
      columnType: 'number',
      filter: 'number',
      sortable: true,
      validate: isValidAmount,
    },
  ];
  grid.source = createOrders();
  return grid;
}

export async function mountOrdersDemo(
  hosts: OrdersDemoHosts,
  signal: AbortSignal,
  isDark: boolean,
): Promise<OrdersDemoHandle> {
  await defineCustomElements();
  signal.throwIfAborted();

  const grid = createOrdersGrid();
  let removeHistoryControls: (() => void) | undefined;
  let destroyed = false;

  function setDarkMode(dark: boolean) {
    grid.theme = dark ? 'darkCompact' : 'compact';
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    signal.removeEventListener('abort', destroy);
    removeHistoryControls?.();
    grid.aiAssistant = undefined;
    grid.remove();
    hosts.assistant.replaceChildren();
  }

  signal.addEventListener('abort', destroy, { once: true });
  setDarkMode(isDark);

  try {
    hosts.grid.append(grid);
    await grid.componentOnReady();
    signal.throwIfAborted();
    await grid.getPlugins();
    signal.throwIfAborted();

    grid.aiAssistant = {
      interpret: interpretOrderRequest,
      mountTo: hosts.assistant,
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
          operators: ['equal', 'greaterThan', 'lessThan'],
        },
      ],
      dataActions: {
        rowKey: 'id',
        enabled: ['cells.update'],
        maxRows: 1,
        canMutate: ({ before, after }) =>
          before?.id === 101 &&
          after?.id === 101 &&
          isValidAmount(after.amount),
      },
      ui: {
        mode: 'chat',
        layout: 'fill',
        showHistoryControls: false,
        showNewConversation: false,
        suggestions: [...orderRequests],
        maxVisibleSuggestions: 3,
        emptyState: {
          title: 'Try an order request',
          description: 'Filter the list or preview a new amount.',
        },
      },
    };
    removeHistoryControls = defineHistoryControls(hosts.history, grid, {
      undoLabel: 'Undo',
      redoLabel: 'Redo',
    });
    return { setDarkMode, destroy };
  } catch (error) {
    destroy();
    throw error;
  }
}
