import type { ColumnRegular } from '@revolist/revogrid';
import { DEFAULT_VARIANCE_THRESHOLD } from './report-state';

export function landingRowClasses(kind: unknown) {
  return {
    'fr-group-cell': kind === 'group',
    'fr-calculated-cell': kind === 'calculated' || kind === 'ratio',
  };
}

export function landingVariance(
  favorable: boolean | null,
  variancePercent: number | null,
) {
  return {
    favorable,
    highlightVariance:
      variancePercent !== null &&
      Math.abs(variancePercent) >= DEFAULT_VARIANCE_THRESHOLD * 100,
  };
}

export function landingAmountColumn(
  prop: string,
  name: string,
  size = 96,
): ColumnRegular {
  const isVariance = prop === 'variance' || prop === 'change';
  return {
    prop,
    name,
    size,
    cellProperties: ({ model }) => ({
      class: {
        ...landingRowClasses(model.kind),
        'fr-landing-money': true,
        'fr-default-context-cell': model.focusColumn === prop,
        'fr-forecast-cell': prop === 'scenario',
        'fr-positive': isVariance && model.favorable === true,
        'fr-negative': isVariance && model.favorable === false,
        'fr-variance-highlight': isVariance && model.highlightVariance === true,
      },
    }),
  };
}
