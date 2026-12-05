import { expect, test } from '@playwright/test';

for (const path of ['/demo/', '/demo/pivot-scale']) {
  test(`grid uses the docs font on ${path}`, async ({ page }) => {
    await page.goto(path);
    const grid = page.locator('.demo-page-workspace revo-grid').first();
    await expect(grid).toBeVisible();
    await expect(grid.locator('.rgCell').first()).toHaveCSS(
      'font-family',
      /Poppins/,
    );
  });
}
