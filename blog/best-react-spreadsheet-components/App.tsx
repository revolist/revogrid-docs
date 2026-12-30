import { useMemo, useState, type ComponentProps } from 'react';
import { RevoGrid } from '@revolist/react-datagrid';

import { initial, proposeSeats } from './seatPlan';
import './seats.css';

const columns: ComponentProps<typeof RevoGrid>['columns'] = [
  { prop: 'workshop', name: 'Workshop', readonly: true, size: 125 },
  { prop: 'seats', name: 'Seats', size: 80 },
];

export default function App({ dark = false }: { dark?: boolean }) {
  const [rows, setRows] = useState(initial);
  const [reverse, setReverse] = useState(false);
  const [hideInk, setHideInk] = useState(false);
  const [instance, setInstance] = useState(1);
  const [showFree, setShowFree] = useState(false);
  const [error, setError] = useState('');
  const total = rows.reduce((sum, row) => sum + row.seats, 0);
  const source = useMemo(() => {
    const visible = hideInk ? rows.filter((row) => row.id !== 'i') : rows;
    const copy = visible.map((row) => ({ ...row }));
    return reverse ? copy.reverse() : copy;
  }, [rows, reverse, hideInk]);

  function commit(id: string, value: unknown) {
    const result = proposeSeats(rows, id, value);
    if ('error' in result) {
      setError(result.error);
      return;
    }
    setRows(result.rows);
    setError('');
  }

  return (
    <section className="workshop-seats" aria-label="Workshop seat plan">
      <div className="summary">
        <strong role="status">
          {showFree
            ? `${32 - total} free seat${total === 31 ? '' : 's'}`
            : `${total} of 32 seats`}
        </strong>
        <button type="button" onClick={() => setShowFree(!showFree)}>
          {showFree ? 'Show total' : 'Show free seats'}
        </button>
      </div>
      <RevoGrid
        key={instance}
        columns={columns}
        source={source}
        onBeforeedit={(event) => {
          event.preventDefault();
          const { model, prop, val } = event.detail;
          if (prop === 'seats' && model) commit(model.id, val);
        }}
        onBeforerangeedit={(event) => {
          event.preventDefault();
          setError(
            'Edit one Seats cell at a time. Pasting a range is disabled.',
          );
        }}
        stretch
        rowSize={36}
        theme={dark ? 'darkCompact' : 'compact'}
        style={{ width: '100%', height: 166, minHeight: 0 }}
      />
      {error && <p role="alert">{error}</p>}
      <div className="controls">
        <button
          type="button"
          onClick={() =>
            commit('p', rows.find((row) => row.id === 'p')!.seats + 2)
          }
        >
          Add 2 to Print
        </button>
        <button type="button" onClick={() => commit('p', 9)}>
          Set Print to 9
        </button>
        <button type="button" onClick={() => setReverse(!reverse)}>
          Reverse rows
        </button>
        <button type="button" onClick={() => setHideInk(!hideInk)}>
          {hideInk ? 'Show Ink' : 'Hide Ink'}
        </button>
        <button type="button" onClick={() => setInstance(instance + 1)}>
          Reopen grid
        </button>
        <button
          type="button"
          onClick={() => {
            setReverse(false);
            setHideInk(false);
            setRows(initial);
            setShowFree(false);
            setError('');
            setInstance(instance + 1);
          }}
        >
          Reset
        </button>
      </div>
      <small>
        Grid instance {instance} · Double-click a seat count and press Enter to
        commit.
      </small>
      <details>
        <summary>Inspect booking draft</summary>
        <pre>
          {JSON.stringify(
            rows.map(({ id, seats }) => ({ id, seats })),
            null,
            2,
          )}
        </pre>
      </details>
    </section>
  );
}
