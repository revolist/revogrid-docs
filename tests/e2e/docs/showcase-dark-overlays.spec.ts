import { expect, test } from '@playwright/test';

test('visit booking calendar follows dark appearance and selects a date', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem('vitepress-theme-appearance', 'dark'),
  );
  await page.goto('/demo/visit-planner');
  await page
    .getByRole('button', { name: 'Book Visit', exact: true })
    .first()
    .click();
  const dialog = page.locator('.workbench-dialog:visible');
  await dialog.getByRole('button', { name: 'Visit date' }).click();
  const popup = page.getByRole('dialog', { name: 'Choose visit date' });
  await expect(popup).toBeVisible();
  const colors = await popup.evaluate((element) => ({
    background: getComputedStyle(element).backgroundColor,
    color: getComputedStyle(element).color,
  }));
  const brightness = (value: string) =>
    value
      .match(/\d+/g)!
      .slice(0, 3)
      .map(Number)
      .reduce((a, b) => a + b, 0) / 3;
  expect(brightness(colors.background)).toBeLessThan(100);
  expect(brightness(colors.color)).toBeGreaterThan(160);
  const day = popup.locator('.revo-calendar__day:not([disabled])').first();
  await expect(day).toBeVisible();
  expect(
    await day.evaluate((element) => getComputedStyle(element).borderRadius),
  ).not.toBe('8px');
  await day.click();
  await expect(popup).toBeHidden();
  await expect(
    dialog.getByRole('button', { name: 'Visit date' }),
  ).not.toHaveText('');
});

test('crew column chooser follows dark appearance', async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem('vitepress-theme-appearance', 'dark'),
  );
  await page.goto('/demo/crew-timesheets');
  await page.getByRole('button', { name: 'Columns', exact: true }).click();
  const chooser = page.locator('.rv-column-dialog:visible');
  await expect(chooser).toBeVisible();
  await expect(chooser.locator('.rv-column-dialog__grid')).toHaveCSS(
    'color-scheme',
    'dark',
  );
  await page.keyboard.press('Escape');
  await page.getByRole('switch', { name: 'Appearance' }).click();
  await page.getByRole('button', { name: 'Columns', exact: true }).click();
  await expect(chooser.locator('.rv-column-dialog__grid')).toHaveCSS(
    'color-scheme',
    'light',
  );
});
