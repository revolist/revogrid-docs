import { useEffect, useMemo, useRef, useState } from 'react';
import { RevoGrid } from '@revolist/react-datagrid';
import { Button as UiButton, Checkbox as UiCheckbox } from '@revolist/ui/react';
import '@revolist/ui/styles.css';
import { PivotChart, type PivotChartOptions } from '@revolist/pivot/react';
import {
  createPivotChartsRenderer,
  PivotChartsPlugin,
  PivotPlugin,
  type PivotChartRef,
} from '@revolist/pivot';
import { sales } from '../interactive-pivot-charts/sales';
import { pivotConfig } from '../interactive-pivot-charts/pivotConfig';
import { salesChartCsv } from '../interactive-pivot-charts/csv';
import { hasAnalyticsConsent } from '../../.vitepress/theme/analyticsConsent';
import { trackSiteAnalytics } from '../../.vitepress/theme/siteAnalytics';
import '@revolist/revogrid-pro/styles.css';
import '@revolist/pivot/styles.css';

const plugins = [PivotPlugin, PivotChartsPlugin];
const chartConfig = { renderer: createPivotChartsRenderer() };
const reportDimensions = pivotConfig.dimensions?.map((field) => ({
  ...field,
  size: field.prop === 'revenue' ? 148 : 176,
}));
const options: PivotChartOptions = {
  chartType: 'groupedColumn',
  linked: true,
  totals: 'none',
  drillSyncMode: 'chart',
  interaction: { mode: 'drill' },
  presentation: {
    title: 'Monthly revenue',
    yAxisTitle: 'Revenue (USD)',
    dataLabels: true,
  },
};

export function SalesPivotChart({ dark }: { dark: boolean }) {
  const theme = dark ? 'dark' : 'light';
  const [initialOptions] = useState<PivotChartOptions>(() => ({
    ...options,
    theme,
  }));
  const [grid, setGrid] = useState<HTMLRevoGridElement | null>(null);
  const [ready, setReady] = useState(false);
  const [february, setFebruary] = useState(false);
  const [path, setPath] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const chart = useRef<PivotChartRef | null>(null);
  const visit = useRef<number>(performance.now());
  const pivot = useMemo(
    () => ({
      ...pivotConfig,
      dimensions: reportDimensions,
      filterSelections: february ? { month: ['Feb'] } : {},
    }),
    [february],
  );

  function track(event: 'demo_action' | 'demo_implementation_open') {
    if (hasAnalyticsConsent(document.cookie)) {
      trackSiteAnalytics(
        event,
        {
          demo_id: 'react-article-pivot-charts',
          action_id:
            event === 'demo_implementation_open'
              ? 'open_react_setup'
              : undefined,
        },
        event + ':article-pivot:' + visit.current,
      );
    }
  }

  useEffect(() => {
    if (!grid) return;
    const created = () => setReady(true);
    const drilled = () => {
      setPath(
        (chart.current?.getDrillState().active.row.path ?? []).map(String),
      );
      track('demo_action');
    };
    grid.addEventListener('pivot-chart-created', created);
    grid.addEventListener('pivot-chart-drilled', drilled);
    return () => {
      grid.removeEventListener('pivot-chart-created', created);
      grid.removeEventListener('pivot-chart-drilled', drilled);
    };
  }, [grid]);

  useEffect(() => {
    const current = chart.current;
    if (ready && current && current.model.theme !== theme) {
      void current.update({ theme }).catch((cause) => setError(String(cause)));
    }
  }, [ready, theme]);

  async function act(action: 'europe' | 'reset' | 'export') {
    const current = chart.current;
    if (!grid || !current) return;
    setBusy(true);
    setError('');
    try {
      if (action === 'reset') {
        await current.resetDrill();
      } else {
        const charts = (await grid.getPlugins()).find(
          (p): p is PivotChartsPlugin => p instanceof PivotChartsPlugin,
        );
        if (!charts) throw new Error('Pivot Charts is unavailable.');
        if (action === 'europe') {
          const data = await charts.getChartData({
            chartType: 'groupedColumn',
            scope: { rowPath: [] },
          });
          const europe = data.categories.find(
            (c) => c.path.length === 1 && c.path[0] === 'Europe',
          );
          if (europe) {
            await current.resetDrill();
            await current.drillDown(europe);
          }
        } else {
          const csv = await salesChartCsv(charts, current);
          const url = URL.createObjectURL(
            new Blob([csv], { type: 'text/csv;charset=utf-8' }),
          );
          const link = document.createElement('a');
          link.href = url;
          link.download = 'sales-chart.csv';
          link.click();
          window.setTimeout(() => URL.revokeObjectURL(url), 1000);
          track('demo_action');
        }
      }
    } catch (cause) {
      setError(String(cause));
    } finally {
      setBusy(false);
    }
  }

  const reportProps = { pivot, pivotCharts: chartConfig } satisfies Pick<
    HTMLRevoGridElement,
    'pivot' | 'pivotCharts'
  >;

  return (
    <section
      className="react-pivot-example"
      aria-label="React sales Pivot Charts"
    >
      <div className="pivot-actions">
        <UiButton
          size="compact"
          variant="secondary"
          disabled={!ready || busy || !path.length}
          onClick={() => act('reset')}
        >
          All regions
        </UiButton>
        <UiButton
          size="compact"
          disabled={!ready || busy || path[0] === 'Europe'}
          onClick={() => act('europe')}
        >
          Explore Europe
        </UiButton>
        <UiCheckbox
          label="February only"
          checked={february}
          disabled={!ready || busy}
          onChange={(checked) => {
            setFebruary(checked);
            track('demo_action');
          }}
        />
        <UiButton
          size="compact"
          variant="secondary"
          disabled={!ready || busy}
          onClick={() => act('export')}
        >
          Export chart CSV
        </UiButton>
      </div>
      <p aria-live="polite">{['All regions', ...path].join(' / ')}</p>
      {error && <p role="alert">{error}</p>}
      <div className="pivot-plot">
        <PivotChart grid={grid} options={initialOptions} handle={chart} />
      </div>
      <RevoGrid
        ref={setGrid}
        source={sales}
        {...reportProps}
        plugins={plugins}
        style={{ height: 225 }}
        theme={dark ? 'darkCompact' : 'compact'}
        readonly
        resize
        hideAttribution
      />
      <p>
        <a
          href="/blog/react-pivot-table-large-datasets#_1-Install-RevoGrid-and-Pivot"
          onClick={() => track('demo_implementation_open')}
        >
          Set up Pivot Charts in your React app →
        </a>
      </p>
    </section>
  );
}
