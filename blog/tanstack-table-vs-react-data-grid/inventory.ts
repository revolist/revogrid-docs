export type Item = {
  sku: string;
  name: string;
  category: string;
  quantity: number;
  price: number;
};

export type TableProps = {
  rows: Item[];
  saving: boolean;
  dark: boolean;
  commit: (sku: string, value: unknown) => number | undefined;
  paste: (skus: string[], text: string) => void;
  drafts: Record<string, number>;
};

export const inventorySizes = [100, 1_000, 10_000, 100_000] as const;
export type InventorySize = (typeof inventorySizes)[number];

const sampleItems: Item[] = [
  {
    sku: 'SUP-203',
    name: 'Packing tape',
    category: 'Supplies',
    quantity: 12,
    price: 4.5,
  },
  {
    sku: 'HDW-110',
    name: 'Socket wrench',
    category: 'Hardware',
    quantity: 24,
    price: 18.75,
  },
  {
    sku: 'SUP-219',
    name: 'Shipping labels',
    category: 'Supplies',
    quantity: 8,
    price: 7.25,
  },
  {
    sku: 'HDW-305',
    name: 'Drill bit set',
    category: 'Hardware',
    quantity: 16,
    price: 26,
  },
];

const bulkItems = [
  ['Supplies', 'Bubble mailer', 1.5],
  ['Hardware', 'Hex bolt', 0.75],
  ['Supplies', 'Shipping carton', 3.25],
  ['Hardware', 'Lock washer', 0.4],
] as const;

export function buildInventory(size: InventorySize): Item[] {
  return [
    ...sampleItems,
    ...Array.from({ length: size - sampleItems.length }, (_, index) => {
      const [category, name, price] = bulkItems[index % bulkItems.length];
      const id = index + 1;
      return {
        sku: `INV-${String(id).padStart(5, '0')}`,
        name: `${name} ${id}`,
        category,
        price,
        quantity: (id * 17) % 97,
      };
    }),
  ];
}

export function parseQuantity(value: unknown): number | undefined {
  const text = String(value).trim();
  const quantity = Number(text);
  return /^\d+$/.test(text) && Number.isSafeInteger(quantity) && quantity <= 999
    ? quantity
    : undefined;
}
