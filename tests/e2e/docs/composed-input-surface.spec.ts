import { expect, test } from '@playwright/test';

for (const theme of ['light', 'dark'] as const) {
  test(`sales performance composed inputs are transparent in ${theme} mode`, async ({
    page,
  }) => {
    await page.addInitScript(
      (value) => localStorage.setItem('vitepress-theme-appearance', value),
      theme,
    );
    await page.goto('/demo/sales-performance');
    await page.getByRole('button', { name: 'Open Alder Summit Boot' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { name: 'Edit Product' }).click();
    for (const name of ['List Price', 'Landed Cost', 'Cost to Serve']) {
      const input = dialog.getByRole('spinbutton', { name, exact: true });
      await expect(input).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    }
    const landed = dialog.getByRole('spinbutton', { name: 'Landed Cost' });
    const previous = Number(await landed.inputValue());
    await dialog.getByRole('button', { name: 'Increase Landed Cost' }).click();
    await expect(landed).toHaveValue(String(previous + 1));
  });
}
