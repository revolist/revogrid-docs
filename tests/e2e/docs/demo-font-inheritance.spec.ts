import { expect, test } from '@playwright/test';

for (const [path, selector] of [
  ['/demo/', '.embedded-shell'],
  ['/demo/project-budget', '.workbench--project-budget'],
  ['/demo/demand-forecast', '.forecast'],
  ['/demo/project-portfolio', '.portfolio-toolbar'],
] as const) {
  test(`${path} inherits the host font`, async ({ page }) => {
    await page.goto(path);
    const demo = page.locator(selector).first();
    await expect(demo).toBeVisible();
    await page.evaluate(() => {
      document.body.style.fontFamily = 'Georgia, serif';
    });
    await expect
      .poll(() => demo.evaluate((el) => getComputedStyle(el).fontFamily))
      .toContain('Georgia');
  });
}
