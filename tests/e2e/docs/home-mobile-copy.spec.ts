import { expect, test } from '@playwright/test';

for (const width of [320, 390, 1440]) {
  test(`hero copy at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const claim = page.locator('.rg-hero-performance');
    const benchmark = claim.getByRole('link', {
      name: 'Our 1M-row grid scrolled at 59 FPS (median).',
      includeHidden: true,
    });
    await expect(benchmark).toHaveAttribute('href', '/benchmarks#Results');
    if (width <= 640) {
      await expect(claim).toBeHidden();
      await expect(benchmark).toBeHidden();
    } else {
      await expect(claim).toBeVisible();
      await expect(benchmark).toBeVisible();
    }
    await expect(page.locator('.rg-hero-sub')).toContainText(
      'MIT-licensed JavaScript grid core with inline editing, virtual scrolling and custom cells. Add Pro plugins as needed.',
    );
    await expect(page.locator('.rg-hero-sub')).toBeVisible();
    const taglineFitsViewport = await page
      .locator('.rg-hero-sub > span')
      .last()
      .evaluate((tagline) => {
        const range = document.createRange();
        range.selectNodeContents(tagline);
        const lines = [...range.getClientRects()];
        return (
          lines.length > 0 &&
          lines.every((line) => line.left >= -1 && line.right <= innerWidth + 1)
        );
      });
    expect(taglineFitsViewport).toBe(true);
  });
}
