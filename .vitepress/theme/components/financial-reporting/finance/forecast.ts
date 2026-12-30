import { SCENARIOS, isIncomeCredit, type IncomeAccount } from './accounts.ts';
import { mulDiv } from './generator.ts';
import { ACTUAL_THROUGH } from './periods.ts';
import type { ReportOptions } from './types.ts';

export const FORECAST_DRIVERS = [
  { id: 'subscription-growth', label: 'Subscription growth' },
  { id: 'cost-inflation', label: 'Cost inflation' },
] as const;
export type ForecastDriver = (typeof FORECAST_DRIVERS)[number]['id'];
export const FORECAST_PROFILE_KEY = 'forecast:profile';
export const MAX_FORECAST_CENTS = 10_000_000_000;
const operatingCostGroups = new Set([
  'cost-of-revenue',
  'research',
  'sales',
  'admin',
]);

export function forecastDriverKey(driver: ForecastDriver, month: string) {
  return `forecast:${driver}:${month}`;
}

export function forecastDriverValue(
  overrides: ReportOptions['overrides'],
  driver: ForecastDriver,
  month: string,
) {
  const basisPoints = overrides?.[forecastDriverKey(driver, month)];
  return typeof basisPoints === 'number' &&
    Number.isInteger(basisPoints) &&
    basisPoints >= -10_000 &&
    basisPoints <= 100_000
    ? basisPoints
    : 0;
}

export function forecastScenario(options: ReportOptions) {
  const saved = options.overrides?.[FORECAST_PROFILE_KEY];
  const current = options.scenario;
  if (
    current === 'Base Case' ||
    current === 'Optimistic' ||
    current === 'Conservative'
  )
    return current;
  return (
    (typeof saved === 'number' && Number.isInteger(saved)
      ? SCENARIOS[saved]
      : undefined) ?? 'Base Case'
  );
}

export function modeledForecast(
  base: number,
  credit: boolean,
  scenario?: string,
) {
  const factor =
    scenario === 'Optimistic'
      ? credit
        ? 10_850
        : 9750
      : scenario === 'Conservative'
        ? credit
          ? 9200
          : 10_280
        : 10_220;
  return mulDiv(base, factor);
}

export function forecastLocalAmount(
  base: number,
  account: IncomeAccount,
  month: string,
  options: ReportOptions,
  override: number | undefined,
) {
  if (
    typeof override === 'number' &&
    Number.isSafeInteger(override) &&
    override >= 0 &&
    override <= MAX_FORECAST_CENTS
  )
    return override;

  const credit = isIncomeCredit(account);
  const modeled = modeledForecast(base, credit, forecastScenario(options));
  if (month <= ACTUAL_THROUGH) return modeled;
  const driver =
    account.id === 'enterprise-subscriptions' || account.id === 'self-service'
      ? 'subscription-growth'
      : operatingCostGroups.has(account.group)
        ? 'cost-inflation'
        : undefined;
  return driver
    ? mulDiv(
        modeled,
        10_000 + forecastDriverValue(options.overrides, driver, month),
      )
    : modeled;
}
