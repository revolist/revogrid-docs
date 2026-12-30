import { expect, test, type Locator } from '@playwright/test';

function selectedRanges(grid: Locator) {
  return grid.evaluate(async (element: HTMLRevoGridElement) => {
    const plugins = await element.getPlugins();
    const selection = plugins.find(
      (plugin) => 'getSelectedRanges' in plugin,
    ) as
      { getSelectedRanges(): { range: Record<string, number> }[] } | undefined;
    return selection?.getSelectedRanges().map(({ range }) => range) ?? [];
  });
}

test('workbook headers select whole columns and rows', async ({ page }) => {
  await page.goto('/demo/excel');
  const grid = page.locator(
    '.excel-workbook-demo revo-grid[aria-label="Budget"]',
  );
  const header = (name: string) =>
    grid.getByRole('columnheader', { name, exact: true });
  const row = (index: number) =>
    grid.locator(
      `revogr-data[col-type="rowHeaders"] .rgCell[data-rgrow="${index}"]`,
    );

  await header('C').click();
  await expect
    .poll(() => selectedRanges(grid))
    .toEqual([{ x: 2, y: 0, x1: 2, y1: 31 }]);
  await header('E').click({ modifiers: ['Shift'] });
  await expect
    .poll(() => selectedRanges(grid))
    .toEqual([{ x: 2, y: 0, x1: 4, y1: 31 }]);

  await row(4).click();
  await expect
    .poll(() => selectedRanges(grid))
    .toEqual([{ x: 0, y: 4, x1: 13, y1: 4 }]);
  await row(6).click({ modifiers: ['Shift'] });
  await expect
    .poll(() => selectedRanges(grid))
    .toEqual([{ x: 0, y: 4, x1: 13, y1: 6 }]);
  await header('D').click();
  await expect
    .poll(() => selectedRanges(grid))
    .toEqual([{ x: 3, y: 0, x1: 3, y1: 31 }]);
});

test('expense selection keeps the sort control and authored row numbers', async ({
  page,
}) => {
  await page.goto('/demo/excel');
  const workbook = page.locator('.excel-workbook-demo');
  await workbook.getByRole('button', { name: 'Expenses', exact: true }).click();
  const grid = workbook.locator('revo-grid[aria-label="Expenses"]');
  const header = grid
    .locator('.rgHeaderCell')
    .filter({ hasText: /^B$/ })
    .first();
  const visibleRowIds = () =>
    grid.evaluate(async (element: HTMLRevoGridElement) =>
      (await element.getVisibleSource()).map(({ rowId }) => rowId),
    );
  const original = await visibleRowIds();
  await header.getByText('B', { exact: true }).click();
  await expect
    .poll(() => selectedRanges(grid))
    .toEqual([{ x: 1, y: 0, x1: 1, y1: original.length - 1 }]);
  expect(await visibleRowIds()).toEqual(original);

  await header.locator('.sort-indicator').click();
  await expect.poll(visibleRowIds).not.toEqual(original);
  const ordered = await visibleRowIds();
  const index = ordered.findIndex((id, index) => id !== original[index]);
  const row = grid.locator(
    `revogr-data[col-type="rowHeaders"] .rgCell[data-rgrow="${index}"]`,
  );
  const button = row.getByRole('button', {
    name: String(ordered[index] + 1),
    exact: true,
  });
  await button.press('Enter');
  await expect
    .poll(() => selectedRanges(grid))
    .toEqual([{ x: 0, y: index, x1: 7, y1: index }]);
});
