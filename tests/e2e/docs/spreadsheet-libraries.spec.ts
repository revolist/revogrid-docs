import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import ExcelJS from 'exceljs';
import { strFromU8, unzipSync } from 'fflate';

test('spreadsheet comparison exports the recalculated quote', async ({
  page,
  browserName,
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
  const download = lab.getByRole('button', { name: 'Download updated XLSX' });
  const previous = lab.getByRole('button', {
    name: 'Download XLSX with old total',
  });
  await expect(hours).toBeFocused();
  // macOS WebKit uses Option+Tab to include buttons in keyboard navigation.
  const tab =
    browserName === 'webkit' && process.platform === 'darwin'
      ? 'Alt+Tab'
      : 'Tab';
  await hours.press(tab);
  await expect(run).toBeFocused();
  for (const [button, result] of [
    [download, 1350],
    [previous, 720],
  ] as const) {
    const pending = page.waitForEvent('download');
    await page.keyboard.press(tab);
    await expect(button).toBeFocused();
    await button.press('Enter');
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(await (await pending).path());
    expect(workbook.getWorksheet('Inputs')?.getCell('B2').value).toBe(15);
    expect(workbook.getWorksheet('Inputs')?.getCell('B3').value).toBe(90);
    expect(workbook.getWorksheet('Quote')?.getCell('B2').numFmt).toBe(
      '"$"#,##0',
    );
    const total = workbook.getWorksheet('Quote')?.getCell('B2');
    expect(total?.formula).toBe('Inputs!B2*Inputs!B3');
    expect(total?.result).toBe(result);
  }
  await hours.fill('8');
  await expect(download).toHaveCount(0);
  await expect(previous).toHaveCount(0);
  await run.click();
  await expect(lab.getByRole('status')).toContainText('Both match');
  await hours.fill('1001');
  await expect(run).toBeDisabled();
  await expect(download).toHaveCount(0);
  await expect(previous).toHaveCount(0);
  await expect(hours).toHaveAttribute('aria-invalid', 'true');
});

test('the updated quote saves a numeric zero with the same cross-sheet formula', async ({
  page,
}) => {
  await page.goto('/blog/best-javascript-spreadsheet-libraries');
  const lab = page.getByRole('region', { name: 'Workbook cache experiment' });
  await lab.getByRole('spinbutton').fill('0');
  await lab.getByRole('button', { name: 'Run XLSX check' }).click();
  await expect(lab.getByText('Updated cache', { exact: false })).toContainText(
    '$0',
  );

  for (const [label, result] of [
    ['Download XLSX with old total', 720],
    ['Download updated XLSX', 0],
  ] as const) {
    const pending = page.waitForEvent('download');
    await lab.getByRole('button', { name: label }).click();
    const path = await (await pending).path();
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(path);
    expect(workbook.getWorksheet('Inputs')?.getCell('B2').value).toBe(0);
    expect(workbook.getWorksheet('Quote')?.getCell('B2').result).toBe(result);

    const archive = unzipSync(await readFile(path));
    const quote = strFromU8(archive['xl/worksheets/sheet2.xml']);
    expect(quote).toMatch(
      new RegExp(
        `<c\\b[^>]*\\br="B2"[^>]*><f>Inputs!B2\\*Inputs!B3</f><v>${result}</v></c>`,
      ),
    );
  }
});
