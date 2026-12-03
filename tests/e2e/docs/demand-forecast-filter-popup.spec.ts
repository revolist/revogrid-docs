import { expect, test } from '@playwright/test';

test('forecast filter closes when another toolbar popup opens', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem('vitepress-theme-appearance', 'dark'),
  );
  await page.goto('/demo/demand-forecast');
  const filter = page.getByRole('button', { name: 'Filter', exact: true });
  await expect(filter).toHaveCSS('border-left-width', '0px');
  await expect(filter).toHaveCSS('border-right-width', '0px');
  const panel = page.locator('.forecast-filter-panel');
  const period = page.getByRole('combobox', { name: 'Actuals through' });
  await filter.click();
  await expect(panel).toBeVisible();
  const fold = panel.getByRole('button', { name: /^(Expand|Collapse) all$/ });
  await expect(fold).toBeVisible();
  expect(
    parseFloat(await fold.evaluate((el) => getComputedStyle(el).fontSize)),
  ).toBeLessThanOrEqual(14);
  await fold.click();
  await expect(fold).toHaveText(/Expand all/);
  await period.click();
  await expect(page.getByRole('option', { name: 'Nov 2025' })).toBeVisible();
  await expect(panel).toBeHidden();
  await page.keyboard.press('Escape');
  await filter.click();
  await expect(panel).toBeVisible();
  await page.getByRole('button', { name: 'Columns', exact: true }).click();
  await expect(
    page.locator('.rv-column-dialog--popover:visible'),
  ).toBeVisible();
  await expect(panel).toBeHidden();
  await filter.click();
  await expect(page.locator('.rv-column-dialog--popover:visible')).toHaveCount(
    0,
  );
  await expect(panel).toBeVisible();
  await filter.click();
  await expect(panel).toBeHidden();
});

test('forecast filter keeps nested choices usable and dismisses accessibly', async ({
  page,
}) => {
  await page.goto('/demo/demand-forecast');
  const filter = page.getByRole('button', { name: 'Filter', exact: true });
  const panel = page.locator('.forecast-filter-panel');
  await filter.click();
  await expect(filter).toHaveAttribute('aria-expanded', 'true');
  await page.getByRole('combobox', { name: 'Department', exact: true }).click();
  await expect(panel).toBeVisible();
  await page.getByRole('option', { name: 'Footwear', exact: true }).click();
  await expect(panel).toBeVisible();
  await expect(filter).toHaveAttribute('data-filter-active', 'true');
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(filter).toHaveAttribute('aria-expanded', 'false');
  await expect(filter).toBeFocused();
  await filter.click();
  await expect(
    page.getByRole('combobox', { name: 'Department', exact: true }),
  ).toContainText('Footwear');
  await page.locator('.forecast-heading').click({ position: { x: 5, y: 5 } });
  await expect(panel).toBeHidden();
});
