import { Workbook } from 'exceljs';
import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('a service filter never narrows the printed statement', async ({
  page,
}) => {
  await page.goto('/blog/best-javascript-reporting-libraries');
  const lab = page.getByRole('region', { name: 'Parcel billing example' });
  const grid = lab.locator('revo-grid');
  const team = grid.locator('.rgHeaderCell').filter({ hasText: 'Team' });
  await expect(team).toBeVisible();
  if ((page.viewportSize()?.width ?? 0) >= 375) {
    await expect
      .poll(() =>
        team.evaluate(
          (cell) =>
            cell.getBoundingClientRect().right <=
            cell.closest('revo-grid')!.getBoundingClientRect().right + 1,
        ),
      )
      .toBe(true);
  }
  await lab.getByRole('button', { name: /Express/ }).press('Enter');
  await expect(lab.locator('[aria-live]')).toContainText('$105.00');
  await lab.getByRole('checkbox').check();
  await expect(lab.locator('[aria-live]')).toContainText('$81.00');
  async function exportDetails(group: string) {
    const pending = page.waitForEvent('download');
    await lab.getByRole('button', { name: `Download ${group} CSV` }).click();
    const file = await pending;
    expect(file.suggestedFilename()).toBe(`parcel-details-${group}.csv`);
    const [header, ...lines] = (
      await readFile(await file.path(), 'utf8')
    ).split('\r\n');
    expect(header).toBe('Ref,Team,Service,Cents');
    return lines;
  }
  expect(await exportDetails('Express')).toEqual([
    'S-201,Retail,Express,3600',
    'S-204,Retail,Express,2400',
    'S-205,Wholesale,Express,4500',
    'C-204,Retail,Express,-2400',
  ]);
  async function workbookRows() {
    const download = page.waitForEvent('download');
    await lab.getByRole('button', { name: 'Download all services XLSX' }).click();
    const file = await download;
    expect(file.suggestedFilename()).toBe('parcel-all-services.xlsx');
    const workbook = new Workbook();
    await workbook.xlsx.readFile(await file.path());
    const sheet = workbook.worksheets[0];
    return [3, 4, 5].map((row) =>
      [1, 2, 3, 4].map((col) => sheet.getCell(row, col).value),
    );
  }
  expect(await workbookRows()).toEqual([
    ['Retail', 3600, 2850, 6450],
    ['Wholesale', 4500, 4650, 9150],
    ['Grand Total', 8100, 7500, 15600],
  ]);
  const pending = page.waitForEvent('download');
  await lab.getByRole('button', { name: 'Download printable HTML' }).click();
  const file = await pending;
  const html = await readFile(await file.path(), 'utf8');
  const statement = await page.context().newPage();
  await statement.setContent(html);
  await expect(statement.locator('section')).toHaveCount(2);
  await expect(statement.locator('tbody tr')).toHaveCount(8);
  await expect(statement.getByText('C-204', { exact: true })).toHaveCount(1);
  await expect(statement.getByText('Amount due $156.00')).toHaveCount(1);
  await expect(statement.getByText('Ground')).toHaveCount(4);
  const pages = statement.locator('section');
  await expect(pages.first()).toContainText('Page subtotal $90.50');
  await expect(pages.first()).not.toContainText('Amount due');
  await expect(pages.last()).toContainText('Page subtotal $65.50');
  await expect(pages.last()).toContainText('Amount due $156.00');
  await statement.emulateMedia({ media: 'print' });
  await expect(pages.last()).toHaveCSS('break-before', 'page');
  await statement.close();
  await lab.getByRole('combobox').selectOption('team');
  await expect(lab.locator('[aria-live]')).toContainText('8 lines');
  await lab.getByRole('button', { name: /Retail/ }).click();
  await expect(lab.locator('[aria-live]')).toContainText('$64.50');
  await lab.getByRole('checkbox').uncheck();
  await expect(lab.locator('[aria-live]')).toContainText('$88.50');
  await expect(lab.locator('footer')).toContainText('$180.00');
  const retail = await exportDetails('Retail');
  expect(retail.map((line) => line.split(',')[0])).toEqual([
    'S-201',
    'S-203',
    'S-204',
    'S-207',
  ]);
  expect(
    retail.reduce((sum, line) => sum + Number(line.split(',')[3]), 0),
  ).toBe(8850);
  expect(await workbookRows()).toEqual([
    ['Retail', 6000, 2850, 8850],
    ['Wholesale', 4500, 4650, 9150],
    ['Grand Total', 10500, 7500, 18000],
  ]);
  const reversed = page.waitForEvent('download');
  await lab.getByRole('button', { name: 'Download printable HTML' }).click();
  const original = await readFile(await (await reversed).path(), 'utf8');
  expect(original).toContain('Amount due $180.00');
  expect(original).not.toContain('C-204');
});
