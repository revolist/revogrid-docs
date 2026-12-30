import { expect, test, type Locator } from '@playwright/test';

function cell(grid: Locator, row: number, column: number) {
  return grid
    .locator(
      `revogr-viewport-scroll.rgCol .rgCell[data-rgrow="${row}"][data-rgcol="${column}"]`,
    )
    .first();
}

function sourceValue(grid: Locator, rowId: number, prop: string) {
  return grid.evaluate(
    (element: HTMLRevoGridElement, address) =>
      element.source.find((row) => row.rowId === address.rowId)?.[address.prop],
    { rowId, prop },
  );
}

for (const route of ['/demo/excel', '/excel-data-grid']) {
  test(`workbook edits a currency cell in the formula bar on ${route}`, async ({
    page,
  }) => {
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    const workbook = page.locator('.excel-workbook-demo');
    const budget = workbook.locator('revo-grid[aria-label="Budget"]');
    const partnerReferrals = cell(budget, 4, 2);
    const formula = workbook.locator('.northstar-formula-host input');

    await partnerReferrals.click();
    await expect(partnerReferrals).toHaveText('€1,260');
    await expect(formula).toHaveValue('1260');
    await formula.click();
    await expect(formula).toBeFocused();
    await formula.press('End');
    await formula.press('Backspace');
    await expect(formula).toHaveValue('126');
    await formula.press('Enter');
    await expect.poll(() => sourceValue(budget, 4, 'C')).toBe(126);
    await expect(partnerReferrals).toHaveText('€126');
    await expect(cell(budget, 5, 2)).toHaveText('€89,476');

    await formula.fill('bad amount');
    await formula.press('Enter');
    await expect(formula).toHaveAttribute('aria-invalid', 'true');
    await expect.poll(() => sourceValue(budget, 4, 'C')).toBe(126);
    await formula.press('Escape');
    await expect(formula).toHaveValue('126');
    await expect(formula).not.toHaveAttribute('aria-invalid', 'true');

    await workbook.getByRole('button', { name: /^Undo/ }).click();
    await expect.poll(() => sourceValue(budget, 4, 'C')).toBe(1260);
    await partnerReferrals.click();
    await expect(formula).toHaveValue('1260');
  });
}

test('workbook percentage edits retain their fractional value', async ({
  page,
}) => {
  await page.goto('/demo/excel', { waitUntil: 'domcontentloaded' });
  const workbook = page.locator('.excel-workbook-demo');
  await workbook
    .locator('.rv-worksheet-tabs__tab')
    .filter({ hasText: 'Forecast' })
    .click();
  const forecast = workbook.locator('revo-grid[aria-label="Forecast"]');
  const revenueGrowth = cell(forecast, 2, 1);
  const formula = workbook.locator('.northstar-formula-host input');

  await revenueGrowth.click();
  await expect(formula).toHaveValue('18%');
  await formula.fill('18.755%');
  await formula.press('Enter');
  await expect.poll(() => sourceValue(forecast, 2, 'B')).toBe(0.18755);
  await expect(revenueGrowth).toHaveText('18.8%');
  await expect(formula).toHaveValue('18.755%');

  await formula.fill('1.25e-25%');
  await formula.press('Enter');
  await expect.poll(() => sourceValue(forecast, 2, 'B')).toBe(1.25e-27);
  await expect(formula).toHaveValue('1.25e-25%');
  await formula.press('Enter');
  await expect.poll(() => sourceValue(forecast, 2, 'B')).toBe(1.25e-27);
  await expect(formula).not.toHaveAttribute('aria-invalid', 'true');

  const costInflation = cell(forecast, 3, 1);
  const editor = forecast.locator('revogr-edit input');
  await costInflation.dblclick();
  await editor.press('Enter');
  await expect.poll(() => sourceValue(forecast, 3, 'B')).toBe(0.04);
  await costInflation.dblclick();
  await editor.fill('18');
  await editor.press('Enter');
  await expect.poll(() => sourceValue(forecast, 3, 'B')).toBe(0.18);
  await expect(costInflation).toHaveText('18.0%');

  await workbook
    .locator('.rv-worksheet-tabs__tab')
    .filter({ hasText: 'Budget' })
    .click();
  const budget = workbook.locator('revo-grid[aria-label="Budget"]');
  const partnerReferrals = cell(budget, 4, 2);
  await partnerReferrals.click();
  await workbook.getByRole('button', { name: 'Percent format' }).click();
  await expect(formula).toHaveValue('126000%');
  await partnerReferrals.dblclick();
  const budgetEditor = budget.locator('revogr-edit input');
  await expect(budgetEditor).toHaveValue('126000%');
  await budgetEditor.fill('18');
  await budgetEditor.press('Enter');
  await expect.poll(() => sourceValue(budget, 4, 'C')).toBe(0.18);
  await partnerReferrals.click();
  await expect(formula).toHaveValue('18%');
  await formula.fill('19');
  await formula.press('Enter');
  await expect.poll(() => sourceValue(budget, 4, 'C')).toBe(0.19);
});

test('sorting during a formula-bar edit does not write into a different expense row', async ({
  page,
}) => {
  await page.goto('/demo/excel', { waitUntil: 'domcontentloaded' });
  const workbook = page.locator('.excel-workbook-demo');
  await workbook
    .locator('.rv-worksheet-tabs__tab')
    .filter({ hasText: 'Expenses' })
    .click();
  const expenses = workbook.locator('revo-grid[aria-label="Expenses"]');
  const formula = workbook.locator('.northstar-formula-host input');

  await cell(expenses, 1, 3).click();
  await expect(formula).toHaveValue('4200');
  await formula.fill('-1');
  await formula.press('Enter');
  await expect(formula).toHaveAttribute('aria-invalid', 'true');
  await formula.press('Escape');
  await cell(expenses, 2, 3).click();
  await cell(expenses, 1, 3).click();
  await expect(formula).toHaveValue('4200');

  // Give the expense that will occupy D3 after sorting the same stored amount.
  await expenses.evaluate((element: HTMLRevoGridElement) =>
    element.setDataAt({ row: 10, col: 3, val: 1260 }),
  );
  await cell(expenses, 2, 3).click();
  await expect(formula).toHaveValue('1260');
  await formula.fill('17');
  await expenses.evaluate((element: HTMLRevoGridElement) => {
    element.sorting = { columns: [{ prop: 'A', order: 'desc' }] };
  });
  await expect(cell(expenses, 2, 0)).toContainText('Slack Business+');
  await formula.press('Enter');
  await expect(formula).toHaveValue('1260');
  expect(await sourceValue(expenses, 10, 'D')).toBe(1260);
  expect(await sourceValue(expenses, 2, 'D')).toBe(1260);

  await formula.fill('23');
  await formula.press('Enter');
  await expect.poll(() => sourceValue(expenses, 10, 'D')).toBe(23);
  expect(await sourceValue(expenses, 2, 'D')).toBe(1260);
});
