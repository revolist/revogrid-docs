import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { chromium } from 'playwright';
import ExcelJS from 'exceljs';
import { makeFixture } from './fixture.mjs';

await mkdir('results', { recursive: true });
const server = createServer(async (req, res) => {
  const name = new URL(req.url, 'http://localhost').pathname.slice(1);
  if (!/^[a-z]+\.(js|html)$/.test(name)) return res.writeHead(404).end();
  res.setHeader(
    'content-type',
    name.endsWith('.html') ? 'text/html' : 'text/javascript',
  );
  try {
    res.end(await readFile('dist/' + name));
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const browser = await chromium.launch({ channel: 'chrome' });
const open = async (name) => {
  const context = await browser.newContext({
    timezoneId: 'UTC',
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  await page.goto(
    'http://127.0.0.1:' + server.address().port + '/' + name + '.html',
  );
  return page;
};
const paste = async (page, value) => {
  await page.evaluate((v) => navigator.clipboard.writeText(v), value);
  await page.keyboard.press('ControlOrMeta+v');
};
try {
  const source = new ExcelJS.Workbook();
  const totals = source.addWorksheet('Totals');
  const details = source.addWorksheet('Details');
  const rules = source.addWorksheet('Rules');
  totals.getCell('A1').value = { formula: 'Details!A1*2', result: 8 };
  totals.getCell('A1').font = { bold: true };
  totals.mergeCells('A4:B4');
  totals.getCell('A4').value = 'Notes';
  details.getCell('A1').value = 4;
  details.getCell('A1').protection = { locked: false };
  details.getCell('B1').value = new Date('2026-03-08T00:00:00Z');
  details.getCell('B1').numFmt = 'yyyy-mm-dd';
  await details.protect('', {});
  rules.getCell('A1').value = 4;
  rules.getCell('A1').dataValidation = {
    type: 'whole',
    operator: 'between',
    formulae: [1, 10],
    showErrorMessage: true,
  };
  source.definedNames.add('Details!$A$1', 'Amount');

  const page = await open('workbook');
  await page.waitForFunction(
    () => window.openWorkbook && document.querySelector('revo-grid')?.getPlugin,
  );
  await page.evaluate(
    (b64) => window.openWorkbook(b64),
    Buffer.from(await source.xlsx.writeBuffer()).toString('base64'),
  );
  const grid = page.locator('revo-grid');
  const cell = (value) =>
    grid.getByRole('gridcell', { name: value, exact: true });
  const editor = grid.locator('revogr-edit input');
  await cell('8').waitFor();
  const formula = { sheetId: 'Totals', address: 'A1' };
  const ref = { sheetId: 'Details', address: 'A1' };
  const audit = await page.evaluate(
    async (loc) => (await window.workbookPlugin()).auditFormula(loc),
    formula,
  );
  assert.deepEqual(audit.precedents, [ref]);
  assert.equal(
    await page.evaluate(
      async (loc) => (await window.workbookPlugin()).goToFormulaLocation(loc),
      ref,
    ),
    true,
  );
  await page.getByRole('radio', { name: 'Details', checked: true }).waitFor();
  const dateCell = grid
    .locator('revogr-data .rgCell[data-rgrow="0"][data-rgcol="1"]')
    .first();
  await dateCell.dblclick();
  assert.equal(await editor.count(), 0);
  await cell('4').dblclick();
  await editor.fill('7');
  await editor.press('Enter');
  await cell('7').waitFor();
  await page.getByRole('radio', { name: 'Totals' }).click();
  await cell('14').waitFor();
  await page.getByRole('radio', { name: 'Rules' }).click();
  await cell('4').dblclick();
  await editor.fill('99');
  await editor.press('Enter');
  const rejected = grid.locator('.rgCell[invalid]');
  await rejected.waitFor();
  assert.match(await rejected.innerText(), /4/);

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.evaluate(async () =>
      (await window.workbookPlugin()).exportFile(
        'revogrid-workbook-feature-check.xlsx',
      ),
    ),
  ]);
  const workbookPath = 'results/revogrid-workbook-feature-check.xlsx';
  await download.saveAs(workbookPath);
  const saved = new ExcelJS.Workbook();
  await saved.xlsx.readFile(workbookPath);
  assert.deepEqual(
    saved.worksheets.map((sheet) => sheet.name),
    ['Totals', 'Details', 'Rules'],
  );
  assert.equal(
    saved.getWorksheet('Totals').getCell('A1').formula,
    'Details!A1*2',
  );
  assert.equal(saved.getWorksheet('Totals').getCell('A1').font.bold, true);
  assert.equal(saved.getWorksheet('Totals').getCell('B4').master.address, 'A4');
  assert.equal(saved.getWorksheet('Details').getCell('A1').value, 7);
  assert.deepEqual(
    saved.getWorksheet('Details').getCell('B1').value,
    new Date('2026-03-08T00:00:00Z'),
  );
  assert.equal(
    saved.getWorksheet('Details').getCell('B1').numFmt,
    'yyyy-mm-dd',
  );
  assert.equal(saved.getWorksheet('Rules').getCell('A1').value, 4);
  assert.deepEqual(
    saved.getWorksheet('Rules').getCell('A1').dataValidation.formulae,
    [1, 10],
  );
  assert.ok(
    saved.definedNames.getRanges('Amount').ranges.includes('Details!$A$1'),
  );
  await page.evaluate(
    (b64) => window.openWorkbook(b64),
    Buffer.from(await readFile(workbookPath)).toString('base64'),
  );
  await cell('14').waitFor();
  console.log(
    'Workbook PASS: cross-sheet calculation 8 → 14, audit + jump, locked cell, rejected invalid edit, native save and reopen with metadata.',
  );
  await page.context().close();

  const { tsv, target } = await makeFixture();
  for (const [name, selector, expected] of [
    ['corepaste', 'revogr-data .rgCell[data-rgrow="0"][data-rgcol="0"]', 100],
    ['agcommunity', '[role="gridcell"][col-id="item"]', 0],
  ]) {
    const gridPage = await open(name);
    await gridPage.locator(selector).first().click();
    await paste(gridPage, tsv);
    if (expected)
      await gridPage.waitForFunction(
        () => window.gridTest.rows()[99].item === 'Order-100',
      );
    const actual = await gridPage.evaluate(() =>
      window.gridTest
        .rows()
        .map(({ item, amount, date }) => [item, amount, date]),
    );
    const count = actual.filter((row, index) =>
      row.every((value, col) => String(value) === target[index][col]),
    ).length;
    assert.equal(count, expected);
    if (name === 'agcommunity') {
      await gridPage.locator(selector).first().dblclick();
      const input = gridPage.locator('.ag-cell-inline-editing input');
      await input.fill('Single-cell edit');
      await input.press('Enter');
      await gridPage.waitForFunction(
        () => window.gridTest.rows()[0].item === 'Single-cell edit',
      );
    }
    console.log(name + ' ' + count + '/100 matching pasted rows');
    await gridPage.context().close();
  }
} finally {
  await browser.close();
  server.close();
}
