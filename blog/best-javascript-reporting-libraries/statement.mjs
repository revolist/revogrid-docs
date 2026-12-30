export const charges = [
  { id: 'S-201', team: 'Retail', service: 'Express', cents: 3600 },
  { id: 'S-202', team: 'Wholesale', service: 'Ground', cents: 1850 },
  { id: 'S-203', team: 'Retail', service: 'Ground', cents: 1200 },
  { id: 'S-204', team: 'Retail', service: 'Express', cents: 2400 },
  { id: 'S-205', team: 'Wholesale', service: 'Express', cents: 4500 },
  { id: 'S-206', team: 'Wholesale', service: 'Ground', cents: 2800 },
  { id: 'S-207', team: 'Retail', service: 'Ground', cents: 1650 },
];
export const credit = {
  id: 'C-204',
  team: 'Retail',
  service: 'Express',
  cents: -2400,
};

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});
export const money = (cents) => currency.format(cents / 100);
export const total = (rows) => rows.reduce((sum, row) => sum + row.cents, 0);

// The fixture uses short, single-line labels. Real templates must measure wrapping.
export function statementHtml(rows) {
  const doc = document.implementation.createHTMLDocument('Parcel statement');
  doc.documentElement.lang = 'en';
  function add(parent, tag, value) {
    const node = doc.createElement(tag);
    if (value !== undefined) node.textContent = value;
    parent.append(node);
    return node;
  }
  add(doc.head, 'meta').setAttribute('charset', 'utf-8');
  const viewport = add(doc.head, 'meta');
  viewport.name = 'viewport';
  viewport.content = 'width=device-width, initial-scale=1';
  add(
    doc.head,
    'style',
    `
    body { font: 16px/1.5 system-ui; margin: auto; max-width: 42rem; }
    section { padding: 1rem; }
    section + section { break-before: page; border-top: 1px solid #ccc; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: .5em 0; border-bottom: 1px solid #ddd; text-align: left; }
    th:last-child, td:last-child, p { text-align: right; font-variant-numeric: tabular-nums; }
    @media screen and (max-width: 25rem) {
      section { padding: .5rem; }
      table { font-size: .85rem; }
    }
    @media print { section + section { border: 0; } }
  `,
  );
  const size = 4;
  for (let i = 0; i < rows.length; i += size) {
    const page = add(doc.body, 'section');
    const lines = rows.slice(i, i + size);
    add(
      page,
      'small',
      `Sample · Page ${i / size + 1} of ${Math.ceil(rows.length / size)}`,
    );
    add(page, 'h1', 'Parcel statement');
    const table = add(page, 'table');
    const header = add(table.createTHead(), 'tr');
    for (const title of ['Ref', 'Team', 'Service', 'USD'])
      add(header, 'th', title);
    const body = table.createTBody();
    for (const row of lines) {
      const tr = add(body, 'tr');
      for (const cell of [row.id, row.team, row.service, money(row.cents)])
        add(tr, 'td', cell);
    }
    if (lines.some((line) => line.id === credit.id))
      add(page, 'small', 'C-204 credits shipment S-204.');
    add(page, 'p', `Page subtotal ${money(total(lines))}`);
    if (i + size >= rows.length)
      add(page, 'p', `Amount due ${money(total(rows))}`);
  }
  return '<!doctype html>' + doc.documentElement.outerHTML;
}
