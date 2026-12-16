import { expect, test } from '@playwright/test';

test('picks a cell reference and recalculates the edited formula', async ({
  page,
}) => {
  await page.goto('/');
  await page.locator('#rg-showcase-tab-editing').click();

  const showcase = page.locator('#rg-showcase-panel-editing');
  const grid = showcase.locator('revo-grid');
  const result = grid.locator('[data-rgrow="0"][data-rgcol="3"]');
  await expect(result).toHaveText('2232');
  await result.dblclick();

  const editor = grid.locator('revogr-edit input');
  await expect(editor).toHaveValue('=C1*124');
  await editor.fill('=');
  await grid.getByText('24.00', { exact: true }).click();
  await expect(editor).toHaveValue('=C2');
  await expect(editor).toBeFocused();

  await editor.press('Enter');
  await expect(result).toHaveText('24');
  await expect(showcase.locator('.rg-showcase-code')).toContainText(
    'CellReferencePlugin',
  );
});
