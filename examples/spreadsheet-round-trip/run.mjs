import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import * as XLSX from 'xlsx';

import { makeFixture } from './fixture.mjs';
const { tsv, target } = await makeFixture();
const firstCells = {
  revo: 'revogr-data .rgCell[data-rgrow="0"][data-rgcol="0"]',
  revoTyped: 'revogr-data .rgCell[data-rgrow="0"][data-rgcol="0"]',
  ag: '[role="gridcell"][col-id="item"]',
  agTyped: '[role="gridcell"][col-id="item"]',
  mui: '[data-rowindex="0"] [data-field="item"]',
  muiTyped: '[data-rowindex="0"] [data-field="item"]',
  glide: '#grid .dvn-scroller',
  handsontable: '.ht_master tbody tr:first-child td:first-of-type',
  slick: '.slick-row:first-child .slick-cell:first-child',
  tabulator: '.tabulator-row:first-child [tabulator-field="item"]',
};
const names = process.argv.slice(2);
const typedPages = {
  revoTyped: 'revo.html?typed',
  muiTyped: 'mui.html?typed',
  agTyped: 'ag.html?typed',
};
const server = createServer(async (req, res) => {
  const name = new URL(req.url, 'http://localhost').pathname.slice(1);
  if (!/^[a-zA-Z]+\.(js|css|html)$/.test(name)) {
    res.writeHead(404).end();
    return;
  }
  try {
    const data = await fs.readFile(path.join('dist', name));
    res.setHeader(
      'content-type',
      name.endsWith('.html')
        ? 'text/html'
        : name.endsWith('.css')
          ? 'text/css'
          : 'text/javascript',
    );
    res.end(data);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const browserVersion = browser.version();
await fs.mkdir('results', { recursive: true });
try {
  for (const name of names.length ? names : Object.keys(firstCells)) {
    const result = { name, browserVersion };
    const context = await browser.newContext({
      permissions: ['clipboard-read', 'clipboard-write'],
      timezoneId: 'UTC',
      viewport: { width: 980, height: 740 },
    });
    const page = await context.newPage();
    page.setDefaultTimeout(4500);
    page.on('pageerror', (e) => console.error(name, e.message.slice(0, 200)));
    try {
      await page.goto(
        'http://127.0.0.1:' +
          server.address().port +
          '/' +
          (typedPages[name] ?? name + '.html'),
      );
      await page.waitForFunction(() => window.gridTest, null, {
        timeout: 6000,
      });
      const focus = async () => {
        const cell = page.locator(firstCells[name]).first();
        await cell.click(
          name === 'glide' ? { position: { x: 50, y: 52 } } : {},
        );
      };
      const paste = async (value) => {
        await page.evaluate((v) => navigator.clipboard.writeText(v), value);
        await page.keyboard.press('ControlOrMeta+v');
      };
      const readRows = () =>
        page.evaluate(() =>
          window.gridTest
            .rows()
            .map((r) => [
              r.item,
              r.amount,
              r.date instanceof Date
                ? r.date.toISOString().slice(0, 10)
                : r.date,
            ]),
        );
      const count = (rows, expected) =>
        expected.filter((r, i) => r.every((v, c) => String(rows[i]?.[c]) === v))
          .length;
      await focus();
      await paste(tsv);
      await page.waitForFunction(
        () => window.gridTest.rows()[99]?.item === 'Order-100',
        null,
        { timeout: 5000 },
      );
      const rows = await readRows();
      result.pastedRows = count(rows, target);
      if (result.pastedRows !== 100)
        throw Error(
          '100-row paste did not match; first row: ' + JSON.stringify(rows[0]),
        );
      if (name === 'handsontable')
        await page.evaluate(() => window.gridTest.focusFirst());
      else if (name !== 'glide') await focus();
      await paste('Edited-001');
      await page.waitForFunction(
        () => window.gridTest.rows()[0]?.item === 'Edited-001',
        null,
        { timeout: 3500 },
      );
      const edited = target.map((r) => [...r]);
      edited[0][0] = 'Edited-001';
      result.editedRows = count(await readRows(), edited);
      if (result.editedRows !== 100)
        throw Error('Edited grid differs from expected');
      const [file] = await Promise.all([
        page.waitForEvent('download', { timeout: 12000 }),
        page.evaluate(() => window.gridTest.exportFile()),
      ]);
      if (!file.suggestedFilename().endsWith('.xlsx'))
        throw Error('Expected XLSX download');
      const workbookPath = 'results/' + name + '.xlsx';
      await file.saveAs(workbookPath);
      const workbook = XLSX.read(await fs.readFile(workbookPath), {
        type: 'buffer',
        cellDates: true,
      });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const values = XLSX.utils.sheet_to_json(sheet, {
        header: 1,
        blankrows: false,
      });
      const idx = values.findIndex((r) => r.includes('Edited-001'));
      if (idx < 0) throw Error('Missing edited row in workbook');
      const col = values[idx].indexOf('Edited-001');
      const data = values.slice(idx).map((r) => r.slice(col, col + 3));
      const normalized = data.map((r) =>
        r.map((v) =>
          v instanceof Date ? v.toISOString().slice(0, 10) : String(v),
        ),
      );
      result.workbookRows = count(normalized, edited);
      result.exportedRows = data.length;
      result.numericAmounts = data.filter(
        (r) => typeof r[1] === 'number',
      ).length;
      result.dateCells = data.filter((r) => r[2] instanceof Date).length;
      if (result.exportedRows !== 100 || result.workbookRows !== 100)
        throw Error('Reopened workbook differs from expected');
      if (
        name in typedPages &&
        (result.numericAmounts !== 100 || result.dateCells !== 100)
      )
        throw Error('Typed workbook control failed');
    } catch (e) {
      process.exitCode = 1;
      result.stopped = String(e.message).split('\n')[0];
      console.error(
        name,
        (await page.locator('body').innerText()).slice(0, 450),
      );
    } finally {
      await context.close();
    }
    console.log(JSON.stringify(result));
    await fs.writeFile(
      'results/' + name + '.json',
      JSON.stringify(result, null, 2) + '\n',
    );
  }
} finally {
  await browser.close();
  server.close();
}
