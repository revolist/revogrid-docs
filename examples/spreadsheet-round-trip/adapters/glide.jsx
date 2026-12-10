import React from 'react';
import { createRoot } from 'react-dom/client';
import DataEditor, { GridCellKind } from '@glideapps/glide-data-grid';
import '@glideapps/glide-data-grid/dist/index.css';
import * as XLSX from 'xlsx';
import { blank, fields, host, ready } from '../shared';
const data = blank();
function Grid() {
  const [, refresh] = React.useReducer((n) => n + 1, 0);
  return (
    <DataEditor
      width={700}
      height={500}
      columns={fields.map((title) => ({ title, width: 140 }))}
      rows={100}
      getCellContent={([col, row]) => ({
        kind: GridCellKind.Text,
        allowOverlay: true,
        data: data[row][fields[col]],
        displayData: data[row][fields[col]],
      })}
      onPaste={true}
      getCellsForSelection={true}
      onCellEdited={([col, row], cell) => {
        data[row][fields[col]] = cell.data;
        refresh();
      }}
    />
  );
}
createRoot(host).render(<Grid />);
ready(
  () => data,
  () => {
    const sheet = XLSX.utils.aoa_to_sheet([
      fields,
      ...data.map((row) => fields.map((f) => row[f])),
    ]);
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, 'Data');
    XLSX.writeFile(book, 'glide-app-writer.xlsx');
  },
);
