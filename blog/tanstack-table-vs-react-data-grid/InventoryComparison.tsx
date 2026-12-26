import React, { useEffect, useMemo, useState } from 'react';
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import {
  RevoGrid,
  type BeforeSaveDataDetails,
  type ColumnRegular,
  type RevoGridCustomEvent,
} from '@revolist/react-datagrid';
import './inventory-comparison.css';

type Item = { sku: string; name: string; category: string; quantity: number };
type Change = Pick<Item, 'sku' | 'quantity'>;
type TableProps = {
  rows: Item[];
  saving: boolean;
  commit: (sku: string, value: unknown) => number | undefined;
};

const initialItems: Item[] = [
  { sku: 'SUP-203', name: 'Packing tape', category: 'Supplies', quantity: 12 },
  { sku: 'HDW-110', name: 'Socket wrench', category: 'Hardware', quantity: 24 },
  {
    sku: 'SUP-219',
    name: 'Shipping labels',
    category: 'Supplies',
    quantity: 8,
  },
  { sku: 'HDW-305', name: 'Drill bit set', category: 'Hardware', quantity: 16 },
];

function QuantityInput({
  item,
  saving,
  commit,
}: { item: Item } & Pick<TableProps, 'saving' | 'commit'>) {
  const [text, setText] = useState(String(item.quantity));
  useEffect(() => setText(String(item.quantity)), [item.quantity]);

  return (
    <input
      aria-label={`Quantity for ${item.sku}`}
      inputMode="numeric"
      value={text}
      disabled={saving}
      onChange={(event) => setText(event.currentTarget.value)}
      onBlur={() => {
        if (text.trim() === String(item.quantity)) return;
        const quantity = commit(item.sku, text);
        setText(String(quantity ?? item.quantity));
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter') event.currentTarget.blur();
        if (event.key === 'Escape') setText(String(item.quantity));
      }}
    />
  );
}

