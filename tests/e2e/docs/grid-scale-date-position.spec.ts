import { expect, test } from '@playwright/test';

test('joined date editor and calendar stay anchored to the selected cell', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1500, height: 900 });
  await page.goto('/demo/grid-at-scale');
  // Reproduce the global overlay style present on the deployed docs site.
  await page.addStyleTag({
    content: '.revo-float { position: fixed; inset: 0; }',
  });
  const grid = page.locator('.hr-scale-grid');
  const cell = grid.locator('.rgCell[data-rgcol="5"][data-rgrow="2"]').first();
  await expect(cell).toHaveText('3/3/2020');
  await grid.locator('revogr-scroll-virtual.horizontal').evaluate((el) => {
    el.scrollLeft = 420;
  });
  await expect
    .poll(() =>
      grid
        .locator('revogr-scroll-virtual.horizontal')
        .evaluate((el) => el.scrollLeft),
    )
    .toBeGreaterThan(0);
  await cell.dblclick();
  const editor = grid.locator('.revo-date-editor');
  const toggle = editor.locator('.revo-date-toggle');
  await expect(toggle).toBeVisible();
  const cellBox = (await cell.boundingBox())!;
  const editorBox = (await editor.boundingBox())!;
  const toggleBox = (await toggle.boundingBox())!;
  expect(Math.abs(editorBox.x - cellBox.x)).toBeLessThan(3);
  expect(editorBox.width).toBeLessThanOrEqual(cellBox.width + 3);
  expect(toggleBox.x + toggleBox.width).toBeLessThanOrEqual(
    cellBox.x + cellBox.width + 3,
  );
  await toggle.click();
  const dialog = page.locator('.revo-date-dialog');
  await expect(dialog).toBeVisible();
  const dialogBox = (await dialog.boundingBox())!;
  expect(Math.abs(dialogBox.x - cellBox.x)).toBeLessThan(320);
  expect(Math.abs(dialogBox.y - cellBox.y)).toBeLessThan(400);
  await page.locator('[data-calendar-date="2020-03-04"]').click();
  await expect(cell).toHaveText('3/4/2020');
});
