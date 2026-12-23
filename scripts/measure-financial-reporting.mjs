import { mkdir } from 'node:fs/promises';
import { arch, cpus, totalmem } from 'node:os';
import { resolve } from 'node:path';
import { chromium } from 'playwright';

const [origin, capturePath] = process.argv.slice(2);
if (!origin) {
  throw new Error(
    'Supply the origin of a running VitePress build or dev server.',
  );
}
const app = new URL('/demo/financial-reporting-app', origin);
const browser = await chromium.launch();
const viewport = { width: 1440, height: 900 };
const grid = (page) => page.locator('.fr-statement revo-grid');
const option = (page, name) =>
  page.getByRole('combobox', { name, exact: true });
const navigation = (page) =>
  page.getByRole('navigation', { name: 'Financial reports' });
const heading = (page, name) =>
  page.locator('.fr-statement').getByRole('heading', { name, exact: true });

async function context(appearance) {
  const instance = await browser.newContext({
    viewport,
    acceptDownloads: true,
  });
  await instance.addInitScript(
    (theme) => localStorage.setItem('vitepress-theme-appearance', theme),
    appearance,
  );
  await instance.route('**/*', (route) =>
    new URL(route.request().url()).origin === app.origin
      ? route.continue()
      : route.abort(),
  );
  return instance;
}

async function open(page) {
  await page.goto(app.href);
  await grid(page).getByText('Revenue', { exact: true }).waitFor();
}
async function tab(page, name) {
  await navigation(page).getByRole('link', { name, exact: true }).click();
}

async function focus(page, rowId, startProp, endProp = startProp) {
  await grid(page).evaluate(
    async (element, { rowId, startProp, endProp }) => {
      const rows = await element.getSource();
      const columns = (await element.getColumns()).filter(
        (column) => !column.pin,
      );
      const y = rows.findIndex((row) => row.id === rowId);
      const x = columns.findIndex((column) => column.prop === startProp);
      const x1 = columns.findIndex((column) => column.prop === endProp);
      if (Math.min(x, x1, y) < 0)
        throw new Error('The requested report cell is unavailable.');
      await element.scrollToRow(y);
      await element.scrollToColumnProp(startProp);
      await element.setCellsFocus({ x, y }, { x: x1, y });
    },
    { rowId, startProp, endProp },
  );
}

async function capture(directory) {
  await mkdir(directory, { recursive: true });
  for (const theme of ['light', 'dark']) {
    const instance = await context(theme);
    const page = await instance.newPage();
    const shot = (name) =>
      page.screenshot({
        path: resolve(directory, `${name}-${theme}.png`),
        animations: 'disabled',
      });
    await open(page);
    await shot('profit-loss');
    if (theme === 'light') {
      const menu = page.locator('.fr-export-menu summary');
      await menu.click();
      const pending = page.waitForEvent('download');
      await page
        .getByRole('button', { name: 'Financial workbook (.xlsx)' })
        .click();
      await (
        await pending
      ).saveAs(resolve(directory, 'Meridian-financial-reporting.xlsx'));
      await menu.click();
    }
    await page
      .getByRole('button', { name: 'Expand Sales & Marketing' })
      .click();
    await focus(page, 'advertising', 'q2:actual');
    await page.getByRole('button', { name: 'Inspect value' }).click();
    await page
      .getByRole('heading', { name: 'Advertising', exact: true })
      .waitFor();
    await shot('transaction-drill');
    await page.getByRole('button', { name: 'Close details' }).click();
    await focus(page, 'revenue', 'q1:actual', 'q2:comparison');
    await page.getByRole('button', { name: 'Chart', exact: true }).click();
    await page.locator('.fr-chart-canvas svg').first().waitFor();
    await page
      .getByText('No data in this range.', { exact: true })
      .waitFor({ state: 'hidden' });
    await shot('selection-chart');
    await tab(page, 'Balance Sheet');
    await heading(page, 'Balance Sheet').waitFor();
    await page.getByText('Reconciled', { exact: true }).waitFor();
    await shot('balance-sheet');
    await tab(page, 'Cash Flow');
    await heading(page, 'Cash Flow').waitFor();
    await page.getByText('Reconciled', { exact: true }).waitFor();
    await shot('cash-flow');
    await tab(page, 'Budget & Forecast');
    await page
      .getByRole('button', { name: 'Increase advertising 15%' })
      .click();
    await page.getByRole('button', { name: 'Undo', exact: true }).waitFor();
    await shot('forecast-edit');
    await tab(page, 'Pivot Analysis');
    await option(page, 'Layout').selectOption({
      label: 'Profitability by Product',
    });
    await page
      .getByRole('region', { name: 'Pivot analysis' })
      .getByText('Grand Total Gross margin', { exact: true })
      .first()
      .waitFor();
    await shot('pivot-profitability');
    await tab(page, 'General Ledger');
    await option(page, 'Dataset').selectOption({ label: '1,000,000 postings' });
    await page
      .getByRole('spinbutton', { name: 'Posting number' })
      .fill('999950');
    await page.getByRole('button', { name: 'Jump', exact: true }).click();
    await page.getByText('JE-016736-99', { exact: true }).first().waitFor();
    await shot('million-postings');
    await instance.close();
  }
}

