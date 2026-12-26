export const facts = [
  { region: 'Europe', product: 'SaaS', revenue: 12000 },
  { region: 'Europe', product: 'Services', revenue: 8000 },
  { region: 'US', product: 'SaaS', revenue: 16000 },
];

function addRevenue(left, right) {
  const sum = left + right;
  if (!Number.isSafeInteger(sum)) {
    throw new Error('Revenue sum exceeds the safe integer range');
  }
  return sum;
}

export function buildCrossTab(records) {
  const products = [...new Set(records.map((record) => record.product))].sort();
  const groups = new Map();

  for (const { region, product, revenue } of records) {
    if (!Number.isSafeInteger(revenue)) {
      throw new Error('Revenue must be a safe integer in this example');
    }
    if (!groups.has(region)) groups.set(region, new Map());
    const group = groups.get(region);
    group.set(product, addRevenue(group.get(product) ?? 0, revenue));
  }

  const total = { region: 'Grand total', total: 0 };
  const columns = [
    { prop: 'region', name: 'Region', size: 150 },
    ...products.map((product, index) => ({
      prop: `value${index}`,
      name: product,
      size: 120,
    })),
    { prop: 'total', name: 'Total', size: 120 },
  ];
  const rows = [...groups].map(([region, group]) => {
    const row = { region, total: 0 };
    products.forEach((product, index) => {
      const prop = `value${index}`;
      const value = group.get(product) ?? 0;
      row[prop] = value;
      row.total = addRevenue(row.total, value);
      total[prop] = addRevenue(total[prop] ?? 0, value);
    });
    total.total = addRevenue(total.total, row.total);
    return row;
  });
  return { columns, rows, pinnedBottomSource: [total] };
}
