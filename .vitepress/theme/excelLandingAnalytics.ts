import { publicScreenPath } from './interestTaxonomy';

// The action IDs are stable GA4 values, independent of the CTA's marketing copy.
const excelCtas = {
  excel_hero_workbook: { path: '/demo/excel', stage: 'explore' },
  excel_hero_trial: { path: '/trial', stage: 'trial' },
  excel_footer_workbook: { path: '/demo/excel', stage: 'explore' },
  excel_footer_documentation: { path: '/guide/cell/formula', stage: 'explore' },
} as const;

type ExcelCta = keyof typeof excelCtas;

export function getExcelLandingCta(
  event: MouseEvent,
  sourcePage: string,
  origin: string,
) {
  if (
    sourcePage !== '/excel-data-grid' ||
    !event.isTrusted ||
    (event.type === 'auxclick' && event.button !== 1) ||
    !(event.target instanceof Element)
  )
    return;

  const anchor = event.target.closest<HTMLAnchorElement>(
    'a[data-excel-cta][href]',
  );
  const action = anchor?.dataset.excelCta as ExcelCta | undefined;
  if (!anchor || !action || !Object.hasOwn(excelCtas, action)) return;
  const cta = excelCtas[action];
  const url = new URL(anchor.href);
  if (url.origin !== origin || publicScreenPath(url.href) !== cta.path) return;
  return { action, stage: cta.stage };
}
