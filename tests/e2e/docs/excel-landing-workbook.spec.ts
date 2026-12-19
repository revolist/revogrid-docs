import { expect, test } from '@playwright/test';
import ExcelJS from 'exceljs';

test('Excel landing preview evaluates cross-sheet edits and preserves undo', async ({
  page,
}) => {
  await page.goto('/excel-data-grid');
  const workbook = page.locator('#workbook');
  const summary = workbook.getByRole('table', { name: 'Summary worksheet' });
  await expect(summary.locator('[data-cell="E8"]')).toHaveText('$171,950');
  await workbook.getByRole('button', { name: 'Costs', exact: true }).click();
  const costs = workbook.getByRole('table', { name: 'Costs worksheet' });
  await costs.locator('[data-cell="E2"]').dblclick();
  const editor = workbook.getByRole('textbox', {
    name: 'Formula or value for E2',
  });
  await editor.fill('10000');
  await editor.press('Enter');
  await workbook.getByRole('button', { name: 'Summary', exact: true }).click();
  await expect(summary.locator('[data-cell="E8"]')).toHaveText('$172,750');
  await workbook.getByRole('button', { name: 'Undo edit' }).click();
  await expect(summary.locator('[data-cell="E8"]')).toHaveText('$171,950');
  await workbook.getByRole('button', { name: 'Redo edit' }).click();
  await expect(summary.locator('[data-cell="E8"]')).toHaveText('$172,750');
});

test('Excel landing preview exports and reimports a workbook and rejects the wrong type', async ({
  page,
}) => {
  await page.goto('/excel-data-grid');
  const workbook = page.locator('#workbook');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    workbook.getByRole('button', { name: 'Export .xlsx', exact: true }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('q3-forecast.xlsx');
  const file = workbook.locator('input[type="file"]');
  const path = await download.path();
  if (!path) throw new Error('Workbook download did not produce a file');
  const fs = await import('node:fs/promises');
  await file.setInputFiles({
    name: 'round-trip.xlsx',
    mimeType:
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    buffer: await fs.readFile(path),
  });
  await expect(
    workbook
      .getByRole('status')
      .filter({ hasText: 'Workbook opened in this browser.' }),
  ).toBeVisible();
  const imported = workbook.locator('.xl-imported-workbook');
  const nativeGrid = imported.locator('revo-grid');
  await expect(nativeGrid).toBeVisible();
  await expect(
    imported.locator('.xl-imported-tabs').getByText('Summary', { exact: true }),
  ).toBeVisible();
  await expect(
    nativeGrid.getByText('Net after costs', { exact: true }),
  ).toBeVisible();
  await file.setInputFiles({
    name: 'invalid.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('not a workbook'),
  });
  await expect(
    workbook.getByRole('status').filter({ hasText: 'Choose an .xlsx file' }),
  ).toBeVisible();
  await expect(nativeGrid).toBeVisible();
  await workbook.getByRole('button', { name: 'Back to forecast' }).click();
  await expect(nativeGrid).toHaveCount(0);
  await expect(
    workbook.getByRole('table', { name: 'Summary worksheet' }),
  ).toBeVisible();
});

test('imported workbooks use native Pro worksheet editing and export', async ({
  page,
}) => {
  const author = new ExcelJS.Workbook();
  const summary = author.addWorksheet('Overview');
  summary.mergeCells('A1:B1');
  summary.getCell('A1').value = 'Native merged title';
  summary.getCell('A1').font = { bold: true, color: { argb: 'FFAA0066' } };
  summary.getCell('A2').value = { formula: "'Hidden'!A1*2", result: 10 };
  author.addWorksheet('Costs').getCell('A1').value = 'Costs sheet loaded';
  author.addWorksheet('Hidden', { state: 'hidden' }).getCell('A1').value = 5;

  await page.goto('/excel-data-grid');
  const hero = page.locator('#workbook');
  await hero.locator('input[type="file"]').setInputFiles({
    name: 'authored.xlsx',
    mimeType:
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    buffer: Buffer.from(await author.xlsx.writeBuffer()),
  });
  await expect(
    hero.getByRole('status').filter({
      hasText: 'Workbook opened in this browser.',
    }),
  ).toBeVisible();
  const imported = hero.locator('.xl-imported-workbook');
  const tabs = imported.locator('.xl-imported-tabs');
  const grid = imported.locator('revo-grid');
  await expect(
    grid.getByText('Native merged title', { exact: true }),
  ).toBeVisible();
  await expect(tabs.getByText('Hidden', { exact: true })).toHaveCount(0);
  await tabs.getByText('Costs', { exact: true }).click();
  await expect(
    grid.getByText('Costs sheet loaded', { exact: true }),
  ).toBeVisible();
  await tabs.getByText('Overview', { exact: true }).click();
  await expect(grid.getByText('10', { exact: true })).toBeVisible();

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    hero.getByRole('button', { name: 'Export .xlsx', exact: true }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('authored.xlsx');
  const file = await download.path();
  if (!file) throw new Error('Workbook download did not produce a file');
  const saved = new ExcelJS.Workbook();
  await saved.xlsx.readFile(file);
  expect(saved.getWorksheet('Overview')?.getCell('B1').master.address).toBe(
    'A1',
  );
  expect(saved.getWorksheet('Overview')?.getCell('A1').font.bold).toBe(true);
  expect(saved.getWorksheet('Hidden')?.state).toBe('hidden');
});

test('Excel landing keeps keyboard selection, dialogs and reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/excel-data-grid', { waitUntil: 'networkidle' });
  const workbook = page.locator('#workbook');
  const cell = workbook.locator('[data-cell="E8"]');
  await cell.focus();
  await cell.press('Shift+ArrowUp');
  await expect(workbook.locator('.xl-selection-summary')).toContainText(
    'count 2',
  );
  await expect(workbook.locator('.xl-live-badge')).toHaveCSS(
    'animation-name',
    'none',
  );
  await workbook.getByRole('button', { name: 'Use in your app' }).click();
  const panel = page.getByRole('dialog', {
    name: 'Use this workbook in your app',
  });
  await expect(panel).toBeVisible();
  await panel.getByRole('button', { name: 'Vue', exact: true }).click();
  await expect(
    panel.getByText('pnpm add @revolist/vue3-datagrid'),
  ).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(panel).not.toBeVisible();
});

