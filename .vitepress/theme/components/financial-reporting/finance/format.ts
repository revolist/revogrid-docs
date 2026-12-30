import type { Currency } from './types.ts';

export type DisplayScale = 'units' | 'thousands' | 'millions';
interface FormatOptions {
  currency?: Currency;
  scale?: DisplayScale;
  decimals?: number;
  zeroAsDash?: boolean;
  kind?: 'money' | 'percent' | 'points';
}

const divisors: Record<DisplayScale, number> = {
  units: 100,
  thousands: 100_000,
  millions: 100_000_000,
};
const formatters = new Map<string, Intl.NumberFormat>();

export function formatValue(
  value: number | null | undefined,
  options: FormatOptions = {},
): string {
  if (value == null) return '—';
  if (value === 0 && options.zeroAsDash) return '—';
  const kind = options.kind ?? 'money';
  const decimals = options.decimals ?? (kind === 'money' ? 0 : 1);
  const currency = kind === 'money' ? options.currency : undefined;
  const key = `${decimals}:${currency ?? ''}`;
  if (!formatters.has(key)) {
    formatters.set(
      key,
      new Intl.NumberFormat('en-US', {
        ...(currency ? { currency, style: 'currency' } : {}),
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }),
    );
  }
  const divisor = kind === 'money' ? divisors[options.scale ?? 'units'] : 100;
  const suffix = kind === 'percent' ? '%' : kind === 'points' ? ' pp' : '';
  const formatted =
    formatters.get(key)!.format(Math.abs(value) / divisor) + suffix;
  return value < 0 ? `(${formatted})` : formatted;
}
