import React, { useEffect, useMemo } from 'react';
import { RevoGrid } from '@revolist/react-datagrid';
import type { BeforeSaveDataDetails, ColumnRegular } from '@revolist/revogrid';
import type { Item, TableProps } from './inventory';
import './grid-inventory.css';

const dollars = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

const columns: ColumnRegular[] = [
  { prop: 'sku', name: 'SKU', size: 78, readonly: true },
  { prop: 'name', name: 'Item', size: 110, readonly: true },
  {
    prop: 'quantity',
    name: 'Quantity',
    size: 80,
    sortable: true,
    cellTemplate: (h, { model }) =>
      h(
        'span',
        {
          class: model.quantityDraft
            ? 'inventory-grid-draft'
            : 'inventory-grid-number',
        },
        model.quantity,
      ),
  },
  { prop: 'category', name: 'Category', size: 104, readonly: true },
  {
    prop: 'price',
    name: 'Unit price',
    size: 96,
    readonly: true,
    cellTemplate: (h, { model }) =>
      h(
        'span',
        { class: 'inventory-grid-number' },
        dollars.format(model.price),
      ),
  },
  {
    prop: 'value',
    name: 'Value',
    size: 104,
    readonly: true,
    cellTemplate: (h, { model }) =>
      h(
        'span',
        { class: 'inventory-grid-number' },
        dollars.format(model.quantity * model.price),
      ),
  },
];

type GridPasteEvent = CustomEvent<{ event: ClipboardEvent; dataText: string }>;

export function GridInventory({
  rows,
  saving,
  dark,
  commit,
  paste,
  drafts,
}: TableProps) {
  const gridRef = React.useRef<HTMLRevoGridElement>(null);
  const source = useMemo(
    () =>
      rows.map((row) =>
        Object.hasOwn(drafts, row.sku) ? { ...row, quantityDraft: true } : row,
      ),
    [rows, drafts],
  );

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const pasteQuantities = async (event: Event) => {
      // Preserve the plain-text clipboard before Core parses or clips it to the grid.
      const { event: clipboardEvent, dataText } = (event as GridPasteEvent)
        .detail;
      event.preventDefault();
      if (saving || !dataText || clipboardEvent.defaultPrevented) return;

      const target = await grid.getFocused();
      if (target?.column?.prop !== 'quantity') return;
      const visible: Item[] = await grid.getVisibleSource(target.rowType);
      const start = target.cell.y;
      if (visible[start]?.sku !== target.model?.sku) return;
      paste(
        visible.slice(start).map(({ sku }) => sku),
        dataText,
      );
    };

    grid.addEventListener('beforepaste', pasteQuantities);
    return () => grid.removeEventListener('beforepaste', pasteQuantities);
  }, [paste, saving]);

  // #region grid-edit
  function onBeforeEdit(event: CustomEvent<BeforeSaveDataDetails>) {
    event.preventDefault();
    const { model, prop, val } = event.detail;
    if (!saving && prop === 'quantity') commit(model.sku, val);
  }
  // #endregion grid-edit

  return (
    <RevoGrid
      ref={gridRef}
      className="inventory-core-grid"
      aria-label="RevoGrid inventory"
      source={source}
      columns={columns}
      readonly={saving}
      useClipboard
      resize
      stretch
      theme={dark ? 'darkCompact' : 'compact'}
      rowSize={40}
      hideAttribution
      onBeforeedit={onBeforeEdit}
      onBeforerangeedit={(event) => event.preventDefault()}
    />
  );
}
