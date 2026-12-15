import { expect, test } from '@playwright/test';

for (const theme of ['light', 'dark'] as const) {
  test(`spreadsheet compact filters fit their row in ${theme} theme`, async ({
    page,
  }) => {
    await page.addInitScript(
      (value) => localStorage.setItem('vitepress-theme-appearance', value),
      theme,
    );
    await page.goto('/demo/collaboration');
    const input = page
      .locator(
        'revo-grid.spreadsheet-grid .filter-input input[type="text"]:not(:disabled):visible',
      )
      .first();
    await expect(input).toBeVisible();
    const geometry = await input.evaluate((el) => {
      const inputRect = el.getBoundingClientRect();
      const rowRect = el.closest('.filter-input')!.getBoundingClientRect();
      return {
        top: inputRect.top - rowRect.top,
        bottom: inputRect.bottom - rowRect.bottom,
      };
    });
    expect(geometry.top).toBeGreaterThanOrEqual(-1);
    expect(geometry.bottom).toBeLessThanOrEqual(1);
  });
}
