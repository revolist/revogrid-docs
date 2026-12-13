import { defineCustomElements } from '@revolist/revogrid/loader';
import {
  PivotPlugin,
  PivotChartsPlugin,
  createPivotChartsRenderer,
  getPivotColumnMeta,
  type PivotConfig,
  type PivotChartRef,
} from '@revolist/pivot';
import '@revolist/revogrid-pro/styles.css';
import '@revolist/pivot/styles.css';
import { sales } from './sales';
import { salesChartCsv } from './csv';

import { pivotConfig } from './pivotConfig';
export { pivotConfig } from './pivotConfig';

/** Mount the demo's grid and chart into a connected container. */
export async function mountSalesExample(
  host: HTMLElement,
  {
    initialRegion,
    initialFebruary = false,
    theme = 'light',
  }: {
    initialRegion?: string;
    initialFebruary?: boolean;
    theme?: 'light' | 'dark';
  } = {},
) {
  defineCustomElements();
  await customElements.whenDefined('revo-grid');
  const reportConfig = (only: boolean): PivotConfig => ({
    ...pivotConfig,
    dimensions: pivotConfig.dimensions?.map((dimension) =>
      dimension.prop === 'revenue'
        ? {
            ...dimension,
            columnProperties: (column) =>
              getPivotColumnMeta(column)?.kind === 'grandTotal'
                ? { class: 'sales-grand-total-header' }
                : undefined,
          }
        : dimension,
    ),
    filterSelections: only ? { month: ['Feb'] } : {},
  });
  const subtitle = (only: boolean) =>
    only ? 'February · USD' : 'January and February · USD';
  const grid = document.createElement('revo-grid');
  grid.style.height = '225px';
  grid.theme = theme === 'dark' ? 'darkCompact' : 'compact';
  grid.hideAttribution = true;
  grid.readonly = true;
  grid.resize = true;
  grid.colSize = 140;
  grid.setAttribute('aria-label', 'Sales Pivot table');
  grid.source = sales.map((row) => ({ ...row }));
  grid.pivot = reportConfig(initialFebruary);
  grid.pivotCharts = {
    renderer: createPivotChartsRenderer({
      palette: ['#4f46e5', '#0f9d8a'],
      labels: { styles: { data: { fontWeight: 600 } } },
    }),
  };
  grid.plugins = [PivotPlugin, PivotChartsPlugin];
  const chartHost = document.createElement('div');
  chartHost.className = 'article-pivot-chart';
  const table = document.createElement('div');
  table.className = 'article-pivot-table';
  table.append(grid);
  host.append(chartHost, table);
  let disposed = false;
  let chart: PivotChartRef | undefined;
  let charts: PivotChartsPlugin | undefined;
  let opening: Promise<void> | undefined;
  const changed = () => {
    host.dispatchEvent(
      new CustomEvent('sales-chart-change', {
        detail: { path: chart?.getDrillState().active.row.path ?? [] },
      }),
    );
  };
  const start = () => {
    if (disposed || chart || opening) return;
    opening = (async () => {
      const plugins = await grid.getPlugins();
      charts = plugins.find((plugin) => plugin instanceof PivotChartsPlugin) as
        PivotChartsPlugin | undefined;
      if (!charts || disposed) return;
      chart = await charts.createChart({
        container: chartHost,
        chartType: 'groupedColumn',
        linked: true,
        totals: 'none',
        drillSyncMode: 'chart',
        underlyingRecords: true,
        theme,
        initialScope: initialRegion
          ? { rowPath: [initialRegion], rowLabels: [initialRegion] }
          : undefined,
        interaction: { mode: 'drill' },
        presentation: {
          title: 'Monthly revenue',
          subtitle: subtitle(initialFebruary),
          yAxisTitle: 'Revenue (USD)',
          legendPosition: 'bottom',
          dataLabels: true,
        },
      });
      if (disposed) chart.destroy();
      else {
        host.dataset.ready = 'true';
        changed();
      }
    })()
      .catch((error) => {
        host.dispatchEvent(
          new CustomEvent('sales-chart-error', { detail: String(error) }),
        );
      })
      .finally(() => {
        opening = undefined;
      });
  };
  const drilled = () => {
    if (!disposed) changed();
  };
  grid.addEventListener('pivot-model-changed', start);
  grid.addEventListener('pivot-chart-drilled', drilled);
  // The first model can commit before getPlugins resolves; also check the current snapshot.
  const plugins = await grid.getPlugins();
  const pivot = plugins.find((plugin) => plugin instanceof PivotPlugin) as
    PivotPlugin | undefined;
  if (pivot?.getRuntimeSnapshot()?.revision) start();
  return {
    async exploreEurope() {
      if (!chart || !charts) return;
      await chart.resetDrill();
      const dataset = await charts.getChartData({
        chartType: 'groupedColumn',
        scope: { rowPath: [] },
      });
      const europe = dataset.categories.find(
        (category) =>
          category.path.length === 1 && category.path[0] === 'Europe',
      );
      if (europe && chart.canDrillDown(europe)) await chart.drillDown(europe);
    },
    async reset() {
      await chart?.resetDrill();
      drilled();
    },
    async showFebruary(only: boolean) {
      if (!chart) return;
      grid.pivot = reportConfig(only);
      await chart.update({
        presentation: { subtitle: subtitle(only) },
      });
      await chart.resetDrill();
    },
    async setTheme(next: 'light' | 'dark') {
      grid.theme = next === 'dark' ? 'darkCompact' : 'compact';
      if (chart && chart.model.theme !== next)
        await chart.update({ theme: next });
    },
    async exportCsv() {
      if (!chart || !charts) return;
      const csv = await salesChartCsv(charts, chart);
      if (disposed) return;
      const url = URL.createObjectURL(
        new Blob([csv], { type: 'text/csv;charset=utf-8' }),
      );
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'sales-chart.csv';
      document.body.append(anchor);
      try {
        anchor.click();
      } finally {
        anchor.remove();
        // Leave the browser time to consume the download before releasing its URL.
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    },
    destroy() {
      disposed = true;
      grid.removeEventListener('pivot-model-changed', start);
      grid.removeEventListener('pivot-chart-drilled', drilled);
      chart?.destroy();
      host.replaceChildren();
    },
  };
}
