import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { RevoGrid } from '@revolist/react-datagrid';
import type { ColumnRegular } from '@revolist/revogrid';
import { createChartDataset, createChartFactory } from '@revolist/charts/core';
import { groupedColumnChart } from '@revolist/charts/grouped-column';
import { GridChartsPlugin } from '@revolist/charts/grid';
import {
  EventManagerPlugin,
  CellValidatePlugin,
  bindGridSummary,
  renderTargetActual,
  type EventManagerConfig,
  type ExternalEditResult,
} from '@revolist/revogrid-pro';
import '@revolist/revogrid-pro/styles.css';

type Sale = {
  id: string;
  product: string;
  revenue: number;
  target: number;
};
const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});
const money = (cents: number) => currency.format(cents / 100);
const chartRuntime = {
  createChart: createChartFactory([groupedColumnChart]),
  createChartDataset,
};
const plugins = [EventManagerPlugin, CellValidatePlugin, GridChartsPlugin];
const validCents = (v: unknown) =>
  (typeof v === 'number' || (typeof v === 'string' && v.trim() !== '')) &&
  Number.isSafeInteger(Number(v)) &&
  Number(v) >= 0 &&
  Number(v) <= 100_000_000;
function dashboardColumns(width: number): ColumnRegular[] {
  const productWidth = Math.round(width * 0.33);
  const revenueWidth = Math.round(width * 0.37);
  return [
    {
      prop: 'product',
      name: 'Product',
      readonly: true,
      sortable: true,
      size: productWidth,
    },
    {
      prop: 'revenue',
      name: 'Revenue',
      sortable: true,
      size: revenueWidth,
      validate: validCents,
      cellTemplate: (h, { model }) =>
        renderTargetActual(h, {
          target: money(model.target),
          actual: money(model.revenue),
          detail:
            model.revenue > model.target
              ? 'Above target'
              : model.revenue === model.target
                ? 'On target'
                : 'Below target',
          actualTone: model.revenue >= model.target ? 'positive' : 'warning',
          label:
            'Actual ' +
            money(model.revenue) +
            ', target ' +
            money(model.target),
        }),
    },
    {
      prop: 'target',
      name: 'Target',
      readonly: true,
      size: width - productWidth - revenueWidth,
      cellTemplate: (_h, { model }) => money(model.target),
    },
  ];
}

export function SalesDashboard({ dark }: { dark: boolean }) {
  const [width, setWidth] = useState(400);
  const columns = useMemo(() => dashboardColumns(width), [width]);
  const [rows, setRows] = useState<Sale[]>(() => [
    { id: 'a', product: 'Alpha', revenue: 12000, target: 15000 },
    { id: 'b', product: 'Bravo', revenue: 24000, target: 20000 },
    { id: 'c', product: 'Charlie', revenue: 18000, target: 25000 },
  ]);
  const [total, setTotal] = useState<number | null>(null);
  const [error, setError] = useState('');
  const latest = useRef(rows);
  const gridRef = useRef<HTMLRevoGridElement>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const config = useMemo<EventManagerConfig>(
    () => ({
      externalEdit: {
        getRowKey: (row) => row.id,
        sourceVersion: 'sales',
        apply({ candidates, signal }) {
          const next = new Map(latest.current.map((row) => [row.id, row]));
          const results = candidates.map<ExternalEditResult>((candidate) => {
            const { id, rowKey, prop, proposedValue } = candidate;
            const row =
              typeof rowKey === 'string' ? next.get(rowKey) : undefined;
            if (!row || prop !== 'revenue' || !validCents(proposedValue)) {
              return { id, status: 'rejected', message: 'Enter valid cents' };
            }
            const revenue = Number(proposedValue);
            if (row.revenue === revenue) return { id, status: 'unchanged' };
            next.set(row.id, { ...row, revenue });
            return { id, status: 'changed', value: revenue };
          });
          signal.throwIfAborted();
          if (results.some((r) => r.status === 'changed')) {
            latest.current = [...next.values()];
            flushSync(() => setRows(latest.current));
          }
          return results;
        },
      },
    }),
    [],
  );

  useEffect(() => {
    const grid = gridRef.current;
    const container = chartRef.current;
    if (!grid || !container) return;
    const resize = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0)
        setWidth(Math.floor(entry.contentRect.width));
    });
    resize.observe(grid);
    let active = true;
    const report = () => {
      if (active) setError('Dashboard could not refresh');
    };
    grid.gridCharts = {
      runtime: chartRuntime,
      getRowId: (row) => String(row.id),
      onError: report,
      charts: [
        {
          container,
          chartType: 'groupedColumn',
          scope: 'view',
          presentation: {
            title: 'Revenue and targets',
            yAxisTitle: 'USD cents',
          },
          mapping: {
            category: { prop: 'product' },
            series: [
              { prop: 'revenue', label: 'Revenue' },
              { prop: 'target', label: 'Target' },
            ],
          },
        },
      ],
    };
    const summary = bindGridSummary<Sale>(grid, {
      update: (visible) =>
        setTotal(visible.reduce((sum, row) => sum + row.revenue, 0)),
      onError: report,
    });
    return () => {
      resize.disconnect();
      active = false;
      summary.destroy();
      grid.gridCharts = undefined;
    };
  }, []);

  return (
    <>
      <p className="dashboard-total" aria-live="polite">
        Revenue in view{' '}
        <strong>{total === null ? 'Loading…' : money(total)}</strong>
      </p>
      {error && <p role="alert">{error}</p>}
      <div
        ref={chartRef}
        aria-label="Revenue and targets in cents"
        style={{ width: '100%', height: width < 360 ? 322 : 240 }}
      />
      <RevoGrid
        ref={gridRef}
        theme={dark ? 'darkCompact' : 'compact'}
        style={{ height: 208, minHeight: 0 }}
        rowSize={54}
        source={rows}
        columns={columns}
        plugins={plugins}
        eventManager={config}
        filter
        range
      />
    </>
  );
}
