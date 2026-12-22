import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 980, height: 680 } });

test('Excel scrolls the small Budget sheet without recycling rows', async ({
  page,
}) => {
  await page.goto('/demo/excel');
  const grid = page.locator(
    '.excel-workbook-demo revo-grid[aria-label="Budget"]',
  );
  const viewport = grid.locator('revogr-viewport-scroll.rgCol .vertical-inner');
  const first = viewport.locator('.rgCell[data-rgrow="0"][data-rgcol="0"]');
  const lastRow = viewport.locator('.rgCell[data-rgrow="31"][data-rgcol="0"]');
  const last = viewport.locator('.rgCell[data-rgrow="31"][data-rgcol="13"]');

  await expect(first).toBeInViewport();
  await expect
    .poll(() =>
      page.evaluate(() => {
        const documentRoot = document.documentElement;
        return documentRoot.scrollHeight - documentRoot.clientHeight;
      }),
    )
    .toBe(0);
  await expect(lastRow).toBeAttached();
  await expect(lastRow).not.toBeInViewport();
  await expect(last).toHaveCount(0);

  await viewport.hover({ position: { x: 200, y: 120 } });
  await page.mouse.wheel(0, 72);
  await expect.poll(() => viewport.evaluate((el) => el.scrollTop)).toBe(72);
  await page.mouse.wheel(0, 1000);
  await expect(lastRow).toBeInViewport();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await expect(first).toBeAttached();
  await expect(first).not.toBeInViewport();

  await page.mouse.wheel(1000, 0);
  await expect(last).toBeInViewport();
  await expect(lastRow).toHaveCount(0);

  await page.mouse.wheel(-1000, 0);
  await page.mouse.wheel(0, -1000);
  await expect(first).toBeInViewport();
});

test('Excel still recycles rows in a larger worksheet', async ({ page }) => {
  await page.goto('/demo/excel');
  await page.getByRole('button', { name: 'Add worksheet' }).click();
  const grid = page.locator(
    '.excel-workbook-demo revo-grid[aria-label="Sheet1"]',
  );
  const viewport = grid.locator('revogr-viewport-scroll.rgCol .vertical-inner');
  const first = viewport.locator('.rgCell[data-rgrow="0"][data-rgcol="0"]');
  const last = viewport.locator('.rgCell[data-rgrow="49"][data-rgcol="0"]');

  await expect(first).toBeInViewport();
  await expect(last).toHaveCount(0);

  await viewport.hover({ position: { x: 200, y: 120 } });
  await page.mouse.wheel(0, 2000);
  await expect(last).toBeInViewport();
  await expect(first).toHaveCount(0);
});
