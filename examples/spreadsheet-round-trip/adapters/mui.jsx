import React from 'react';
import { createRoot } from 'react-dom/client';
import { DataGridPremium, useGridApiRef } from '@mui/x-data-grid-premium';
import { blank, fields, host, ready } from '../shared';
const typed = location.search === '?typed';
const columns = fields.map((field) => {
  const col = { field, width: 140, editable: true };
  if (typed && field === 'amount')
    return { ...col, type: 'number', pastedValueParser: Number };
  if (typed && field === 'date')
    return {
      ...col,
      type: 'date',
      pastedValueParser: (text) => new Date(text + 'T00:00:00Z'),
    };
  return col;
});
const rows = blank();
if (typed)
  rows.forEach((row) => {
    row.date = null;
    row.amount = null;
  });
function Grid() {
  const api = useGridApiRef();
  React.useEffect(() => {
    ready(
      () => Array.from(api.current.getRowModels().values()),
      () => api.current.exportDataAsExcel(),
    );
  }, []);
  return (
    <DataGridPremium
      apiRef={api}
      rows={rows}
      columns={columns}
      cellSelection
      disableRowSelectionOnClick
    />
  );
}
createRoot(host).render(<Grid />);
