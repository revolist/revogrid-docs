import { expect, test } from '@playwright/test';

test('React getting started renders both examples directly in the guide', async ({
  page,
}) => {
  await page.goto('/guide/react/');
  for (const name of ['React HR grid demo', 'React getting started demo']) {
    const demo = page.getByRole('region', { name });
    await expect(demo.locator('revo-grid .rgCell').first()).toBeVisible();
  }
  await expect(page.locator('.demo-widget-frame')).toHaveCount(0);
});

test('the standalone React getting-started grid accepts an edit', async ({
  page,
}) => {
  await page.goto('/guide/demos/react/react-datagrid');
  const grid = page
    .getByRole('region', { name: 'React data grid demo' })
    .locator('revo-grid');
  await grid.locator('.rgCell').first().dblclick();
  const editor = grid.locator('revogr-edit input');
  await editor.fill('Edited example');
  await editor.press('Enter');
  await expect(grid.getByText('Edited example', { exact: true })).toBeVisible();
  await expect(page.locator('.demo-widget-frame')).toHaveCount(0);
});
