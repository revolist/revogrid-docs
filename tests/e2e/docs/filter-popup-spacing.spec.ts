import { expect, test } from '@playwright/test';

test('Task Board filter condition controls have compact spacing', async ({
  page,
}) => {
  await page.goto('/demo/task-board');
  const grid = page.locator('revo-grid.project-tracker-grid');
  await expect(grid.locator('.rgCell').first()).toBeVisible();
  await grid.getByRole('button', { name: /Filter Project name/ }).click();
  const popup = page.locator('.filter-panel-dialog:visible');
  const label = popup.getByText('Filter by', { exact: true });
  await expect(label).toBeVisible();
  const select = popup.locator('select').first();
  await expect(select).toBeVisible();
  const metrics = await select.evaluate((el) => {
    const popup = el.closest('.filter-panel-dialog')!;
    const label = [...popup.querySelectorAll('*')].find(
      (item) => item.textContent?.trim() === 'Filter by',
    )!;
    return {
      gap:
        el.getBoundingClientRect().top - label.getBoundingClientRect().bottom,
    };
  });
  expect(metrics.gap).toBeLessThanOrEqual(16);
});
