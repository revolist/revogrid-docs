import { expect, test } from '@playwright/test';
import { ADVANCED_GRID_SHOWCASES } from '../../../commercial/advancedGridShowcases';

for (const showcase of ADVANCED_GRID_SHOWCASES) {
  test(`${showcase.title} renders its grid on mobile`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(
      `/demo/${'slug' in showcase ? showcase.slug : showcase.id}`,
    );
    const grid = page.locator('revo-grid').first();
    await expect(grid).toBeVisible();
    await expect(grid.locator('revogr-data .rgCell').first()).toBeVisible();
    expect((await grid.boundingBox())!.height).toBeGreaterThan(200);
    const shell = page.locator('.demo-page-workspace .demo-shell').first();
    const body = shell.locator('.demo-shell__body').first();
    await expect(shell).toHaveCSS('border-radius', '0px');
    await expect(body).toHaveCSS('border-radius', '0px');
    const box = (await body.boundingBox())!;
    expect(box.x).toBe(0);
    expect(box.width).toBe(390);
  });
}
