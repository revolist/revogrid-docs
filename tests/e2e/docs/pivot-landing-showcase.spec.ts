import { expect, test } from '@playwright/test';

test('the landing hero links to the standalone Pivot workspace and shows the current chart preview', async ({
  page,
}) => {
  await page.goto('/pivot/', { waitUntil: 'commit' });
  const tour = page.getByRole('region', {
    name: 'Pivot, charts and AI walkthrough',
  });
  await expect(tour).toBeVisible({ timeout: 35_000 });
  await expect(page.locator('.pivot-page revo-grid')).toHaveCount(0);

  const chart = page.getByRole('img', {
    name: 'A linked donut chart showing quarterly revenue share in RevoGrid Pivot',
  });
  await chart.scrollIntoViewIfNeeded();
  await expect(chart).toHaveAttribute(
    'src',
    '/img/pivot-features/linked-chart-donut.png',
  );
  await expect
    .poll(() => chart.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);

  await page.getByRole('link', { name: 'Try the Pivot demo' }).click();
  await expect(page).toHaveURL(/\/demo\/pivot\/?$/);
  const grid = page.locator('.financial-pivot-showcase revo-grid');
  await expect(
    grid.getByRole('row', { name: /Australia/ }).first(),
  ).toBeVisible({
    timeout: 35_000,
  });
  await expect
    .poll(() =>
      grid.evaluate(
        (
          element: HTMLRevoGridElement & {
            pivot?: { values: Array<{ prop: string; aggregator: string }> };
          },
        ) => element.pivot?.values,
      ),
    )
    .toContainEqual(
      expect.objectContaining({ prop: 'Revenue', aggregator: 'sum' }),
    );
});
