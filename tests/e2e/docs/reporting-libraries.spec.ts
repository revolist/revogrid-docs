import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('a service filter never narrows the printed statement', async ({
  page,
}) => {
  await page.goto('/blog/best-javascript-reporting-libraries');
  const lab = page.getByRole('region', { name: 'Parcel billing example' });
  await expect(lab.locator('revo-grid')).toBeVisible();
  await lab.getByRole('button', { name: /Express/ }).click();
  await expect(lab.locator('[aria-live]')).toContainText('$105.00');
  await lab.getByRole('checkbox').check();
  await expect(lab.locator('[aria-live]')).toContainText('$81.00');
  const pending = page.waitForEvent('download');
  await lab.getByRole('button', { name: 'Download printable HTML' }).click();
  const file = await pending;
  const html = await readFile(await file.path(), 'utf8');
  const statement = await page.context().newPage();
  await statement.setContent(html);
  await expect(statement.locator('section')).toHaveCount(2);
  await expect(statement.locator('tbody tr')).toHaveCount(8);
  await expect(statement.getByText('C-204', { exact: true })).toHaveCount(1);
  await expect(statement.getByText('Amount due $156.00')).toHaveCount(1);
  await expect(statement.getByText('Ground')).toHaveCount(4);
  const pages = statement.locator('section');
  await expect(pages.first()).toContainText('Page subtotal $90.50');
  await expect(pages.first()).not.toContainText('Amount due');
  await expect(pages.last()).toContainText('Page subtotal $65.50');
  await expect(pages.last()).toContainText('Amount due $156.00');
  await statement.emulateMedia({ media: 'print' });
  await expect(pages.last()).toHaveCSS('break-before', 'page');
  await statement.close();
  await lab.getByRole('combobox').selectOption('team');
  await expect(lab.locator('[aria-live]')).toContainText('8 lines');
  await lab.getByRole('button', { name: /Retail/ }).click();
  await expect(lab.locator('[aria-live]')).toContainText('$64.50');
  await lab.getByRole('checkbox').uncheck();
  await expect(lab.locator('[aria-live]')).toContainText('$88.50');
  await expect(lab.locator('footer')).toContainText('$180.00');
});
