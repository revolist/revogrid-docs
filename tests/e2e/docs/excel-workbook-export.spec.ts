import { expect, test } from '@playwright/test';
import ExcelJS from 'exceljs';

test('workbook exports committed paste, formulas and number formats', async ({
  page,
}) => {
  await page.goto('/demo/excel', { waitUntil: 'domcontentloaded' });
  const workbook = page.locator('.excel-workbook-demo');
  const grid = workbook.locator('revo-grid[aria-label="Budget"]');
  const cell = (column: number) =>
    grid
      .locator(
        `revogr-viewport-scroll.rgCol .rgCell[data-rgrow="4"][data-rgcol="${column}"]`,
      )
      .first();
  const formula = workbook.locator('.northstar-formula-host input');
  const paste = (text: string) =>
    grid.evaluate((element, value) => {
      const clipboardData = new DataTransfer();
      clipboardData.setData('text/plain', value);
      element.dispatchEvent(
        new ClipboardEvent('paste', {
          clipboardData,
          bubbles: true,
          cancelable: true,
        }),
      );
    }, text);

  await cell(2).click();
  await paste('2222\t€3,333');
  await expect(cell(2)).toHaveText('€2,222');
  await expect(cell(3)).toHaveText('€3,333');

  await paste('4444\tinvalid');
  await expect(cell(3)).toHaveAttribute('validation-severity', 'error');
  await expect(cell(2)).toHaveText('€2,222');
  await expect(cell(3)).toHaveText('€3,333');

  await cell(3).click();
  await formula.fill('=C5*2');
  await formula.press('Enter');
  await expect(cell(3)).toHaveText('€4,444');
  await cell(3).click();
  await workbook.getByRole('button', { name: 'Percent format' }).click();
  await expect(cell(3)).toContainText('%');

  await cell(2).click();
  await formula.fill('5555');
  const downloadPromise = page.waitForEvent('download');
  await workbook.getByRole('button', { name: 'Export XLSX' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('Northstar-FY2027.xlsx');
  const exported = new ExcelJS.Workbook();
  await exported.xlsx.readFile((await download.path())!);
  expect(exported.worksheets.map(({ name }) => name)).toEqual([
    'Budget',
    'Revenue',
    'Expenses',
    'Forecast',
  ]);
  const budget = exported.getWorksheet('Budget')!;
  expect(budget.getCell('C5').value).toBe(2222);
  expect(budget.getCell('D5').value).toEqual({ formula: 'C5*2', result: 4444 });
  expect(budget.getCell('D5').numFmt).toContain('%');
});
