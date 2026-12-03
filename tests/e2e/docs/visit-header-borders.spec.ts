import { expect, test } from '@playwright/test';

test('Visit Planner grouped headers have a single row separator', async ({
  page,
}) => {
  await page.goto('/demo/visit-planner');
  const grid = page.locator(
    '.workbench--service-visits revo-grid.workbench-grid',
  );
  await expect(grid).toHaveAttribute('theme', 'compact');
  const group = grid.locator('revogr-header .header-rgRow.group').first();
  const leaf = grid.locator('revogr-header .header-rgRow:not(.group)').first();
  await expect(group).toBeVisible();
  await expect(leaf).toBeVisible();
  const shadows = await Promise.all(
    [group, leaf].map((row) =>
      row.evaluate((el) => getComputedStyle(el).boxShadow),
    ),
  );
  const outerLines = (shadows[1].match(/rgba?\([^)]*\)\s+[^,]+/g) ?? []).filter(
    (part) => !part.includes('inset'),
  );
  expect(outerLines).toHaveLength(0);
});
