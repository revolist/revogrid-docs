import React, { useCallback, useEffect, useState } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import {
  columnResizingFeature,
  columnSizingFeature,
  createSortedRowModel,
  rowSortingFeature,
  sortFns,
  tableFeatures,
  useTable,
  type ColumnDef,
} from 'tanstack-table-v9';
import type { Item, TableProps } from './inventory';
import './tanstack-inventory.css';

const rowHeight = 40;
const headerHeight = 40;
const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});
// #region table-features
const features = tableFeatures({
  columnSizingFeature,
  columnResizingFeature,
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns,
});
// #endregion table-features

const columns: ColumnDef<typeof features, Item>[] = [
  { accessorKey: 'sku', header: 'SKU', size: 78, enableSorting: false },
  { accessorKey: 'name', header: 'Item', size: 110, enableSorting: false },
  {
    accessorKey: 'quantity',
    header: 'Quantity',
    size: 80,
    sortDescFirst: false,
  },
  {
    accessorKey: 'category',
    header: 'Category',
    size: 102,
    enableSorting: false,
  },
  {
    accessorKey: 'price',
    header: 'Unit price',
    size: 92,
    enableSorting: false,
    cell: ({ getValue }) => usd.format(getValue<number>()),
  },
  {
    id: 'value',
    accessorFn: (item) => item.quantity * item.price,
    header: 'Value',
    size: 104,
    enableSorting: false,
    cell: ({ getValue }) => usd.format(getValue<number>()),
  },
];

type QuantityInputProps = Pick<TableProps, 'saving' | 'commit'> & {
  item: Item;
  pending: boolean;
  pasteRows: (text: string) => void;
};

function QuantityInput({
  item,
  saving,
  commit,
  pending,
  pasteRows,
}: QuantityInputProps) {
  const [text, setText] = useState(String(item.quantity));
  useEffect(() => setText(String(item.quantity)), [item.quantity]);

  return (
    <input
      aria-label={`Quantity for ${item.sku}`}
      inputMode="numeric"
      value={text}
      disabled={saving}
      data-pending={pending}
      onChange={(event) => setText(event.currentTarget.value)}
      onBlur={({ currentTarget }) => {
        if (currentTarget.value === String(item.quantity)) return;
        const quantity = commit(item.sku, currentTarget.value);
        setText(String(quantity ?? item.quantity));
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter') event.currentTarget.blur();
        if (event.key === 'Escape') setText(String(item.quantity));
      }}
      onPaste={(event) => {
        const input = event.clipboardData.getData('text/plain');
        if (!/[\r\n\t]/.test(input.replace(/\r?\n$/, ''))) return;
        event.preventDefault();
        setText(String(item.quantity));
        pasteRows(input);
      }}
    />
  );
}

type InventoryTable = ReturnType<typeof useTable<typeof features, Item>>;

function InventoryHeader({ table }: { table: InventoryTable }) {
  return (
    <thead>
      {table.getHeaderGroups().map((group) => (
        <tr key={group.id} aria-rowindex={1}>
          {group.headers.map((header) => {
            const { column } = header;
            const direction = column.getIsSorted();
            const resize = header.getResizeHandler();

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
                {column.getCanSort() ? (
                  <button
                    type="button"
                    aria-label="Sort quantity"
                    onClick={column.getToggleSortingHandler()}
                  >
                    <table.FlexRender header={header} />
                    <span aria-hidden="true">
                      {direction === 'asc'
                        ? '↑'
                        : direction === 'desc'
                          ? '↓'
                          : '↕'}
                    </span>
                  </button>
                ) : (
                  <table.FlexRender header={header} />
                )}
                {column.getCanResize() && (
                  <span
                    className="tanstack-inventory-resize"
                    role="separator"
                    aria-orientation="vertical"
                    aria-label={`Resize ${column.columnDef.header} column`}
                    aria-valuemin={72}
                    aria-valuemax={360}
                    aria-valuenow={column.getSize()}
                    tabIndex={0}
                    onMouseDown={resize}
                    onTouchStart={resize}
                    onDoubleClick={() => column.resetSize()}
                    onKeyDown={(event) => {
                      if (
                        event.key !== 'ArrowLeft' &&
                        event.key !== 'ArrowRight'
                      )
                        return;
                      event.preventDefault();
                      const delta = event.key === 'ArrowLeft' ? -10 : 10;
                      const size = Math.max(
                        72,
                        Math.min(360, column.getSize() + delta),
                      );
                      table.setColumnSizing((current) => ({
                        ...current,
                        [column.id]: size,
                      }));
                    }}
                  />
                )}
              </th>
            );
          })}
        </tr>
      ))}
    </thead>
  );
}

function SpacerRow({ height, colSpan }: { height: number; colSpan: number }) {
  if (!height) return null;
  return (
    <tr aria-hidden="true">
      <td
        className="tanstack-inventory-spacer"
        colSpan={colSpan}
        style={{ height }}
      />
    </tr>
  );
}

export function TanStackInventory({
  rows,
  saving,
  dark,
  commit,
  paste,
  drafts,
}: TableProps) {
  const viewport = React.useRef<HTMLDivElement>(null);
  // #region table-model
  const table = useTable({
    features,
    data: rows,
    columns,
    getRowId: (item) => item.sku,
    defaultColumn: { minSize: 72, maxSize: 360 },
    columnResizeMode: 'onChange',
  });
  // #endregion table-model

  const orderedRows = table.getRowModel().rows;
  const getRowKey = useCallback(
    (index: number) => orderedRows[index].id,
    [orderedRows],
  );
  const virtualizer = useVirtualizer({
    count: orderedRows.length,
    getScrollElement: () => viewport.current,
    estimateSize: () => rowHeight,
    getItemKey: getRowKey,
    scrollMargin: headerHeight,
    overscan: 5,
  });
  const visible = virtualizer.getVirtualItems();
  const top = (visible[0]?.start ?? headerHeight) - headerHeight;
  const bottom =
    virtualizer.getTotalSize() -
    ((visible.at(-1)?.end ?? headerHeight) - headerHeight);

  return (
    <div
      className="tanstack-inventory-viewport"
      data-dark={dark}
      ref={viewport}
    >
      <table
        className="tanstack-inventory-table"
        aria-rowcount={orderedRows.length + 1}
        style={{ minWidth: table.getTotalSize() }}
      >
        <caption className="tanstack-inventory-caption">
          TanStack Table inventory
        </caption>
        <colgroup>
          {table.getAllLeafColumns().map((column) => (
            <col key={column.id} style={{ width: column.getSize() }} />
          ))}
        </colgroup>
        <InventoryHeader table={table} />
        <tbody>
          <SpacerRow height={top} colSpan={columns.length} />
          {visible.map(({ index }) => {
            const row = orderedRows[index];
            return (
              <tr key={row.id} aria-rowindex={index + 2} data-index={index}>
                {row.getAllCells().map((cell) => (
                  <td key={cell.id} data-column={cell.column.id}>
                    {cell.column.id === 'quantity' ? (
                      <QuantityInput
                        item={row.original}
                        saving={saving}
                        commit={commit}
                        pending={Object.hasOwn(drafts, row.id)}
                        pasteRows={(text) =>
                          paste(
                            orderedRows.slice(index).map(({ id }) => id),
                            text,
                          )
                        }
                      />
                    ) : (
                      <table.FlexRender cell={cell} />
                    )}
                  </td>
                ))}
              </tr>
            );
          })}
          <SpacerRow height={bottom} colSpan={columns.length} />
        </tbody>
      </table>
    </div>
  );
}
