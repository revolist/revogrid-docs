import { expect, test } from '@playwright/test';

for (const theme of ['light', 'dark'] as const) {
  test(`Pivot report dropdown switches reports in ${theme}`, async ({
    page,
  }) => {
    await page.addInitScript(
      (value) => localStorage.setItem('vitepress-theme-appearance', value),
      theme,
    );
    await page.goto('/demo/pivot');
    const selector = page.getByRole('combobox', {
      name: 'Financial report presets',
    });
    await expect(selector).toBeVisible();
    const inset = await selector.evaluate(
      (el) =>
        el.getBoundingClientRect().left -
        el.closest('.financial-pivot-header__surface')!.getBoundingClientRect()
          .left,
    );
    expect(inset).toBeGreaterThanOrEqual(12);
    await expect(selector).toContainText('Sales Overview');
    await selector.click();
    await page
      .getByRole('option', { name: 'Profitability', exact: true })
      .click();
    await expect(selector).toContainText('Profitability');
    await expect(
      page
        .getByRole('gridcell', { name: 'Gross Profit (USD)', exact: true })
        .first(),
    ).toBeVisible();
    await selector.click();
    await page
      .getByRole('option', { name: 'Sales Overview', exact: true })
      .click();
    await expect(selector).toContainText('Sales Overview');
  });

  test(`Pivot scale workload dropdown exposes opt-in in ${theme}`, async ({
    page,
  }) => {
    await page.addInitScript(
      (value) => localStorage.setItem('vitepress-theme-appearance', value),
      theme,
    );
    await page.goto('/demo/pivot-scale');
    const selector = page.getByRole('combobox', { name: 'Client workload' });
    await expect(page.locator('.scale-client-demo #status')).toHaveText(
      '10,000 rows ready',
      { timeout: 60_000 },
    );
    await expect(selector).toContainText('10K rows');
    await selector.click();
    await expect(
      page.getByRole('option', { name: '1M rows · opt in' }),
    ).toBeVisible();
    await page.getByRole('option', { name: '100K rows', exact: true }).click();
    await expect(page.locator('.scale-client-demo #status')).toHaveText(
      '100,000 rows ready',
      { timeout: 60_000 },
    );
    await expect(selector).toContainText('100K rows');
  });
}

test('Pivot report selector remains inset and usable on mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/demo/pivot');
  const selector = page.getByRole('combobox', {
    name: 'Financial report presets',
  });
  await expect(selector).toBeVisible();
  const bounds = await selector.evaluate((el) => ({
    left:
      el.getBoundingClientRect().left -
      el.closest('.financial-pivot-header__surface')!.getBoundingClientRect()
        .left,
    right: el.getBoundingClientRect().right,
  }));
  expect(bounds.left).toBeGreaterThanOrEqual(12);
  expect(bounds.right).toBeLessThanOrEqual(390);
  await selector.focus();
  await page.keyboard.press('Enter');
  await expect(
    page.getByRole('option', { name: 'Product Performance' }),
  ).toBeVisible();
  await page.getByRole('option', { name: 'Product Performance' }).click();
  await expect(selector).toContainText('Product Performance');
});
