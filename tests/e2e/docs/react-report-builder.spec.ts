import { expect, test } from '@playwright/test';

test('a saved ticket report uses fresh rows and rejects a retired filter', async ({
  page,
}) => {
  await page.goto('/blog/react-self-service-report-builder');
  const demo = page.getByRole('region', { name: 'Self-service ticket report' });
  const grid = demo.locator('revo-grid');
  await expect(grid).toContainText('Billing');
  await demo.getByRole('button', { name: 'Save to JSON' }).click();
  await demo.getByLabel('Group by').selectOption('channel');
  await demo.getByLabel('Count').selectOption('tickets');
  await demo.getByRole('checkbox').check();
  await expect(grid).toContainText('Chat');
  await expect(demo.getByText('4 tickets', { exact: true })).toBeVisible();

  const run = demo.getByRole('button', { name: 'Run JSON' });
  await run.click();
  await expect(grid).toContainText('Returns');
  await expect(demo.getByText('3 late replies', { exact: true })).toBeVisible();
  await demo.getByRole('button', { name: 'Load old example' }).click();
  await run.click();
  await expect(demo.getByRole('alert')).toContainText('Unknown priority');
  await expect(demo.getByRole('combobox', { name: 'Priority' })).toHaveValue(
    'high',
  );
  const draft = demo.getByRole('textbox');
  await draft.fill((await draft.inputValue()).replace('"vip"', '"all"'));
  await run.click();
  await expect(demo.getByText('5 late replies', { exact: true })).toBeVisible();
  await expect(demo.getByRole('alert')).toHaveCount(0);
});
