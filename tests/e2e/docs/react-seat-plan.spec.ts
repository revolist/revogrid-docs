import { readFile } from 'node:fs/promises';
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

test('editing a filtered row keeps the hidden booking in the draft and limit', async ({
  page,
}) => {
  await page.goto('/blog/best-react-spreadsheet-components');
  const demo = page.getByRole('region', { name: 'Workshop seat plan' });
  const button = (name: string) =>
    demo.getByRole('button', { name, exact: true });
  const cells = demo.locator('revo-grid .rgCell');
  const status = demo.getByRole('status');

  await button('Reverse rows').click();
  await button('Hide Ink').click();
  await expect(cells).toHaveText(['Clay', '12', 'Print', '8']);
  await expect(status).toHaveText('30 of 32 seats');
  await cells.last().dblclick();
  const editor = demo.locator('revogr-edit input');
  await editor.fill('9');
  await editor.press('Enter');
  await expect(status).toHaveText('31 of 32 seats');
  await button('Add 2 to Print').click();
  await expect(demo.getByRole('alert')).toContainText('33 seats');

  await button('Reopen grid').click();
  await expect(cells).toHaveText(['Clay', '12', 'Print', '9']);
  await button('Show Ink').click();
  await expect(cells).toHaveText(['Ink', '10', 'Clay', '12', 'Print', '9']);
  await demo.getByText('Inspect booking draft', { exact: true }).click();
  expect(JSON.parse(await demo.locator('pre').innerText())).toEqual([
    { id: 'p', seats: 9 },
    { id: 'c', seats: 12 },
    { id: 'i', seats: 10 },
  ]);
});

test('touch shortcuts preserve the booking draft after a rejected edit', async ({
  page,
}) => {
  await page.goto('/blog/best-react-spreadsheet-components');
  const demo = page.getByRole('region', { name: 'Workshop seat plan' });
  for (const name of [
    'Reverse rows',
    'Set Print to 9',
    'Show free seats',
    'Reopen grid',
    'Add 2 to Print',
    'Inspect booking draft',
  ]) {
    await demo.getByText(name, { exact: true }).click();
  }
  await expect(demo.getByRole('alert')).toContainText('33 seats');
  await expect(demo.getByRole('status')).toHaveText('1 free seat');
  expect(JSON.parse(await demo.locator('pre').innerText())).toEqual([
    { id: 'p', seats: 9 },
    { id: 'c', seats: 12 },
    { id: 'i', seats: 10 },
  ]);
  await demo.getByText('Set Print to 9').click();
  await expect(demo.getByRole('alert')).toHaveCount(0);
  expect(await demo.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
});

test('each comparison screenshot loads and example downloads match source', async ({
  page,
}) => {
  await page.goto('/blog/best-react-spreadsheet-components');
  const shots = page.locator('figure.seat-product img');
  await expect(shots).toHaveCount(5);
  for (const shot of await shots.all()) {
    await shot.scrollIntoViewIfNeeded();
    await shot.evaluate((img) => (img as HTMLImageElement).decode());
    await expect(shot).toHaveAttribute('alt', /.+/);
  }
  for (const name of ['App.tsx', 'seats.css', 'seatPlan.ts', 'main.jsx']) {
    const source = await readFile(
      new URL(
        '../../../blog/best-react-spreadsheet-components/' + name,
        import.meta.url,
      ),
      'utf8',
    );
    const pending = page.waitForEvent('download');
    await page.locator('a[download="' + name + '"]').click();
    const file = await pending;
    expect(file.suggestedFilename()).toBe(name);
    expect(await readFile(await file.path(), 'utf8')).toBe(source);
  }
});
