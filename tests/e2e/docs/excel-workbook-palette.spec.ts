import { expect, test } from '@playwright/test';

for (const route of ['/demo/excel', '/excel-data-grid']) {
  for (const width of [1440, 390]) {
    test(`worksheet color palette fits its swatches on ${route} at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      const workbook = page.locator('.excel-workbook-demo');
      const budget = workbook.locator(
        '.rv-worksheet-tabs__item[data-worksheet-id="Budget"]',
      );
      await budget.hover();
      await budget
        .getByRole('button', { name: /Change Budget tab color/ })
        .click();
      const palette = workbook.getByRole('dialog', {
        name: /Change Budget tab color/,
      });
      await expect(palette).toBeVisible();
      await palette.getByRole('button', { name: 'Custom color' }).click();
      const spacing = await palette.evaluate((element) => {
        const box = element.getBoundingClientRect();
        const swatches = element.querySelectorAll('.rv-color-palette__swatch');
        const first = swatches[0].getBoundingClientRect();
        const last = swatches[4].getBoundingClientRect();
        return { left: first.left - box.left, right: box.right - last.right };
      });
      expect(Math.abs(spacing.left - spacing.right)).toBeLessThan(3);
      await expect(palette.locator('input[type="text"]')).toBeVisible();
      await palette.locator('[data-rv-color-palette-value="#e53935"]').click();
      await expect(
        budget.getByRole('button', { name: /Change Budget tab color/ }),
      ).toHaveAttribute('aria-label', /#e53935/i);
    });
  }
}
