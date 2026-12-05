import { expect, test } from '@playwright/test';

for (const theme of ['light', 'dark'] as const) {
  test(`new forecast line uses the shared input style in ${theme}`, async ({
    page,
  }) => {
    await page.addInitScript(
      (value) => localStorage.setItem('vitepress-theme-appearance', value),
      theme,
    );
    await page.goto('/demo/demand-forecast');
    await page
      .locator('.forecast-name--group')
      .getByRole('button', { name: 'Add Line · Footwear' })
      .click();
    const input = page.getByRole('textbox', { name: 'Line name' });
    await expect(input).toBeFocused();
    await expect(input).toHaveClass(/\brv-control\b/);
    expect(
      parseFloat(
        await input.evaluate((el) => getComputedStyle(el).borderRadius),
      ),
    ).toBeGreaterThan(0);
    const size = await input.evaluate((el) => ({
      input: el.getBoundingClientRect().width,
      parent: el.parentElement!.getBoundingClientRect().width,
    }));
    expect(size.input).toBeGreaterThan(size.parent * 0.8);
    await input.fill('Test line');
    await input.press('Enter');
    await expect(
      page.getByRole('button', { name: 'Test line', exact: true }),
    ).toBeVisible();
    await page.reload();
    await page
      .locator('.forecast-name--group')
      .getByRole('button', { name: 'Add Line · Footwear' })
      .click();
    await page.getByRole('textbox', { name: 'Line name' }).press('Escape');
    await expect(page.getByRole('textbox', { name: 'Line name' })).toHaveCount(
      0,
    );
  });
}
