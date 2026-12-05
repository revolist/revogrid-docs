import { expect, test } from '@playwright/test';

test('Patient Access toolbar aligns filters and search on desktop', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto('/demo/patient-access');
  const toolbar = page.locator(
    '.workbench--patient-cohorts .workbench-toolbar',
  );
  const search = toolbar.getByRole('searchbox', { name: 'Search signals' });
  await expect(search).toBeVisible();
  const expand = toolbar.getByRole('button', {
    name: /^(Expand|Collapse) all groups$/,
  });
  await expect(expand).toBeVisible();
  await expect(expand.locator('svg')).toBeVisible();
  expect((await expand.textContent())?.trim()).toBe('');
  const geometry = await toolbar.evaluate((element) => {
    const inputs = [
      ...element.querySelectorAll<HTMLElement>(
        '[role="combobox"], .workbench-search-tools',
      ),
    ].map((el) => el.getBoundingClientRect());
    const rect = element.getBoundingClientRect();
    return {
      topSpread:
        Math.max(...inputs.map((el) => el.top)) -
        Math.min(...inputs.map((el) => el.top)),
      rightGap: rect.right - inputs.at(-1)!.right,
    };
  });
  expect(geometry.topSpread).toBeLessThan(8);
  expect(geometry.rightGap).toBeLessThan(35);
});
