import { expect, test } from '@playwright/test';

test('department rollup fills the Line cell up to the month cells', async ({
  page,
}) => {
  await page.goto('/demo/demand-forecast');
  const group = page.locator('.forecast-grid .forecast-name--group').first();
  await expect(group).toBeVisible();
  const gap = await group.evaluate((label) => {
    const cell = label.closest('.rgCell')!;
    return (
      cell.getBoundingClientRect().right - label.getBoundingClientRect().right
    );
  });
  expect(Math.abs(gap)).toBeLessThanOrEqual(1);
});

test('hiding Department preserves the pinned Line column and summary alignment', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.addInitScript(() =>
    localStorage.setItem('vitepress-theme-appearance', 'dark'),
  );
  await page.goto('/demo/demand-forecast');
  const grid = page.locator('revo-grid.forecast-grid');
  await expect(
    grid.getByText('Coastal Walking Shoe', { exact: false }).first(),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Columns', exact: true }).click();
  const popup = page.locator('.rv-column-dialog--popover:visible');
  await popup
    .locator('.rgRow')
    .filter({ hasText: /^Nov$/ })
    .locator('input[type=checkbox]')
    .uncheck();
  await popup
    .locator('.rgRow')
    .filter({ hasText: /^Department$/ })
    .locator('input[type=checkbox]')
    .uncheck();
  await page.keyboard.press('Escape');
  await expect(grid.locator('.forecast-department-header')).toHaveCount(0);
  await expect(
    grid.locator('.rgHeaderCell').filter({ hasText: 'Line' }).first(),
  ).toBeVisible();
  await expect(
    grid.getByText('Coastal Walking Shoe', { exact: false }).first(),
  ).toBeVisible();
  const widths = await page.evaluate(() => {
    const legend = document
      .querySelector('.forecast-legend')!
      .getBoundingClientRect();
    const month = document
      .querySelector('.forecast-month-header')!
      .closest('.rgHeaderCell')!
      .getBoundingClientRect();
    return {
      gap: Math.abs(legend.right - month.left),
      legend: legend.width,
      viewport: window.innerWidth,
    };
  });
  expect(widths.gap).toBeLessThan(3);
  expect(widths.legend).toBeLessThan(widths.viewport / 2);
  await page.getByRole('button', { name: 'Columns', exact: true }).click();
  await page
    .locator('.rv-column-dialog--popover:visible .rgRow')
    .filter({ hasText: /^Department$/ })
    .locator('input[type=checkbox]')
    .check();
  await page.keyboard.press('Escape');
  await expect(grid.locator('.forecast-department-header')).toBeVisible();
});

test('edit line uses a horizontally centered shared dialog', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto('/demo/demand-forecast');
  await page.getByRole('searchbox', { name: /search/i }).fill('Folding Stools');
  await page
    .getByRole('button', { name: 'Edit line · Folding Stools' })
    .click();
  const dialog = page.getByRole('dialog', { name: 'Edit line' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveClass(/rv-dialog/);
  const box = (await dialog.boundingBox())!;
  expect(Math.abs(box.x + box.width / 2 - 800)).toBeLessThan(3);
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(dialog).toBeHidden();
});

test('profile, profile editor, and delete confirmation share dialog styling', async ({
  page,
}) => {
  await page.goto('/demo/demand-forecast');
  await page
    .getByRole('button', { name: 'Coastal Walking Shoes', exact: true })
    .click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toHaveClass(/rv-dialog/);
  await expect(dialog.locator('.rv-dialog__surface')).toBeVisible();
  await dialog.getByRole('button', { name: 'Edit', exact: true }).click();
  await expect(dialog.locator('form.rv-dialog__surface')).toBeVisible();
  await dialog.getByRole('button', { name: 'Back', exact: true }).click();
  await dialog.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(dialog.locator('form.rv-dialog__surface')).toBeVisible();
  await expect(dialog).not.toHaveClass(/is-profile/);
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(dialog).toBeHidden();
});

test('summary stays aligned and Heat by remains available when both pinned columns are hidden', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto('/demo/demand-forecast');
  const grid = page.locator('revo-grid.forecast-grid');
  await expect(
    grid.getByText('Coastal Walking Shoe', { exact: false }).first(),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Columns', exact: true }).click();
  const popup = page.locator('.rv-column-dialog--popover:visible');
  const department = popup
    .locator('.rgRow')
    .filter({ hasText: /^Department$/ })
    .locator('input[type=checkbox]');
  const line = popup
    .locator('.rgRow')
    .filter({ hasText: /^Line$/ })
    .locator('input[type=checkbox]');
  await department.uncheck();
  await line.uncheck();
  await page.keyboard.press('Escape');
  const month = grid.locator('.forecast-month-header').first().locator('..');
  const chart = page.locator('.forecast-summary-scroll');
  const alignment = async () =>
    Math.abs((await chart.boundingBox())!.x - (await month.boundingBox())!.x);
  await expect.poll(alignment).toBeLessThan(3);
  expect((await chart.boundingBox())!.width).toBeGreaterThan(200);
  await expect(
    page.getByRole('combobox', { name: 'Heat scale' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Columns', exact: true }).click();
  await line.check();
  await page.keyboard.press('Escape');
  await expect.poll(alignment).toBeLessThan(3);
  await page.getByRole('button', { name: 'Columns', exact: true }).click();
  await department.check();
  await page.keyboard.press('Escape');
  await expect.poll(alignment).toBeLessThan(3);
});
