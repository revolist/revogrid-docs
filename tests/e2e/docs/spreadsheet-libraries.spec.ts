import { expect, test } from '@playwright/test';
import ExcelJS from 'exceljs';

test('spreadsheet comparison exports the recalculated quote', async ({
  page,
}) => {
  await page.goto('/blog/best-javascript-spreadsheet-libraries');
  const lab = page.getByRole('region', { name: 'Workbook cache experiment' });
  const hours = lab.getByRole('spinbutton');
  const run = lab.getByRole('button', { name: 'Run XLSX check' });
  await hours.fill('2.5');
  await expect(run).toBeDisabled();
  await hours.fill('15');
  await hours.press('Enter');
  await expect(lab.getByRole('status')).toContainText('$720');
  await expect(lab.getByRole('status')).toContainText('$1,350');
  const pending = page.waitForEvent('download');
  const download = lab.getByRole('button', { name: 'Download updated XLSX' });
  await download.click();
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(await (await pending).path());
  expect(workbook.getWorksheet('Inputs')?.getCell('B2').value).toBe(15);
  expect(workbook.getWorksheet('Inputs')?.getCell('B3').value).toBe(90);
  expect(workbook.getWorksheet('Quote')?.getCell('B2').numFmt).toBe('"$"#,##0');
  expect(workbook.getWorksheet('Quote')?.getCell('B2').value).toEqual({
    formula: 'Inputs!B2*Inputs!B3',
    result: 1350,
  });
  await hours.fill('8');
  await expect(download).toHaveCount(0);
  await run.click();
  await expect(lab.getByRole('status')).toContainText('Both match');
  await hours.fill('1001');
  await expect(run).toBeDisabled();
  await expect(download).toHaveCount(0);
  await expect(hours).toHaveAttribute('aria-invalid', 'true');
});
