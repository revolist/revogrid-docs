import { expect, test } from '@playwright/test';

test('seat edits survive a parent render, reordered rows and a new grid', async ({
  page,
}) => {
  await page.goto('/blog/best-react-spreadsheet-components');
  const demo = page.getByRole('region', { name: 'Workshop seat plan' });
  const press = (name: string) =>
    demo.getByRole('button', { name, exact: true }).click();
  const cells = demo.locator('revo-grid .rgCell');
  const status = demo.getByRole('status');
  const edit = async (value: string) => {
    await cells.last().dblclick();
    const editor = demo.locator('revogr-edit input');
    await editor.fill(value);
    await editor.press('Enter');
  };
  await expect(status).toHaveText('30 of 32 seats');
  await press('Add 2 to Print');
  await expect(status).toHaveText('32 of 32 seats');
  await press('Show free seats');
  await expect(status).toHaveText('0 free seats');
  await press('Reverse rows');
  await expect(cells).toHaveText(['Ink', '10', 'Clay', '12', 'Print', '10']);
  await edit('9');
  await expect(status).toHaveText('1 free seat');
  await press('Reopen grid');
  await expect(demo).toContainText('Grid instance 2');
  await expect(cells).toHaveText(['Ink', '10', 'Clay', '12', 'Print', '9']);
  await edit('11');
  await expect(demo.getByRole('alert')).toContainText('33 seats');
  await expect(cells.last()).toHaveText('9');
  await press('Reset');
  await expect(status).toHaveText('30 of 32 seats');
  await expect(cells.nth(1)).toHaveText('8');
});
