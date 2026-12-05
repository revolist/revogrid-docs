import { expect, test } from '@playwright/test';

for (const theme of ['light', 'dark'] as const) {
  test(`Ads Analytics shows applied filter state in ${theme} mode`, async ({
    page,
  }) => {
    await page.addInitScript(
      (value) => localStorage.setItem('vitepress-theme-appearance', value),
      theme,
    );
    await page.goto('/demo/ads-analytics');
    const filter = page.getByRole('button', { name: 'Filter', exact: true });
    await expect(filter).toHaveAttribute('data-filter-active', 'false');
    const initialBackground = await filter.evaluate(
      (node) => getComputedStyle(node).backgroundColor,
    );
    await filter.click();
    const dialog = page.getByRole('dialog', { name: 'Campaign filters' });
    await dialog.getByRole('button', { name: 'Add condition' }).click();
    await dialog
      .getByRole('combobox', { name: 'Add Status filter value' })
      .fill('Limited');
    await page.getByRole('option', { name: 'Limited', exact: true }).click();
    await dialog.getByRole('button', { name: 'Apply', exact: true }).click();
    const active = page.getByRole('button', { name: 'Filter (active)' });
    await expect(active).toHaveAttribute('data-filter-active', 'true');
    expect(
      await active.evaluate((node) => getComputedStyle(node).backgroundColor),
    ).not.toBe(initialBackground);
    await active.click();
    await dialog.getByRole('button', { name: 'Reset', exact: true }).click();
    await dialog.getByRole('button', { name: 'Apply', exact: true }).click();
    await expect(filter).toHaveAttribute('data-filter-active', 'false');
  });
}

test('Demand Forecast marks its filter when a department is selected and clears it', async ({
  page,
}) => {
  await page.goto('/demo/demand-forecast');
  const filter = page.getByRole('button', { name: 'Filter', exact: true });
  await expect(filter).toHaveAttribute('data-filter-active', 'false');
  await filter.click();
  await page.getByRole('combobox', { name: 'Department', exact: true }).click();
  await page.getByRole('option', { name: 'Footwear', exact: true }).click();
  await expect(filter).toHaveAttribute('data-filter-active', 'true');
  await page.getByRole('combobox', { name: 'Department', exact: true }).click();
  await page
    .getByRole('option', { name: 'All departments', exact: true })
    .click();
  await expect(filter).toHaveAttribute('data-filter-active', 'false');
});

test('Growth Explorer marks its filter while a province is selected', async ({
  page,
}) => {
  await page.goto('/demo/growth-explorer');
  const filter = page.getByRole('button', { name: 'Filter', exact: true });
  await expect(filter).toHaveAttribute('data-filter-active', 'false');
  await filter.click();
  await page.getByRole('combobox', { name: 'Province', exact: true }).click();
  await page.getByRole('option', { name: 'Utrecht', exact: true }).click();
  await expect(filter).toHaveAttribute('data-filter-active', 'true');
  await page.getByRole('combobox', { name: 'Province', exact: true }).click();
  await page
    .getByRole('option', { name: 'All provinces', exact: true })
    .click();
  await expect(filter).toHaveAttribute('data-filter-active', 'false');
});

test('Task Board marks the filter toolbar action when a grid filter is applied', async ({
  page,
}) => {
  await page.goto('/demo/task-board');
  const filter = page.locator('[data-toolbar-action="filter"]');
  await expect(filter).toHaveAttribute('data-filter-active', 'false');
  const search = page.getByRole('textbox', { name: 'Filter Project name' });
  await search.fill('Mobile');
  await expect(filter).toHaveAttribute('data-filter-active', 'true');
  await search.clear();
  await expect(filter).toHaveAttribute('data-filter-active', 'false');
});
