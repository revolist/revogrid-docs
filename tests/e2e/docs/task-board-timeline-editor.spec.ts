import { expect, test } from '@playwright/test';

test('task board timeline opens and saves a date range', async ({ page }) => {
  await page.goto('/demo/task-board');
  const grid = page.locator('revo-grid.project-tracker-grid');
  await expect(grid.locator('.rgCell').first()).toBeVisible();
  await grid.evaluate((element: any) => element.scrollToColumnProp('timeline'));
  const cell = grid.locator('.project-timeline-cell').first();
  const start = cell.getByRole('button', { name: 'Edit start date' });
  await expect(start).toBeEnabled();
  await start.click();
  const picker = page.locator('.timeline-editor__picker');
  await expect(picker).toBeVisible();
  await picker.getByRole('textbox', { name: 'Start date' }).fill('2026-05-22');
  await picker.getByRole('textbox', { name: 'End date' }).fill('2026-06-12');
  await picker.getByRole('textbox', { name: 'End date' }).press('Enter');
  await expect(picker).toBeHidden();
  await expect
    .poll(() =>
      grid.evaluate((element: any) => {
        const row = element.source.find(
          (item: any) => item.task === 'Mobile checkout launch',
        );
        return [
          row.timeline.from,
          row.timeline.to,
          row.timelineStart,
          row.timelineEnd,
        ];
      }),
    )
    .toEqual(['2026-05-22', '2026-06-12', '2026-05-22', '2026-06-12']);
  await cell.locator('.timeline-editor__range').click();
  await expect(picker).toBeVisible();
  await picker.getByRole('textbox', { name: 'End date' }).fill('2026-07-01');
  await page.keyboard.press('Escape');
  await expect(picker).toBeHidden();
  await expect
    .poll(() =>
      grid.evaluate(
        (element: any) =>
          element.source.find(
            (item: any) => item.task === 'Mobile checkout launch',
          ).timeline.to,
      ),
    )
    .toBe('2026-06-12');
});

test('added timeline column remains editable', async ({ page }) => {
  await page.goto('/demo/task-board');
  const grid = page.locator('revo-grid.project-tracker-grid');
  await expect(grid.locator('.rgCell').first()).toBeVisible();
  await page
    .getByRole('button', { name: 'Add project column', exact: true })
    .click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /^Timeline/ })
    .click();
  await expect
    .poll(() =>
      grid.evaluate((element: any) =>
        element.columns.some(
          (column: any) => column.prop === 'custom_timeline',
        ),
      ),
    )
    .toBe(true);
  await grid.evaluate((element: any) =>
    element.scrollToColumnProp('custom_timeline'),
  );
  await grid
    .locator('.project-timeline-cell.project-cell-left')
    .first()
    .getByRole('button', { name: 'Edit end date' })
    .click();
  const picker = page.locator('.timeline-editor__picker');
  await expect(picker).toBeVisible();
  await picker.getByRole('textbox', { name: 'End date' }).fill('2026-06-25');
  await picker.getByRole('textbox', { name: 'End date' }).press('Enter');
  await expect
    .poll(() =>
      grid.evaluate(
        (element: any) =>
          element.source.find(
            (item: any) => item.task === 'Mobile checkout launch',
          ).custom_timeline.to,
      ),
    )
    .toBe('2026-06-25');
});
