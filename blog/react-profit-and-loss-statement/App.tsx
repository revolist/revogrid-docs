import { useMemo, useState } from 'react';
import { RevoGrid } from '@revolist/react-datagrid';
import { balances, base, statement } from './statement';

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
    cellProperties: () => ({ style: { textAlign: 'right' } }),
  },
];

export default function App({ dark = false }: { dark?: boolean }) {
  const [route, setRoute] = useState('overhead');
  const report = useMemo(() => {
    const map = { ...base };
    if (route === 'direct' || route === 'overhead') map['5100'] = route;
    return statement(balances, map);
  }, [route]);

  const source = useMemo(
    () =>
      report.lines?.map(({ label, cents }) => ({
        label,
        value: usd.format(cents / 100),
      })),
    [report],
  );

  return (
    <section aria-label="April profit and loss">
      <label>
        Packing (5100) · $8,000{' '}
        <select value={route} onChange={(e) => setRoute(e.target.value)}>
          <option value="overhead">Operating expenses</option>
          <option value="direct">Cost of sales</option>
          <option value="missing">Unmapped</option>
        </select>
      </label>
      {report.lines ? (
        <>
          <p role="status">
            <span>
              Gross margin{' '}
              {report.margin == null ? '—' : percent.format(report.margin)}
            </span>{' '}
            <span>Net income {usd.format(report.net / 100)}</span>
          </p>
          <RevoGrid
            readonly
            stretch
            columns={columns}
            source={source}
            rowSize={34}
            theme={dark ? 'darkCompact' : 'compact'}
            style={{ height: 300, width: '100%' }}
          />
        </>
      ) : (
        <p role="alert">{report.error}</p>
      )}
    </section>
  );
}