function TanStackInventory({ rows, saving, commit }: TableProps) {
  const columns = useMemo<ColumnDef<Item>[]>(
    () => [
      { accessorKey: 'sku', header: 'SKU', enableSorting: false },
      { accessorKey: 'name', header: 'Item', enableSorting: false },
      { accessorKey: 'category', header: 'Category', enableSorting: false },
      {
        accessorKey: 'quantity',
        header: 'Quantity',
        sortDescFirst: false,
        cell: ({ row }) => (
          <QuantityInput item={row.original} saving={saving} commit={commit} />
        ),
      },
    ],
    [commit, saving],
  );

  const table = useReactTable({
    data: rows,
    columns,
    getRowId: (item) => item.sku,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <table className="inventory-native-table">
      <caption className="inventory-sr-only">TanStack Table inventory</caption>
      <thead>
        {table.getHeaderGroups().map((group) => (
          <tr key={group.id}>
            {group.headers.map((header) => {
              const direction = header.column.getIsSorted();
              return (
                <th
                  key={header.id}
                  scope="col"
                  aria-sort={
                    direction === 'asc'
                      ? 'ascending'
                      : direction === 'desc'
                        ? 'descending'
                        : undefined
                  }
                >
                  {header.column.getCanSort() ? (
                    <button onClick={header.column.getToggleSortingHandler()}>
                      Sort quantity{' '}
                      {direction === 'asc'
                        ? '↑'
                        : direction === 'desc'
                          ? '↓'
                          : ''}
                    </button>
                  ) : (
                    flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    )
                  )}
                </th>
              );
            })}
          </tr>
        ))}
      </thead>
      <tbody>
        {table.getRowModel().rows.map((row) => (
          <tr key={row.id}>
            {row.getVisibleCells().map((cell) => (
              <td key={cell.id}>
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const gridColumns: ColumnRegular[] = [
  { prop: 'sku', name: 'SKU', size: 74, readonly: true },
  { prop: 'name', name: 'Item', size: 100, readonly: true },
  { prop: 'category', name: 'Category', size: 66, readonly: true },
  { prop: 'quantity', name: 'Quantity', size: 70, sortable: true },
];

function GridInventory({
  rows,
  saving,
  commit,
  dark,
}: TableProps & { dark: boolean }) {
  // The shared inventory state owns all writes. The grid supplies the editor.
  function onBeforeEdit(event: RevoGridCustomEvent<BeforeSaveDataDetails>) {
    event.preventDefault();
    const { model, prop, val } = event.detail;
    if (prop === 'quantity') commit(model.sku, val);
  }

  return (
    <RevoGrid
      aria-label="RevoGrid inventory"
      source={rows}
      columns={gridColumns}
      readonly={saving}
      useClipboard={false}
      theme={dark ? 'darkCompact' : 'compact'}
      rowSize={36}
      hideAttribution
      onBeforeedit={onBeforeEdit}
    />
  );
}

function InventoryPanel({
  library,
  dark,
}: {
  library: 'TanStack Table' | 'RevoGrid';
  dark: boolean;
}) {
  const [confirmed, setConfirmed] = useState(initialItems);
  const [drafts, setDrafts] = useState<Record<string, number>>({});
  const [hardwareOnly, setHardwareOnly] = useState(false);
  const [saving, setSaving] = useState(false);
  const [rejectNext, setRejectNext] = useState(true);
  const [retry, setRetry] = useState(false);
  const [message, setMessage] = useState('The first save will be rejected.');
  const [lastRequest, setLastRequest] = useState<Change[]>([]);

  const rows = useMemo(
    () =>
      confirmed
        .filter((item) => !hardwareOnly || item.category === 'Hardware')
        .map((item) => ({
          ...item,
          quantity: drafts[item.sku] ?? item.quantity,
        })),
    [confirmed, drafts, hardwareOnly],
  );

  function commit(sku: string, value: unknown) {
    if (saving) return;
    const original = confirmed.find((item) => item.sku === sku);
    if (!original) return;
    const text = String(value).trim();
    const quantity = Number(text);
    if (
      !/^\d+$/.test(text) ||
      !Number.isSafeInteger(quantity) ||
      quantity > 999
    ) {
      setMessage(`${sku} needs a whole number from 0 to 999.`);
      return;
    }
    setDrafts((current) => {
      const next = { ...current };
      if (quantity === original.quantity) delete next[sku];
      else next[sku] = quantity;
      return next;
    });
    setMessage(
      quantity === original.quantity
        ? `${sku} matches the saved quantity.`
        : `${sku} has an unsaved quantity of ${quantity}.`,
    );
    return quantity;
  }

  async function save() {
    const changes = Object.entries(drafts).map(([sku, quantity]) => ({
      sku,
      quantity,
    }));
    if (saving || !changes.length) return;
    setSaving(true);
    setLastRequest(changes);
    setMessage('Sending changes to the simulated server…');

    await new Promise<void>((resolve) => setTimeout(resolve, 350));
    if (rejectNext) {
      setRejectNext(false);
      setRetry(true);
      setMessage(
        'Save rejected. The saved quantities are unchanged. Retry to send your draft.',
      );
    } else {
      const accepted = new Map(
        changes.map(({ sku, quantity }) => [sku, quantity]),
      );
      setConfirmed((items) =>
        items.map((item) => ({
          ...item,
          quantity: accepted.get(item.sku) ?? item.quantity,
        })),
      );
      setDrafts({});
      setRetry(false);
      setMessage(
        'Save accepted. Reload saved values to check the confirmed quantity.',
      );
    }
    setSaving(false);
  }

  function reload() {
    setDrafts({});
    setRetry(false);
    setHardwareOnly(false);
    setMessage('Reloaded saved values from the simulated server.');
  }

  const pending = Object.keys(drafts).length;
  const savedTape = confirmed.find((item) => item.sku === 'SUP-203')?.quantity;

  return (
    <section className="inventory-panel" aria-label={library}>
      <div className="inventory-panel-heading">
        <h3>{library}</h3>
        <label>
          <input
            type="checkbox"
            checked={hardwareOnly}
            onChange={(event) => setHardwareOnly(event.currentTarget.checked)}
          />
          Hardware only
        </label>
      </div>
      <div className="inventory-table-viewport">
        {library === 'TanStack Table' ? (
          <TanStackInventory rows={rows} saving={saving} commit={commit} />
        ) : (
          <GridInventory
            rows={rows}
            saving={saving}
            commit={commit}
            dark={dark}
          />
        )}
      </div>
      <div className="inventory-actions">
        <button
          className="inventory-primary"
          disabled={saving || !pending}
          onClick={save}
        >
          {retry ? 'Retry save' : 'Save changes'}
        </button>
        <button disabled={saving} onClick={reload}>
          Reload saved values
        </button>
      </div>
      <p className="inventory-status" role="status">
        {message}
      </p>
      <dl className="inventory-evidence">
        <dt>Pending rows</dt>
        <dd>{pending}</dd>
        <dt>Saved packing tape</dt>
        <dd>{savedTape}</dd>
        <dt>Last request</dt>
        <dd>
          <code>
            {lastRequest.length ? JSON.stringify(lastRequest) : 'None'}
          </code>
        </dd>
      </dl>
    </section>
  );
}

export function InventoryComparison({ dark }: { dark: boolean }) {
  return (
    <div className="inventory-comparison">
      <InventoryPanel library="TanStack Table" dark={dark} />
      <InventoryPanel library="RevoGrid" dark={dark} />
    </div>
  );
}
