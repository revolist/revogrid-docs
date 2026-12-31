import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import ExcelJS from 'exceljs';

test('room releases use the selected policy in the grid and the workbook', async ({
  page,
}) => {
  await page.goto('/compare/spreadjs-alternative');
  const lab = page.getByRole('region', { name: 'Workbook check' });
  const grid = lab.locator('revo-grid');
  await grid.getByText('4', { exact: true }).dblclick();
  const input = grid.locator('revogr-edit input');
  await input.fill('6');
  await input.press('Enter');
  const status = lab.getByRole('status');
  await expect(status).toContainText('"block":"B-14","release":6');
  const reserve = lab.getByRole('combobox');
  await reserve.selectOption('3');
  await expect(status).toContainText('0 to 5');
  const button = lab.getByRole('button', { name: 'Download XLSX' });
  await expect(button).toBeDisabled();
  await reserve.selectOption('1');
  const pending = page.waitForEvent('download');
  await button.click();
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(await (await pending).path());
  const policy = workbook.getWorksheet('Policy')!.getCell('B2');
  expect(policy.name).toBe('RoomReserve');
  expect(policy.value).toBe(1);
  const blocks = workbook.getWorksheet('Blocks')!;
  expect(blocks.getCell('B2').value).toBe(6);
  expect(blocks.getCell('E2').value).toEqual({
    formula:
      'IFERROR(IF(AND(ISNUMBER(RoomReserve),RoomReserve>=0,RoomReserve=INT(RoomReserve)),MAX(0,C2-D2-RoomReserve),""),"")',
    result: 7,
  });
  expect(blocks.getCell('F2').value).toEqual({
    formula:
      'IFERROR(IF(AND(ISNUMBER(E2),ISNUMBER(B2),B2>=0,B2=INT(B2),B2<=E2),"OK","Review"),"Review")',
    result: 'OK',
  });
});

test('a blank release blocks the download and zero is a decision', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/compare/spreadjs-alternative');
  const lab = page.getByRole('region', { name: 'Workbook check' });
  const grid = lab.locator('revo-grid');
  await grid.getByText('4', { exact: true }).dblclick();
  const input = grid.locator('revogr-edit input');
  await input.fill('');
  await input.press('Enter');
  const status = lab.getByRole('status');
  await expect(status).toContainText('B-14 needs review');
  const button = lab.getByRole('button', { name: 'Download XLSX' });
  await expect(button).toBeDisabled();
  await grid.locator('revogr-data .rgCell').nth(1).dblclick();
  await input.fill('0');
  await input.press('Enter');
  await expect(status).toContainText('"block":"B-14","release":0');
  await expect(button).toBeEnabled();
});

test('reset restores editable values and the original policy after a conflict', async ({
  page,
}) => {
  await page.goto('/compare/spreadjs-alternative');
  const lab = page.getByRole('region', { name: 'Workbook check' });
  const grid = lab.locator('revo-grid');
  await grid.getByText('4', { exact: true }).dblclick();
  const input = grid.locator('revogr-edit input');
  await input.fill('6');
  await input.press('Enter');
  const reserve = lab.getByRole('combobox');
  await reserve.selectOption('3');
  await expect(lab.getByRole('status')).toContainText('B-14 needs review');
  await expect(lab.locator('code')).toHaveCount(0);
  await expect(lab.locator('.room-limits > div').first()).toContainText(
    'Limit 5',
  );
  await lab.getByRole('button', { name: 'Reset example' }).click();
  await expect(reserve).toHaveValue('2');
  await expect(grid.getByText('4', { exact: true })).toBeVisible();
  await expect(lab.locator('code')).toContainText('"block":"B-14","release":4');
  await expect(
    lab.getByRole('button', { name: 'Download XLSX' }),
  ).toBeEnabled();
  expect(await lab.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
});

test('reset discards a pending grid edit before the next export', async ({
  page,
}) => {
  await page.goto('/compare/spreadjs-alternative');
  const lab = page.getByRole('region', { name: 'Workbook check' });
  const grid = lab.locator('revo-grid');
  const reserve = lab.getByRole('combobox');
  await reserve.selectOption('3');
  await grid.getByText('4', { exact: true }).dblclick();
  const input = grid.locator('revogr-edit input');
  await input.fill('7');
  await expect(input).toHaveValue('7');

  await lab.getByRole('button', { name: 'Reset example' }).click();
  await expect(input).toHaveCount(0);
  await expect(reserve).toHaveValue('2');
  await expect(grid.getByText('4', { exact: true })).toBeVisible();
  await expect(lab.getByRole('status')).toContainText(
    '"block":"B-14","release":4',
  );

  const pending = page.waitForEvent('download');
  await lab.getByRole('button', { name: 'Download XLSX' }).click();
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(await (await pending).path());
  expect(workbook.getWorksheet('Policy')?.getCell('B2').value).toBe(2);
  expect(workbook.getWorksheet('Blocks')?.getCell('B2').value).toBe(4);
});

test('each source tab matches its file download', async ({ page }) => {
  await page.goto('/compare/spreadjs-alternative');
  const group = page.locator('.vp-code-group');
  for (const name of ['room-release.ts', 'RoomRelease.vue']) {
    const source = await readFile(
      new URL('../../../compare/' + name, import.meta.url),
      'utf8',
    );
    await group.locator('label').filter({ hasText: name }).click();
    await expect
      .poll(async () =>
        (await group.locator('pre:visible code').textContent())?.trim(),
      )
      .toBe(source.trim());
    const pending = page.waitForEvent('download');
    await page.locator('a[download="' + name + '"]').click();
    const download = await pending;
    expect(download.suggestedFilename()).toBe(name);
    expect(await readFile(await download.path(), 'utf8')).toBe(source);
  }
});

test('download uses the quantity in the active editor and blocks a pending invalid release', async ({
  page,
}) => {
  await page.goto('/compare/spreadjs-alternative');
  const lab = page.getByRole('region', { name: 'Workbook check' });
  const grid = lab.locator('revo-grid');
  const input = grid.locator('revogr-edit input');
  const button = lab.getByRole('button', { name: 'Download XLSX' });
  await grid.getByText('4', { exact: true }).dblclick();
  await input.fill('6');
  const download = page.waitForEvent('download');
  await button.click();
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(await (await download).path());
  expect(workbook.getWorksheet('Blocks')!.getCell('B2').value).toBe(6);
  await grid.getByText('6', { exact: true }).dblclick();
  await input.fill('7');
  const unexpectedDownload = page.waitForEvent('download', { timeout: 1000 });
  const blocked = expect(unexpectedDownload).rejects.toThrow(/Timeout/);
  await button.click({ delay: 42 });
  await expect(button).toBeDisabled();
  await expect(lab.getByRole('status')).toContainText('B-14 needs review');
  await blocked;
});
