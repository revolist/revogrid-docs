import type { ColumnRegular } from '@revolist/revogrid';
import { NumberEditor } from '@revolist/revogrid-pro';
import { ownerColumn, statusColumn } from '../shared/columns';
import { customerRows } from '../shared/customerData';
import { defineCapabilityExample } from '../shared/defineExample';

const defaults = {
  height: 224,
  rowSize: 32,
  theme: (isDark: boolean) => (isDark ? 'darkCompact' : 'compact'),
};

export function createVirtualScrollExample() {
  return defineCapabilityExample({
    ...defaults,
    id: 'virtual-scroll',
    columns: [{ prop: 'id', name: 'Row' }],
    source: Array.from({ length: 100_000 }, (_, i) => ({ id: i + 1 })),
    readonly: true,
  });
}

const customerColumns: ColumnRegular[] = [
  { prop: 'company', name: 'Customer' },
  { prop: 'owner', name: 'Owner' },
  { prop: 'health', name: 'Status' },
];

export const cellRenderersExample = defineCapabilityExample({
  ...defaults,
  id: 'cell-renderers',
  columns: [customerColumns[0], ownerColumn, statusColumn],
  source: customerRows,
  readonly: true,
});

const inventory = [
  { item: 'Monitor stand', quantity: 18, price: 124 },
  { item: 'Mechanical keyboard', quantity: 24, price: 130 },
  { item: 'Docking station', quantity: 11, price: 195 },
  { item: 'Webcam', quantity: 32, price: 90 },
  { item: 'Desk lamp', quantity: 27, price: 90 },
];

export const customEditorsExample = defineCapabilityExample({
  ...defaults,
  id: 'custom-editors',
  columns: [
    { prop: 'item', name: 'Product', size: 170, readonly: true },
    {
      prop: 'quantity',
      name: 'Quantity',
      editor: NumberEditor,
      numberEditor: { label: 'Quantity', min: 0, step: 1 },
    },
  ],
  source: inventory.map((row) => ({ ...row })),
});

export const frameworkApiExample = defineCapabilityExample({
  ...defaults,
  id: 'framework-api',
  columns: [
    { prop: 'item', name: 'Product', size: 170, readonly: true },
    { prop: 'price', name: 'Price' },
  ],
  source: inventory.map((row) => ({ ...row })),
});

export const licensingExample = defineCapabilityExample({
  ...defaults,
  id: 'licensing',
  columns: customerColumns,
  source: customerRows,
  readonly: true,
});
