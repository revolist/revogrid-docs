import { expect, test } from '@playwright/test';

test('Project workspace switches views without a fullscreen control', async ({
  page,
}) => {
  await page.goto('/demo/');
  const workspace = page.locator('.planning-demo');
  await expect(workspace.locator('revo-grid .rgCell').first()).toBeVisible();
  await expect(
    workspace.getByRole('button', { name: 'Full screen' }),
  ).toHaveCount(0);
  const views = workspace.getByRole('tablist');
  await views.getByRole('tab', { name: 'kanban' }).click();
  await expect(views.getByRole('tab', { name: 'kanban' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await views.getByRole('tab', { name: 'grid' }).click();
  await expect(workspace.locator('revo-grid .rgCell').first()).toBeVisible();
});
