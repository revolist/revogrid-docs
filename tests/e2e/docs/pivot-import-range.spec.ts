import { expect, test } from '@playwright/test';

for (const theme of ['light', 'dark'] as const) {
  test(`import data range uses themed slider in ${theme}`, async ({ page }) => {
    await page.addInitScript(
      (value) => localStorage.setItem('vitepress-theme-appearance', value),
      theme,
    );
    await page.goto('/demo/pivot-import');
    await page.getByRole('button', { name: 'Try sample sales data' }).click();
    const review = page.locator('.import-review');
    const widths = await review.evaluate((el) => {
      const outer = el.getBoundingClientRect();
      const table = el
        .querySelector('.import-preview-scroll')!
        .getBoundingClientRect();
      return {
        outerLeft: outer.left,
        outerRight: outer.right,
        tableLeft: table.left,
        tableRight: table.right,
      };
    });
    expect(Math.abs(widths.outerLeft - widths.tableLeft)).toBeLessThan(2);
    expect(Math.abs(widths.outerRight - widths.tableRight)).toBeLessThan(2);
    await expect(
      review
        .locator('.import-file-summary')
        .getByRole('button', { name: 'Choose another file' }),
    ).toBeVisible();
    const range = page.locator('.import-range');
    const first = range.getByRole('slider', { name: 'First data row' });
    const last = range.getByRole('slider', { name: 'Last data row' });
    await expect(first).toBeVisible();
    await expect(last).toBeVisible();
    const startInput = range.getByRole('textbox', { name: 'First data row' });
    await expect(startInput).toBeVisible();
    const alignment = await range.evaluate((el) => {
      const slider = el
        .querySelector('.sliders_control')!
        .getBoundingClientRect();
      const inputs = el.querySelector('.range-inputs')!.getBoundingClientRect();
      return {
        sliderCenter: (slider.top + slider.bottom) / 2,
        inputsCenter: (inputs.top + inputs.bottom) / 2,
        sliderRight: slider.right,
        inputsLeft: inputs.left,
      };
    });
    expect(
      Math.abs(alignment.sliderCenter - alignment.inputsCenter),
    ).toBeLessThan(3);
    expect(alignment.sliderRight).toBeLessThanOrEqual(alignment.inputsLeft);
    if (theme === 'dark') {
      await expect(startInput).toHaveCSS('color-scheme', 'dark');
      const background = await startInput.evaluate(
        (el) => getComputedStyle(el).backgroundColor,
      );
      const channels = background
        .match(/[\d.]+/g)!
        .slice(0, 3)
        .map(Number);
      expect(Math.max(...channels)).toBeLessThan(100);
    }
    await first.focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('.import-preview-heading')).toContainText(
      '239 rows',
    );
    await page
      .getByRole('button', { name: 'Create pivot', exact: true })
      .click();
    const grid = page.locator('.import-result-grid');
    await expect(grid).toBeVisible();
    await expect(page.locator('.import-report-status')).toContainText(
      '239 selected rows',
    );
    await expect(grid).toHaveCSS('border-top-width', '0px');
    await expect(page.locator('.import-pivot-stage')).toHaveCSS(
      'margin-left',
      '0px',
    );
  });
}
