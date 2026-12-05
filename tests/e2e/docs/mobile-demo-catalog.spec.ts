import { expect, test } from '@playwright/test';
import { PRODUCT_CATALOG } from '../../../commercial/productCatalog';

for (const demo of Object.values(PRODUCT_CATALOG.demos)) {
  test(`${demo.title} has a usable mobile workspace`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(demo.pageUrl);
    const workspace = page.locator('.demo-page-workspace');
    await expect(workspace.locator(':scope > *').first()).toBeVisible();
    await expect
      .poll(async () => (await workspace.boundingBox())?.height)
      .toBeGreaterThan(300);
    const bounds = (await workspace.boundingBox())!;
    expect(bounds.x).toBe(0);
    expect(bounds.width).toBe(390);
    const shellBody = workspace.locator('.demo-shell__body').first();
    if (await shellBody.count()) {
      await expect(shellBody).toHaveCSS('border-radius', '0px');
      const bodyBounds = (await shellBody.boundingBox())!;
      expect(bodyBounds.x).toBe(0);
      expect(bodyBounds.width).toBe(390);
    }
    const grids = workspace.locator('revo-grid');
    if (await grids.count()) {
      await expect
        .poll(() =>
          grids.evaluateAll((elements) =>
            elements.some((element) => {
              const box = element.getBoundingClientRect();
              return (
                box.width > 100 &&
                box.height > 100 &&
                getComputedStyle(element).visibility !== 'hidden'
              );
            }),
          ),
        )
        .toBe(true);
    }
  });
}
