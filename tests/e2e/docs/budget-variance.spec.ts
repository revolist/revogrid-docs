import { expect, test } from '@playwright/test';

test('changing periods updates the budget summary and account grid together', async ({
  page,
}) => {
  await page.goto('/blog/budget-vs-actual-javascript');
  const demo = page.getByRole('region', { name: 'Budget variance' });
  const period = demo.getByRole('combobox');
  const grid = demo.locator('revo-grid');
  const summary = demo.getByRole('status');
  await expect(summary).toHaveText('Profit $600 below budget');
  await expect(grid).toContainText('-$1,600');
  await expect(grid).toContainText('—');
  await period.selectOption('ytd');
  await expect(summary).toHaveText('Profit $2,200 above budget');
  await expect(grid).toContainText('$60,200');
  await expect(grid).toContainText('+3.8%');
  await period.selectOption('jan');
  await expect(summary).toHaveText('Profit $2,800 above budget');
  await expect(grid).not.toContainText('-$1,600');
  await period.selectOption('feb');
  await expect(grid).toContainText('-2.4%');
});
