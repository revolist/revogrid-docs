import { useMemo, useState } from 'react';
import { RevoGrid } from '@revolist/react-datagrid';
import { aprilAccounts, balances, base, statement } from './statement';
import './App.css';

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});
const percent = new Intl.NumberFormat('en-US', {
  style: 'percent',
  maximumFractionDigits: 1,
});
const columns = [
  { prop: 'label', name: 'April', size: 164 },
  {
    prop: 'value',
    name: 'USD',
    size: 122,
    pin: 'colPinEnd' as const,
    columnProperties: () => ({ style: { textAlign: 'right' } }),
    cellProperties: () => ({ style: { textAlign: 'right' } }),
  },
];

export default function App({ dark = false }: { dark?: boolean }) {
  const [route, setRoute] = useState('overhead');
  const [omitPacking, setOmitPacking] = useState(false);
  const report = useMemo(() => {
    const map = { ...base };
    if (route === 'direct' || route === 'overhead') map['5100'] = route;
    const entries = omitPacking
      ? balances.filter((row) => row.account !== '5100')
      : balances;
    return statement(entries, map, aprilAccounts);
  }, [route, omitPacking]);

  const source = useMemo(
    () =>
      report.lines?.map(({ label, cents }) => ({
        label,
        value: usd.format(cents / 100),
        emphasis: ['Gross profit', 'Operating profit', 'Net income'].includes(
          label,
        )
          ? 'pnl-total'
          : '',
      })),
    [report],
  );

  return (
    <section className="april-pnl" aria-label="April profit and loss">
      <strong className="statement-title">April profit and loss</strong>
      <label>
        Packing (5100) · $8,000{' '}
        <select value={route} onChange={(e) => setRoute(e.target.value)}>
          <option value="overhead">Operating expenses</option>
          <option value="direct">Cost of sales</option>
          <option value="missing">Unmapped</option>
        </select>
      </label>
      <label className="feed-check">
        <input
          type="checkbox"
          checked={omitPacking}
          onChange={(event) => setOmitPacking(event.target.checked)}
        />
        Simulate a missing packing balance
      </label>
      {report.lines ? (
        <>
          <p role="status">
            <span>
              Gross margin{' '}
              <strong>
                {report.margin == null ? '—' : percent.format(report.margin)}
              </strong>
            </span>{' '}
            <span>
              Net income <strong>{usd.format(report.net / 100)}</strong>
            </span>
          </p>
          <RevoGrid
            readonly
            rowClass="emphasis"
            columns={columns}
            source={source}
            rowSize={34}
            theme={dark ? 'darkCompact' : 'compact'}
            style={{ height: 300, width: '100%' }}
          />
        </>
      ) : (
        <p role="alert">
          {report.error}{' '}
          {omitPacking && (
            <button type="button" onClick={() => setOmitPacking(false)}>
              Restore balance
            </button>
          )}
        </p>
      )}
    </section>
  );
}