function percentiles(samples) {
  const sorted = samples.toSorted((a, b) => a - b);
  const percentile = (p) =>
    Math.round(sorted[Math.ceil(sorted.length * p) - 1] * 10) / 10;
  return {
    samples: sorted.length,
    medianMs: percentile(0.5),
    p95Ms: percentile(0.95),
  };
}

async function benchmark() {
  const instance = await context('light');
  const page = await instance.newPage();
  const cdp = await instance.newCDPSession(page);
  await cdp.send('Performance.enable');
  const result = {};
  async function measure(
    name,
    operation,
    reset = async () => {},
    samples = 20,
  ) {
    const durations = [];
    for (let iteration = 0; iteration < samples + 3; iteration++) {
      const start = performance.now();
      await operation();
      if (iteration >= 3) durations.push(performance.now() - start);
      await reset();
    }
    result[name] = percentiles(durations);
    console.error(`${name}: ${JSON.stringify(result[name])}`);
  }
  await measure('warm navigation to first revenue cell', () => open(page));
  const size = await page.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .filter(
        (entry) =>
          new URL(entry.name).origin === location.origin &&
          entry.initiatorType === 'script',
      )
      .reduce((sum, entry) => sum + entry.decodedBodySize, 0),
  );
  const expand = page.getByRole('button', { name: 'Expand Product Revenue' });
  const collapse = page.getByRole('button', {
    name: 'Collapse Product Revenue',
  });
  const enterprise = grid(page).getByRole('gridcell', {
    name: 'Enterprise Subscriptions',
    exact: true,
  });
  await measure(
    'expand revenue hierarchy',
    async () => {
      await expand.click();
      await enterprise.waitFor();
    },
    async () => {
      await collapse.click();
      await enterprise.waitFor({ state: 'detached' });
    },
  );
  const monthHeader = grid(page).getByRole('columnheader', {
    name: 'Apr 2026',
    exact: true,
  });
  await measure(
    'expand Q2 into months',
    async () => {
      await option(page, 'Expand period into months').selectOption('q2');
      await monthHeader.waitFor();
    },
    async () => {
      await option(page, 'Expand period into months').selectOption({
        label: 'Period groups',
      });
      await monthHeader.waitFor({ state: 'detached' });
    },
  );
  const filters = page
    .locator('.fr-toolbar summary')
    .filter({ hasText: 'Filters' });
  const region = option(page, 'Region');
  await filters.click();
  await measure(
    'filter statements to European entities',
    async () => {
      await region.selectOption('Europe');
      await page.locator('.fr-status').getByText('3 legal entities').waitFor();
    },
    async () => {
      await region.selectOption('');
      await page.locator('.fr-status').getByText('4 legal entities').waitFor();
    },
  );
  await filters.click();
  await option(page, 'Reporting period').selectOption('monthly');
  const december = grid(page).getByRole('columnheader', {
    name: 'Dec 2026',
    exact: true,
  });
  await measure(
    'scroll horizontally from January to December',
    async () => {
      await grid(page).evaluate((element) =>
        element.scrollToColumnProp('2026-12:actual'),
      );
      await december.waitFor();
    },
    async () => {
      await grid(page).evaluate((element) =>
        element.scrollToColumnProp('2026-01:actual'),
      );
      await december.waitFor({ state: 'detached' });
    },
  );
  await option(page, 'Reporting period').selectOption('quarterly');
  await expand.click();
  await focus(page, 'enterprise-subscriptions', 'q2:actual');
  const detail = page.getByRole('complementary', {
    name: 'Financial value details',
  });
  await measure(
    'open transaction drill-through',
    async () => {
      await page.getByRole('button', { name: 'Inspect value' }).click();
      await detail.locator('revo-grid').waitFor();
    },
    () => detail.getByRole('button', { name: 'Close details' }).click(),
  );
  const exports = page.locator('.fr-export-menu summary');
  await exports.click();
  await measure(
    'download five-sheet Excel workbook',
    async () => {
      const download = page.waitForEvent('download');
      await page
        .getByRole('button', { name: 'Financial workbook (.xlsx)' })
        .click();
      await (await download).delete();
    },
    async () => {},
    10,
  );
  await exports.click();
  await tab(page, 'Budget & Forecast');
  const apply = page.getByRole('button', { name: 'Increase advertising 15%' });
  const undo = page.getByRole('button', { name: 'Undo', exact: true });
  await measure(
    'apply 15% forecast increase',
    async () => {
      await apply.click();
      await undo.filter({ visible: true }).waitFor();
      await page
        .getByText(
          /updated forecast|advertising.*increased|increased.*advertising/i,
        )
        .first()
        .waitFor();
    },
    () => undo.click(),
  );
  await tab(page, 'Pivot Analysis');
  const layout = option(page, 'Layout');
  const pivot = page.getByRole('region', { name: 'Pivot analysis' });
  const margin = pivot
    .getByText('Grand Total Gross margin', { exact: true })
    .first();
  await measure(
    'pivot profitability layout',
    async () => {
      await layout.selectOption({ label: 'Profitability by Product' });
      await margin.waitFor();
    },
    async () => {
      await layout.selectOption({ label: 'Revenue by Region' });
      await margin.waitFor({ state: 'detached' });
    },
  );
  await tab(page, 'General Ledger');
  const dataset = option(page, 'Dataset');
  const firstRemote = page
    .locator('.financial-ledger revo-grid revogr-data .rgCell')
    .filter({ hasText: /^JE-/ })
    .first();
  const firstBook = page.getByText('6,688 postings', { exact: true });
  const ledger = page.getByRole('region', { name: 'General ledger' });
  await firstBook.waitFor();
  await measure(
    'load first million-posting window',
    async () => {
      await dataset.selectOption({ label: '1,000,000 postings' });
      await ledger
        .locator('.ledger-status')
        .filter({ hasText: '1,000,000 postings' })
        .waitFor();
      await firstRemote.waitFor();
    },
    async () => {
      await dataset.selectOption('book');
      await firstBook.waitFor();
    },
    10,
  );
  await dataset.selectOption('1000000');
  await firstRemote.waitFor();
  const target = page.getByRole('spinbutton', { name: 'Posting number' });
  const jump = page.getByRole('button', { name: 'Jump', exact: true });
  const distant = ledger.getByText('JE-016736-99', { exact: true }).first();
  await measure(
    'jump to posting 999950 with the million-posting projection',
    async () => {
      await target.fill('999950');
      await jump.click();
      await distant.waitFor();
    },
    async () => {
      await target.fill('1');
      await jump.click();
      await distant.waitFor({ state: 'detached' });
    },
    10,
  );
  const heap = async () => {
    await cdp.send('HeapProfiler.collectGarbage');
    const { metrics } = await cdp.send('Performance.getMetrics');
    return metrics.find(({ name }) => name === 'JSHeapUsedSize').value;
  };
  await tab(page, 'Profit & Loss');
  await grid(page).getByText('Revenue', { exact: true }).waitFor();
  const heapBefore = await heap();
  for (let i = 0; i < 10; i++) {
    await tab(page, 'General Ledger');
    await firstBook.waitFor();
    await tab(page, 'Profit & Loss');
    await grid(page).getByText('Revenue', { exact: true }).waitFor();
  }
  const heapAfter = await heap();
  await instance.close();
  const report = {
    browser: browser.version(),
    os: process.platform,
    arch: arch(),
    cpu: cpus()[0]?.model,
    memoryBytes: totalmem(),
    viewport,
    scriptResourceDecodedBytes: size,
    result,
    postGcHeapBytes: { before: heapBefore, after: heapAfter },
  };
  console.log(JSON.stringify(report, null, 2));
}

try {
  if (capturePath) await capture(capturePath);
  else await benchmark();
} finally {
  await browser.close();
}
