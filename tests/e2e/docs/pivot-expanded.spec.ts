import { expect, test } from '@playwright/test';

test('expanded Pivot workspace is above the site navigation', async ({
  page,
}) => {
  await page.goto('/demo/pivot');
  await page.getByRole('button', { name: 'Expand workspace' }).click();
  const workspace = page.locator('.financial-pivot-showcase');
  await expect(workspace).toHaveAttribute('data-expanded', 'true');
  expect(
    await workspace.evaluate((element) => {
      const bounds = element.getBoundingClientRect();
      const target = document.elementFromPoint(
        bounds.left + 24,
        bounds.top + 180,
      );
      return !!target && element.contains(target);
    }),
  ).toBe(true);
  const exit = page.getByRole('button', { name: 'Exit expanded workspace' });
  await expect(exit).toBeVisible();
  await exit.click();
  await expect(workspace).toHaveAttribute('data-expanded', 'false');
});
