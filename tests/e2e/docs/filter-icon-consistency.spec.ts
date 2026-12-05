import { expect, test } from '@playwright/test';

test('showcase filter actions share the three-line icon', async ({ page }) => {
  await page.goto('/demo/task-board');
  const taskFilter = page.getByRole('button', { name: 'Filter', exact: true });
  await expect(taskFilter).toBeVisible();
  const path = await taskFilter.locator('svg path').getAttribute('d');
  expect(path).toBe('M2 4h12M4 8h8m-6 4h4');
  await taskFilter.click();
  await expect(
    page.locator('revogr-filter-panel .filter-panel-dialog:visible'),
  ).toBeVisible();
  await page.goto('/demo/demand-forecast');
  const forecastFilter = page.getByRole('button', {
    name: 'Filter',
    exact: true,
  });
  await expect(forecastFilter).toBeVisible();
  await expect(forecastFilter.locator('svg path')).toHaveAttribute('d', path!);
  await forecastFilter.click();
  await expect(page.locator('.forecast-filter-panel')).toBeVisible();
  await page.goto('/demo/ads-analytics');
  const campaignFilter = page
    .getByRole('button', { name: 'Filter', exact: true })
    .first();
  await expect(campaignFilter).toBeVisible();
  expect(
    await campaignFilter.evaluate((element) =>
      getComputedStyle(element).getPropertyValue('--glyph'),
    ),
  ).toContain('M2%204h12M4%208h8m-6%204h4');
});
