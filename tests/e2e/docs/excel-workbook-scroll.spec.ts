import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 980, height: 680 } });

test('Excel workbook recycles cells while scrolling to the last budget row and column', async ({
  page,
}) => {
  await page.goto('/demo/excel');
  const grid = page.locator(
    '.excel-workbook-demo revo-grid[aria-label="Budget"]',
  );
  const viewport = grid.locator('revogr-viewport-scroll.rgCol .vertical-inner');
  const first = viewport.locator('.rgCell[data-rgrow="0"][data-rgcol="0"]');
  const last = viewport.locator('.rgCell[data-rgrow="31"][data-rgcol="13"]');

  await expect(first).toBeInViewport();
  await expect(viewport.locator('.rgRow[data-rgrow="31"]')).toHaveCount(0);
  await expect(viewport.locator('.rgCell[data-rgcol="13"]')).toHaveCount(0);
  await viewport.hover({ position: { x: 200, y: 120 } });
  await page.mouse.wheel(0, 1000);
  await page.mouse.wheel(1000, 0);
  await expect(last).toBeInViewport();
  await expect(first).toHaveCount(0);

  await page.mouse.wheel(-1000, 0);
  await page.mouse.wheel(0, -1000);
  await expect(first).toBeInViewport();
});
