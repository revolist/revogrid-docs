import { strict as assert } from 'node:assert';
import { chromium } from 'playwright';
import { preview } from 'vite';
const server = await preview({
  preview: { host: '127.0.0.1', port: 4653, strictPort: true },
});
let browser;
try {
  browser = await chromium.launch({
    ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}),
  });
  const context = await browser.newContext({
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (['error', 'warning'].includes(m.type())) errors.push(m.text());
  });
  await page.goto('http://127.0.0.1:4653/');
  await page.waitForFunction(() => window.grids);
  const ag = page.locator('#ag [row-index="0"] [col-id="amount"]');
  await ag.dblclick();
  await page.locator('#ag input[aria-label="Input Editor"]').fill('42');
  await page.keyboard.press('Enter');
  await page.waitForFunction(
    () => window.grids.ag.getRowNode('o1').data.amount === 42,
  );
  await page.keyboard.press('Control+z');
  await page.waitForFunction(
    () => window.grids.ag.getRowNode('o1').data.amount === 10,
  );
  await page.keyboard.press('Control+y');
  await page.waitForFunction(
    () => window.grids.ag.getRowNode('o1').data.amount === 42,
  );
  console.log('AG Community inline edit + native Ctrl+Z/Ctrl+Y pass');
  const cell = page.locator('#revo .rgCell[data-rgrow="0"][data-rgcol="0"]');
  await cell.click();
  await page.keyboard.press('Shift+ArrowRight');
  await page.keyboard.press('Shift+ArrowDown');
  await page.keyboard.press('Control+c');
  await page.waitForFunction(
    async () =>
      (await navigator.clipboard.readText()).replace(/\r/g, '') ===
      'Alpha\t10\nBeta\t20',
  );
  console.log('Revo Core 2x2 native range and clipboard copy pass');
  await cell.click();
  await page.evaluate(() =>
    navigator.clipboard.writeText('NewAlpha\t55\nNewBeta\t66'),
  );
  await page.keyboard.press('Control+v');
  await page.waitForFunction(
    () =>
      window.grids.revo.source[0].name === 'NewAlpha' &&
      String(window.grids.revo.source[0].amount) === '55' &&
      window.grids.revo.source[1].name === 'NewBeta' &&
      String(window.grids.revo.source[1].amount) === '66',
  );
  assert.equal(
    await page.evaluate(() => window.grids.revo.source[2].name),
    'Gamma',
  );
  console.log('Revo Core 2x2 native paste and untouched control row pass');
  assert.deepEqual(errors, []);
  console.log('Browser:', browser.version(), 'no warnings/errors');
} finally {
  await browser?.close();
  await new Promise((r) => server.httpServer.close(r));
}
