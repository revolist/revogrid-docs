import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { DataSheetGrid, keyColumn, textColumn } from 'react-datasheet-grid';
import 'react-datasheet-grid/dist/style.css';
import Spreadsheet from 'react-spreadsheet';
import DataEditor, { GridCellKind } from '@glideapps/glide-data-grid';
import '@glideapps/glide-data-grid/dist/index.css';

const initial = [
  { id: 'p', workshop: 'Print', seats: 8 },
  { id: 'c', workshop: 'Clay', seats: 12 },
  { id: 'i', workshop: 'Ink', seats: 10 },
];

const headings = ['Workshop', 'Seats'];
const columns = [
  { ...keyColumn('workshop', textColumn), title: 'Workshop', disabled: true },
  { ...keyColumn('seats', textColumn), title: 'Seats' },
];
function Records({ visible, change }) {
  return (
    <DataSheetGrid
      lockRows
      rowKey="id"
      columns={columns}
      value={visible.map((row) => ({ ...row, seats: String(row.seats) }))}
      onChange={(next) => change(next)}
    />
  );
}
function Matrix({ visible, change }) {
  return (
    <Spreadsheet
      columnLabels={headings}
      data={visible.map((row) => [
        { value: row.workshop, readOnly: true },
        { value: String(row.seats) },
      ])}
      onChange={(matrix) =>
        change(
          visible.map((row, i) => ({ ...row, seats: matrix[i]?.[1]?.value })),
        )
      }
    />
  );
}
function Canvas({ visible, change }) {
  return (
    <DataEditor
      width="100%"
      height={148}
      columns={headings.map((title) => ({ title, width: 125, grow: 1 }))}
      rows={visible.length}
      getCellContent={([col, r]) => {
        const text = col === 0 ? visible[r].workshop : String(visible[r].seats);
        return {
          kind: GridCellKind.Text,
          allowOverlay: col === 1,
          readonly: col === 0,
          data: text,
          displayData: text,
        };
      }}
      onCellEdited={([col, r], cell) => {
        if (col === 1)
          change(
            visible.map((row, i) =>
              i === r ? { ...row, seats: cell.data } : row,
            ),
          );
      }}
    />
  );
}

function Trial({ name, Grid }) {
  const [rows, setRows] = useState(initial);
  const [reverse, setReverse] = useState(false);
  const [instance, setInstance] = useState(1);
  const [free, setFree] = useState(false);
  const [hideInk, setHideInk] = useState(false);
  const filtered = hideInk ? rows.filter((row) => row.id !== 'i') : rows;
  const visible = reverse ? [...filtered].reverse() : filtered;
  const total = rows.reduce((sum, row) => sum + row.seats, 0);
  // This trial checks row identity with valid single-cell edits only.
  function change(next) {
    const edits = new Map(next.map((row) => [row.id, Number(row.seats)]));
    setRows((current) =>
      current.map((row) =>
        edits.has(row.id) ? { ...row, seats: edits.get(row.id) } : row,
      ),
    );
  }
  return (
    <section
      style={{
        width: '100%',
        maxWidth: 466,
        boxSizing: 'border-box',
        padding: 22,
        margin: '12px auto',
        font: '16px system-ui',
        color: '#22334a',
        border: '1px solid #c8d6e5',
        borderRadius: 10,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: 15,
        }}
      >
        <strong>{name}</strong>
        <span>{free ? 32 - total + ' free' : total + ' of 32 seats'}</span>
      </div>
      <Grid key={instance} visible={visible} change={change} />
      <div
        style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '14px 0' }}
      >
        <button onClick={() => setFree(!free)}>Toggle total</button>
        <button onClick={() => setReverse(!reverse)}>Reverse rows</button>
        <button onClick={() => setInstance(instance + 1)}>Reopen grid</button>
        <button onClick={() => setHideInk(!hideInk)}>
          {hideInk ? 'Show Ink' : 'Hide Ink'}
        </button>
      </div>
      <small>
        Instance {instance} ·{' '}
        {rows.map((row) => row.id + ' = ' + row.seats).join(' · ')}
      </small>
    </section>
  );
}

document.body.insertAdjacentHTML(
  'beforeend',
  '<div id="portal" style="position:fixed;left:0;top:0;z-index:10"></div>',
);
createRoot(document.getElementById('root')).render(
  <>
    <Trial name="React Datasheet Grid" Grid={Records} />
    <Trial name="React Spreadsheet" Grid={Matrix} />
    <Trial name="Glide Data Grid" Grid={Canvas} />
  </>,
);
