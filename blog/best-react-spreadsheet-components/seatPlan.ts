export const initial = [
  { id: 'p', workshop: 'Print', seats: 8 },
  { id: 'c', workshop: 'Clay', seats: 12 },
  { id: 'i', workshop: 'Ink', seats: 10 },
];

export function proposeSeats(
  rows: typeof initial,
  id: string,
  value: unknown,
): { error: string } | { rows: typeof initial } {
  if (!rows.some((row) => row.id === id))
    return { error: 'Workshop no longer available.' };
  const raw =
    typeof value === 'string' || typeof value === 'number'
      ? String(value).trim()
      : '';
  if (!/^\d+$/.test(raw) || Number(raw) > 32) {
    return { error: 'Enter a whole number from 0 to 32.' };
  }
  const next = rows.map((row) =>
    row.id === id ? { ...row, seats: Number(raw) } : row,
  );
  const used = next.reduce((sum, row) => sum + row.seats, 0);
  if (used > 32) {
    return { error: `That would use ${used} seats. Only 32 are available.` };
  }
  return { rows: next };
}
