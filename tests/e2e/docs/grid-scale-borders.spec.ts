import { expect, test } from '@playwright/test';

test('Default Grid at Scale draws one separator at each header boundary', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      'revogrid:grid-at-scale:workspace:v1',
      JSON.stringify({ theme: 'default' }),
    ),
  );
  await page.goto('/demo/grid-at-scale');
  const grid = page.locator('.hr-scale-grid');
  await expect(grid).toHaveAttribute('theme', 'default');
  await expect(grid).toHaveCSS('border-top-width', '0px');
  await expect(page.locator('.hr-grid-wrapper')).toHaveCSS(
    'border-top-left-radius',
    '0px',
  );
  const grouped = grid.locator('.group-rgRow .rgHeaderCell').first();
  const leaf = grid
    .locator('.header-rgRow:not(.group-rgRow) .rgHeaderCell')
    .first();
  await expect(grouped).toBeVisible();
  const styles = await Promise.all(
    [grouped, leaf].map((item) =>
      item.evaluate((el) => getComputedStyle(el).boxShadow),
    ),
  );
  for (const shadow of styles) {
    const outerLines = (shadow.match(/rgba?\([^)]*\)\s+[^,]+/g) ?? []).filter(
      (part) => !part.includes('inset'),
    );
    expect(outerLines).toHaveLength(0);
  }
});
