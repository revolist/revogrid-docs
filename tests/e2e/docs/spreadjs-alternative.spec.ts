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
    formula: 'MAX(0,C2-D2-RoomReserve)',
    result: 7,
  });
  expect(blocks.getCell('F2').value).toEqual({
    formula: 'IF(B2>E2,"Review","OK")',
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
