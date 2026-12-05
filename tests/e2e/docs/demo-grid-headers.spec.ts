import { expect, test } from '@playwright/test';

const demos = [
  'ads-analytics',
  'brand-scorecard',
  'crew-timesheets',
  'demand-forecast',
  'growth-explorer',
  'patient-access',
  'project-budget',
  'sales-performance',
  'service-health',
  'store-sales-vs-targets',
  'supplier-quality',
  'visit-planner',
];

for (const demo of demos) {
  for (const theme of ['light', 'dark']) {
    test(`${demo} grid headers are transparent in ${theme} mode`, async ({
      page,
    }) => {
      await page.addInitScript(
        (value) => localStorage.setItem('vitepress-theme-appearance', value),
        theme,
      );
      await page.goto(`/demo/${demo}`);
      const headers = page.locator(
        '.demo-shell revo-grid revogr-header .rgHeaderCell',
      );
      await expect(headers.first()).toBeVisible();
      const backgrounds = await headers.evaluateAll((elements) =>
        elements
          .filter((element) => element.getClientRects().length)
          .map((element) => getComputedStyle(element).backgroundColor),
      );
      expect(backgrounds.length).toBeGreaterThan(0);
      expect(backgrounds.every((color) => color === 'rgba(0, 0, 0, 0)')).toBe(
        true,
      );
    });
  }
}

for (const demo of [
  'ai-agent',
  'audit-history',
  'column-collapse',
  'context-menu',
  'excel',
  'filtering',
  'grid-at-scale',
  'hr',
  'infinity-scroll',
  'planning',
  'project-portfolio',
  'row-master',
  'tree-data',
]) {
  for (const theme of ['light', 'dark']) {
    test(`${demo} standalone grid headers are transparent in ${theme} mode`, async ({
      page,
    }) => {
      await page.addInitScript(
        (value) => localStorage.setItem('vitepress-theme-appearance', value),
        theme,
      );
      await page.goto(`/demo/${demo}`);
      const headers = page.locator('revo-grid revogr-header .rgHeaderCell');
      await expect(headers.first()).toBeVisible();
      if (demo === 'excel')
        await expect(
          page.locator('.spreadsheet-header-leaf').first(),
        ).toBeVisible();
      if (demo === 'filtering')
        await expect(
          page.locator('.rv-filter-active-column').first(),
        ).toBeVisible();
      const backgrounds = await headers.evaluateAll((elements) =>
        elements
          .filter((element) => element.getClientRects().length)
          .map((element) => getComputedStyle(element).backgroundColor),
      );
      expect(backgrounds.length).toBeGreaterThan(0);
      expect(backgrounds.every((color) => color === 'rgba(0, 0, 0, 0)')).toBe(
        true,
      );
    });
  }
}
