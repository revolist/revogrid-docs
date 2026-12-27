import { expect, test } from '@playwright/test';

test('invoice mapping catches errors that cancel out in the total', async ({
  page,
}) => {
  await page.goto('/compare/flexmonster-alternative');
  const lab = page.getByRole('region', { name: 'Invoice report migration' });
  await lab.getByRole('button', { name: 'Run comparison' }).click();
  const status = lab.getByRole('status');
  await expect(status).toContainText('2 differences');
  const row = (name: string) => lab.getByRole('row').filter({ hasText: name });
  await expect(row('North').getByRole('cell').nth(1)).toHaveText('$120');
  await expect(row('Total').getByRole('cell').last()).toHaveText('$0');
  await lab.getByRole('combobox').first().selectOption('billing');
  await expect(status).toContainText('All three amounts match');
  await lab.getByRole('combobox').last().selectOption('average');
  await expect(row('North').getByRole('cell').nth(1)).toHaveText('$95');
  await expect(row('Overall').getByRole('cell').nth(1)).toHaveText('$80');
  await lab.getByRole('combobox').first().selectOption('delivery');
  await expect(status).toContainText('2 differences');
  await expect(row('Overall').getByRole('cell').last()).toHaveText('$0');
});
