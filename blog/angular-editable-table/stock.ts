export type Stock = { sku: string; min: number; max: number };
export type Draft = { sku: string; min: string; max: string; applied: string };

export const initial: Stock[] = [
  { sku: 'Bolts', min: 12, max: 30 },
  { sku: 'Nuts', min: 20, max: 50 },
  { sku: 'Rivets', min: 8, max: 24 },
];

export function drafts(rows: Stock[]): Draft[] {
  return rows.map(({ sku, min, max }) => ({
    sku,
    min: String(min),
    max: String(max),
    applied: `${min}–${max}`,
  }));
}

function units(raw: string) {
  const text = String(raw ?? '').trim();
  return /^\d+$/.test(text) && Number(text) <= 9999 ? Number(text) : null;
}

export function validate(rows: Draft[]) {
  const errors: string[] = [];
  const values: Stock[] = [];
  for (const row of rows) {
    const min = units(row.min);
    const max = units(row.max);
    if (min === null)
      errors.push(`${row.sku} · Min needs a whole number from 0 to 9999.`);
    if (max === null)
      errors.push(`${row.sku} · Max needs a whole number from 0 to 9999.`);
    if (min === null || max === null) continue;
    if (min >= max) {
      errors.push(`${row.sku} · Min (${min}) must be below Max (${max}).`);
      continue;
    }
    values.push({ sku: row.sku, min, max });
  }
  return { errors, values: errors.length ? null : values };
}

export function changedParts(rows: Draft[]) {
  return rows
    .filter((row) => `${row.min}–${row.max}` !== row.applied)
    .map((row) => row.sku);
}
