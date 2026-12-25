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
const app = new URL('/demo/financial-reporting', origin);
const browser = await chromium.launch();
const viewport = { width: 1440, height: 900 };
const grid = (page) => page.locator('.fr-statement revo-grid');
const dropdown = (page, name) =>
  page.getByRole('combobox', { name, exact: true });
const menu = (page, name) => page.getByRole('button', { name, exact: true });

async function selectDropdown(trigger, label) {
  await trigger.click();
  const name = await trigger.getAttribute('aria-label');
  await trigger
    .page()
    .getByRole('listbox', { name, exact: true })
    .getByRole('option', { name: label, exact: true })
    .click();
}

const navigation = (page) =>
  page.getByRole('navigation', { name: 'Financial reports' });
const heading = (page, name) => page.getByRole('region', { name, exact: true });
const ledgerDataset = (ledger, name) =>
  ledger
    .getByRole('radiogroup', { name: 'Ledger dataset' })
    .getByRole('radio', { name, exact: true });

async function jumpLedgerPosting(ledger, index) {
  await ledger.getByRole('button', { name: 'Ledger options' }).click();
  await ledger.getByRole('spinbutton', { name: 'Posting number' }).fill(index);
  await ledger.getByRole('button', { name: 'Jump', exact: true }).click();
}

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
  await navigation(page).getByRole('button', { name, exact: true }).click();
}

