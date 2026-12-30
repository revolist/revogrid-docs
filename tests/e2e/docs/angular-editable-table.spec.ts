import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('a buyer can raise Min first, repair Max and return to the applied range', async ({
  page,
}) => {
  await page.goto('/blog/angular-editable-table');
  const demo = page.getByRole('region', { name: 'Stock threshold editor' });
  const grid = demo.locator('revo-grid');
  const apply = demo.getByRole('button', { name: 'Apply changes' });
  await expect(grid).toContainText('12–30');
  await demo.getByRole('button', { name: 'Try invalid edit' }).click();
  await expect(demo).toContainText('Min (35) must be below Max (30)');
  await expect(apply).toBeDisabled();
  await expect(grid).toContainText('12–30');
  await grid.getByText('30', { exact: true }).dblclick();
  const editor = grid.locator('revogr-edit input');
  await editor.fill('60');
  await editor.press('Enter');
  await expect(apply).toBeEnabled();
  await apply.click();
  await expect(grid).toContainText('35–60');
  await demo.getByRole('button', { name: 'Fix minimum' }).click();
  await expect(grid.getByText('18', { exact: true })).toBeVisible();
  await expect(grid.getByText('60', { exact: true })).toBeVisible();
  await demo.getByRole('button', { name: 'Discard' }).click();
  await expect(grid.getByText('60', { exact: true })).toBeVisible();
  await expect(apply).toBeDisabled();
});

test('changing one part never clears a second part’s error', async ({
  page,
}) => {
  await page.goto('/blog/angular-editable-table');
  const demo = page.getByRole('region', { name: 'Stock threshold editor' });
  const grid = demo.locator('revo-grid');
  const apply = demo.getByRole('button', { name: 'Apply changes' });
  const edit = async (
    before: string,
    after: string,
    key: string | null = 'Enter',
  ) => {
    await grid.getByText(before, { exact: true }).dblclick();
    const editor = grid.locator('revogr-edit input');
    await editor.fill(after);
    if (key) await editor.press(key);
    else await demo.getByText('Restock levels').click();
    await expect(editor).toHaveCount(0);
    const committed = key === 'Enter' ? after : before;
    await expect(grid.getByText(committed, { exact: true })).toBeVisible();
  };
  await edit('12', '35');
  await expect(demo).toContainText('Bolts · Min (35)');
  await edit('20', '55');
  await expect(demo.getByText('2 of 3 parts edited')).toBeVisible();
  await expect(demo).toContainText('Nuts · Min (55)');
  await expect(demo).toContainText('Bolts · Min (35)');
  await demo.getByRole('button', { name: 'Set Max to 60' }).click();
  await expect(demo).not.toContainText('Bolts · Min (35)');
  await expect(demo).toContainText('Nuts · Min (55)');
  await expect(apply).toBeDisabled();
  await edit('55', '20', null);
  await expect(apply).toBeDisabled();
  await edit('55', '20');
  await expect(demo.getByText('1 of 3 parts edited')).toBeVisible();
  await expect(apply).toBeEnabled();
  await apply.click();
  await expect(grid).toContainText('35–60');
  await edit('35', '0', 'Escape');
  await expect(grid.getByText('35', { exact: true })).toBeVisible();
  await expect(apply).toBeDisabled();
  await edit('35', '0');
  await expect(apply).toBeEnabled();
  await edit('0', '35');
  await expect(demo.getByText('0 of 3 parts edited')).toBeVisible();
  await expect(apply).toBeDisabled();
  await expect(demo.getByRole('button', { name: 'Discard' })).toBeDisabled();
});

test('batch buttons operate on committed drafts even with a cell editor open', async ({
  page,
}) => {
  await page.goto('/blog/angular-editable-table');
  const demo = page.getByRole('region', { name: 'Stock threshold editor' });
  const grid = demo.locator('revo-grid');
  const editor = grid.locator('revogr-edit input');
  const editMaximum = async () => {
    await grid.getByText('30', { exact: true }).dblclick();
    await editor.fill('60');
  };

  await demo.getByRole('button', { name: 'Fix minimum' }).click();
  await editMaximum();
  await demo.getByRole('button', { name: 'Apply changes' }).click();
  await expect(editor).toHaveCount(0);
  await expect(
    grid.getByRole('row', { name: 'Bolts 18 30 18–30' }),
  ).toBeVisible();
  await expect(demo.getByText('0 of 3 parts edited')).toBeVisible();

  await demo.getByRole('button', { name: 'Try invalid edit' }).click();
  await editMaximum();
  await demo.getByRole('button', { name: 'Discard' }).click();
  await expect(editor).toHaveCount(0);
  await expect(
    grid.getByRole('row', { name: 'Bolts 18 30 18–30' }),
  ).toBeVisible();
  await expect(demo.getByText('0 of 3 parts edited')).toBeVisible();
});

test('the downloads and code blocks match the live component and validation module', async ({
  page,
}) => {
  await page.goto('/blog/angular-editable-table');
  for (const name of ['stock.ts', 'stock-editor.ts']) {
    const source = await readFile(
      new URL('../../../blog/angular-editable-table/' + name, import.meta.url),
      'utf8',
    );
    const listing = page.locator('pre code').filter({
      hasText:
        name === 'stock.ts' ? 'export type Stock' : 'export class StockEditor',
    });
    expect((await listing.textContent())?.trim()).toBe(source.trim());
    const pending = page.waitForEvent('download');
    await page.locator('a[download="' + name + '"]').click();
    const download = await pending;
    expect(download.suggestedFilename()).toBe(name);
    expect(await readFile(await download.path(), 'utf8')).toBe(source);
  }
});

test('article shortcuts point to the editor, setup, entry point and checks', async ({
  page,
}) => {
  await page.goto('/blog/angular-editable-table');
  for (const id of [
    'stock-editor',
    'install-the-angular-grid',
    'run-the-table',
    'test-the-validator',
  ]) {
    await expect(
      page.locator('a[href="#' + id + '"]:not(.header-anchor)').first(),
    ).toBeAttached();
    await expect(page.locator('h2#' + id)).toHaveCount(1);
  }
});
