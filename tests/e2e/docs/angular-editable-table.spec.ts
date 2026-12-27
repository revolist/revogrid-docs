import { expect, test } from '@playwright/test';

test('a buyer can raise Min first, repair Max and return to the applied range', async ({
  page,
}) => {
  await page.goto('/blog/angular-editable-table');
  const demo = page.getByRole('region', { name: 'Stock threshold editor' });
  const grid = demo.locator('revo-grid');
  const apply = demo.getByRole('button', { name: 'Apply changes' });
  await expect(grid).toContainText('12–30');
  await demo.getByRole('button', { name: 'Try invalid edit' }).click();
  await expect(demo).toContainText('Min (35) must be below Max (30)');
  await expect(apply).toBeDisabled();
  await expect(grid).toContainText('12–30');
  await grid.getByText('30', { exact: true }).dblclick();
  const editor = grid.locator('revogr-edit input');
  await editor.fill('60');
  await editor.press('Enter');
  await expect(apply).toBeEnabled();
  await apply.click();
  await expect(grid).toContainText('35–60');
  await demo.getByRole('button', { name: 'Fix minimum' }).click();
  await expect(grid.getByText('18', { exact: true })).toBeVisible();
  await demo.getByRole('button', { name: 'Discard' }).click();
  await expect(grid.getByText('60', { exact: true })).toBeVisible();
  await expect(apply).toBeDisabled();
});