async function focus(page, rowId, startProp, endProp = startProp) {
  await grid(page).evaluate(
    async (element, { rowId, startProp, endProp }) => {
      const rows = await element.getSource();
      const store = await element.getColumnStore('rgCol');
      const source = store.get('source');
      const columns = store.get('items').map((index) => source[index]);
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
    const review = page.getByRole('button', { name: /^[0-9]+ to review$/ });
    await review.click();
    await page.getByRole('dialog', { name: /^[0-9]+ to review$/ }).waitFor();
    await shot('variance-review');
    await review.click();
    const exportMenu = menu(page, 'Export');
    await exportMenu.click();
    await page.getByRole('dialog', { name: 'Export' }).waitFor();
    await shot('export');
    if (theme === 'light') {
      const pending = page.waitForEvent('download');
      await page
        .getByRole('button', { name: 'Financial workbook (.xlsx)' })
        .click();
      await (
        await pending
      ).saveAs(resolve(directory, 'Meridian-financial-reporting.xlsx'));
    }
    await exportMenu.click();
    await focus(page, 'advertising', 'q2:actual');
    await page.getByRole('button', { name: 'Inspect value' }).click();
    await page
      .getByRole('complementary', { name: 'Financial value details' })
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
    await page
      .getByRole('button', { name: 'Close chart', exact: true })
      .click();
    await focus(page, 'ebitda', 'q2:variance');
    await menu(page, 'Variance bridge').click();
    const varianceBridge = heading(page, 'Variance bridge');
    await varianceBridge.locator('.fr-chart-canvas svg').first().waitFor();
    await shot('variance-bridge');
    await varianceBridge.getByRole('button', { name: 'Close bridge' }).click();
    await tab(page, 'Balance Sheet');
    await heading(page, 'Balance Sheet').waitFor();
    await page.getByText('Reconciled', { exact: true }).waitFor();
    await shot('balance-sheet');
    await tab(page, 'Cash Flow');
    await heading(page, 'Cash Flow').waitFor();
    await page.getByText('Reconciled', { exact: true }).waitFor();
    await shot('cash-flow');
    await menu(page, 'Cash bridge').click();
    const cashBridge = heading(page, 'Cash bridge');
    await cashBridge.locator('.fr-chart-canvas svg').first().waitFor();
    await shot('cash-bridge');
    await cashBridge.getByRole('button', { name: 'Close bridge' }).click();
    await tab(page, 'Budget & Forecast');
    await menu(page, 'Adjust').click();
    await page.getByRole('button', { name: '+15%', exact: true }).click();
    await page.getByRole('button', { name: 'Undo', exact: true }).waitFor();
    await shot('forecast-edit');
    await tab(page, 'Pivot Analysis');
    await selectDropdown(dropdown(page, 'Layout'), 'Profitability by Product');
    await page
      .getByRole('region', { name: 'Pivot analysis' })
      .getByText('Grand Total Gross margin', { exact: true })
      .first()
      .waitFor();
    const pivotChart = heading(page, 'Linked Pivot chart');
    const plot = pivotChart.locator('.fr-chart-canvas svg').first();
    await plot
      .getByRole('button', { name: /Gross profit/ })
      .first()
      .waitFor();
    await shot('pivot-profitability');
    await pivotChart.getByRole('radio', { name: 'Ratios' }).click();
    await plot
      .getByRole('button', { name: /Gross margin/ })
      .first()
      .waitFor();
    await shot('pivot-margin');
    await tab(page, 'General Ledger');
    const ledger = heading(page, 'General ledger');
    await ledgerDataset(ledger, '1,000,000 postings').click();
    await ledger.getByRole('status').getByText('1,000,000 postings').waitFor();
    await jumpLedgerPosting(ledger, '999950');
    await page.getByText('JE-016736-99', { exact: true }).first().waitFor();
    await shot('million-postings');
    await tab(page, 'Period close');
    await heading(page, 'Period close plan')
      .getByRole('progressbar', { name: 'Close checklist completion' })
      .waitFor();
    await shot('period-close');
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
  await collapse.click();
  await enterprise.waitFor({ state: 'detached' });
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
      await selectDropdown(
        dropdown(page, 'Expand period into months'),
        'Q2 2026 months',
      );
      await monthHeader.waitFor();
    },
    async () => {
      await selectDropdown(
        dropdown(page, 'Expand period into months'),
        'Period groups',
      );
      await monthHeader.waitFor({ state: 'detached' });
    },
  );
  const filters = menu(page, 'Filters');
  const region = dropdown(page, 'Region');
  await filters.click();
  await measure(
    'filter statements to European entities',
    async () => {
      await selectDropdown(region, 'Europe');
      await page.locator('.fr-status').getByText('3 legal entities').waitFor();
    },
    async () => {
      await selectDropdown(region, 'All regions');
      await page.locator('.fr-status').getByText('4 legal entities').waitFor();
    },
  );
  await filters.click();
  await selectDropdown(dropdown(page, 'Reporting period'), 'Monthly');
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
  await selectDropdown(dropdown(page, 'Reporting period'), 'Quarterly');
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
  const exports = menu(page, 'Export');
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
  const adjust = menu(page, 'Adjust');
  const apply = page.getByRole('button', { name: '+15%', exact: true });
  const undo = page.getByRole('button', { name: 'Undo', exact: true });
  await measure(
    'apply 15% forecast increase',
    async () => {
      await adjust.click();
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
  const layout = dropdown(page, 'Layout');
  const pivot = page.getByRole('region', { name: 'Pivot analysis' });
  const margin = pivot
    .getByText('Grand Total Gross margin', { exact: true })
    .first();
  await measure(
    'pivot profitability layout',
    async () => {
      await selectDropdown(layout, 'Profitability by Product');
      await margin.waitFor();
    },
    async () => {
      await selectDropdown(layout, 'Revenue by Region');
      await margin.waitFor({ state: 'detached' });
    },
  );
  await tab(page, 'General Ledger');
  const ledger = heading(page, 'General ledger');
  const firstRemote = page
    .locator('.financial-ledger revo-grid revogr-data .rgCell')
    .filter({ hasText: /^JE-/ })
    .first();
  const firstBook = ledger.getByText('6,688 postings', { exact: true });
  const millionStatus = ledger
    .getByRole('status')
    .getByText('1,000,000 postings');
  await firstBook.waitFor();
  await measure(
    'load first million-posting window',
    async () => {
      await ledgerDataset(ledger, '1,000,000 postings').click();
      await millionStatus.waitFor();
      await firstRemote.waitFor();
    },
    async () => {
      await ledgerDataset(ledger, 'Reconciled books').click();
      await firstBook.waitFor();
    },
    10,
  );
  await ledgerDataset(ledger, '1,000,000 postings').click();
  await millionStatus.waitFor();
  await firstRemote.waitFor();
  const distant = ledger.getByText('JE-016736-99', { exact: true }).first();
  await measure(
    'jump to posting 999950 with the million-posting projection',
    async () => {
      await jumpLedgerPosting(ledger, '999950');
      await distant.waitFor();
    },
    async () => {
      await jumpLedgerPosting(ledger, '1');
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
