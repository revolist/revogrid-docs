import { defineCustomElements } from '@revolist/revogrid/loader';
import {
  HttpPivotRemoteStore,
  PivotPlugin,
  type PivotLoadRequest,
} from '@revolist/pivot';
import { PaginationPlugin } from '@revolist/revogrid-pro';
import '@revolist/revogrid-pro/styles.css';
import '@revolist/pivot/styles.css';
import { salesConfig } from './pivotConfig';
import {
  capabilities,
  createSalesResponse,
  type SalesChannel,
  type SalesResponse,
} from './report';

export type SalesPreviewState = {
  ready: boolean;
  loading: boolean;
  error: string;
  region: string;
  grandTotal: number | null;
};

type MountOptions = {
  dark: boolean;
  signal: AbortSignal;
  onState: (state: SalesPreviewState) => void;
};

export async function mountSalesPivot(
  host: HTMLElement,
  options: MountOptions,
) {
  defineCustomElements();
  await customElements.whenDefined('revo-grid');
  options.signal.throwIfAborted();

  let disposed = false;
  let unsubscribe = () => {};
  let response: SalesResponse | undefined;
  const grid = document.createElement('revo-grid');
  const remoteStore = new HttpPivotRemoteStore({
    query: false,
    capabilities,
    fetchImpl: async (input, init) => {
      options.signal.throwIfAborted();
      init?.signal?.throwIfAborted();
      const source = input instanceof Request ? input.url : String(input);
      const url = new URL(source, window.location.origin);
      if (url.pathname !== '/api/pivot/load' || init?.method !== 'POST') {
        throw new Error('This preview supports loading the sales report only.');
      }
      const request = JSON.parse(String(init.body)) as PivotLoadRequest;
      response = createSalesResponse(request);
      return new Response(JSON.stringify(response), {
        headers: { 'Content-Type': 'application/json' },
      });
    },
  });

  function destroy() {
    if (disposed) return;
    disposed = true;
    unsubscribe();
    remoteStore.dispose();
    grid.remove();
    options.signal.removeEventListener('abort', destroy);
  }

  options.signal.addEventListener('abort', destroy, { once: true });
  grid.style.width = '100%';
  grid.style.height = '320px';
  grid.theme = options.dark ? 'darkCompact' : 'compact';
  grid.hideAttribution = true;
  grid.readonly = true;
  grid.resize = true;
  grid.colSize = 140;
  grid.source = [];
  grid.columns = [];
  grid.setAttribute('aria-label', 'Sales by region and quarter');
  grid.plugins = [PivotPlugin, PaginationPlugin];
  grid.pagination = {
    itemsPerPage: 1,
    initialPage: 0,
    total: 0,
    pageSizes: false,
    boundaryButtons: false,
    buttonCount: 3,
    totalInfo: false,
  };
  grid.pivot = salesConfig(remoteStore, '');
  host.append(grid);

  try {
    const plugins = await grid.getPlugins();
    options.signal.throwIfAborted();
    const pivot = plugins.find(
      (plugin): plugin is PivotPlugin => plugin instanceof PivotPlugin,
    );
    const pagination = plugins.find(
      (plugin): plugin is PaginationPlugin =>
        plugin instanceof PaginationPlugin,
    );
    if (!pivot || !pagination)
      throw new Error('The Pivot example could not start.');
    const controller = pivot.getAuthoringController();

    const publish = () => {
      if (disposed) return;
      const snapshot = controller.getSnapshot();
      const total = response?.summary.find(
        (cell) => cell.__columnKind === 'grandTotal',
      );
      options.onState({
        ready: snapshot.status === 'ready',
        loading: !['ready', 'error'].includes(snapshot.status),
        error: snapshot.error?.message ?? '',
        region: String(response?.rowAxis.paths?.[0]?.[0] ?? ''),
        grandTotal: total?.revenue ?? null,
      });
    };

    unsubscribe = controller.subscribe(publish);
    publish();

    return {
      async setChannel(channel: SalesChannel) {
        options.signal.throwIfAborted();
        pagination.setPage(0, false);
        const applied = await pivot.updatePivotConfig(
          salesConfig(remoteStore, channel),
          {
            signal: options.signal,
          },
        );
        if (!applied && !disposed) {
          throw new Error('The sales-channel filter could not be applied.');
        }
      },
      setTheme(dark: boolean) {
        if (!disposed) grid.theme = dark ? 'darkCompact' : 'compact';
      },
      destroy,
    };
  } catch (error) {
    destroy();
    throw error;
  }
}
