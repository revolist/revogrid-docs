import { expect, test } from '@playwright/test';

test('reclassifying packing changes gross margin and clearing it hides every result', async ({
  page,
}) => {
  await page.goto('/blog/react-profit-and-loss-statement');
  const demo = page.getByRole('region', { name: 'April profit and loss' });
  const select = demo.getByRole('combobox');
  const grid = demo.locator('revo-grid');
  await expect(demo.getByRole('status')).toContainText('Gross margin 50%');
  await select.selectOption('direct');
  await expect(demo.getByRole('status')).toContainText('Gross margin 42%');
  await expect(grid).toContainText('$42,000.00');
  await expect(grid).toContainText('$18,000.00');

  await select.selectOption('missing');
  await expect(demo.getByRole('alert')).toContainText('Map account 5100');
  await expect(grid).toHaveCount(0);
  await expect(demo.getByRole('status')).toHaveCount(0);
  await select.selectOption('overhead');
  await expect(grid).toContainText('-$28,000.00');
  await expect(demo.getByRole('status')).toContainText('Gross margin 50%');
});