test('Excel landing workbook scrolls inside its frame on narrow screens', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/excel-data-grid');
  const metrics = await page.evaluate(() => ({
    outer: document.documentElement.scrollWidth,
    viewport: innerWidth,
    grid: document.querySelector('.xl-sheet-scroll')!.scrollWidth,
    frame: document.querySelector('.xl-sheet-scroll')!.clientWidth,
  }));
  expect(metrics.outer).toBe(metrics.viewport);
  expect(metrics.grid).toBeGreaterThan(metrics.frame);
});

test('Excel landing applies conditional rule changes only on confirmation', async ({
  page,
}) => {
  await page.goto('/excel-data-grid');
  const workbook = page.locator('#workbook');
  const cell = workbook.locator('td:has([data-cell="F3"])');
  const rule = page.getByRole('dialog', { name: 'Conditional formatting' });
  const open = workbook.getByRole('button', {
    name: 'Conditional',
    exact: true,
  });
  await expect(cell).toHaveClass(/xl-rule--red/);
  await open.click();
  await rule.getByRole('switch', { name: 'Enable rule 1' }).uncheck();
  await rule.getByRole('button', { name: 'Cancel' }).click();
  await expect(cell).toHaveClass(/xl-rule--red/);
  await open.click();
  await rule.getByRole('switch', { name: 'Enable rule 1' }).uncheck();
  await rule.getByRole('button', { name: 'Apply' }).click();
  await expect(cell).not.toHaveClass(/xl-rule--red/);
});
