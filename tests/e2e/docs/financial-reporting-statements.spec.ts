import { expect, test, type Page } from '@playwright/test';
import { readSheet } from 'read-excel-file/node';
import type {} from '@revolist/revogrid';
import {
  createFinancialModel,
  formatValue,
  makePeriods,
} from '../../../.vitepress/theme/components/financial-reporting/finance/index';

const appPath = '/demo/financial-reporting-app';
const navigation = (page: Page) =>
  page.getByRole('navigation', { name: 'Financial reports' });
const statement = (page: Page) => page.locator('.fr-statement');
const grid = (page: Page) => statement(page).locator('revo-grid');
const option = (page: Page, name: string) =>
  page.getByRole('combobox', { name, exact: true });
const model = createFinancialModel();
const periods = makePeriods('quarterly', 2026);
const q2 = periods.find((period) => period.id === 'q2')!;

async function open(page: Page, report?: string) {
  await page.route('**/cdn-cookieyes.com/**', (route) => route.abort());
  await page.goto(report ? `${appPath}?report=${report}` : appPath);
  await expect(
    grid(page).getByRole('columnheader', { name: 'Account', exact: true }),
  ).toBeVisible();
}

async function selectCell(
  page: Page,
  id: string,
  prop: string,
  endProp = prop,
) {
  await grid(page).evaluate(
    async (node, { id, prop, endProp }) => {
      const element = node as HTMLRevoGridElement;
      const rows = await element.getSource();
      const columns = (await element.getColumns()).filter(
        (column) => !column.pin,
      );
      const y = rows.findIndex((row) => row.id === id);
      const x = columns.findIndex((column) => column.prop === prop);
      const x1 = columns.findIndex((column) => column.prop === endProp);
      if (y < 0 || x < 0 || x1 < 0)
        throw new Error(`Missing requested cell ${id}/${prop}/${endProp}`);
      await element.scrollToRow(y);
      await element.scrollToColumnProp(prop);
      await element.setCellsFocus({ x, y }, { x: x1, y });
    },
    { id, prop, endProp },
  );
}

async function inspect(page: Page, id: string, prop: string) {
  await selectCell(page, id, prop);
  await page.getByRole('button', { name: 'Inspect value' }).click();
  return page.getByRole('complementary', { name: 'Financial value details' });
}

test('income statement opens with period groups and ordered hierarchy', async ({
  page,
}) => {
  await open(page);
  await expect(
    navigation(page).getByRole('link', { name: 'Profit & Loss' }),
  ).toHaveAttribute('aria-current', 'page');
  for (const name of ['Q1 2026', 'Q2 2026', 'YTD 2026', 'FY 2026']) {
    await expect(
      grid(page).getByRole('columnheader', { name, exact: true }),
    ).toBeVisible();
  }
  await expect(
    page.getByRole('region', { name: 'Report highlights' }),
  ).toContainText('73.15%');
  await expect(
    grid(page).getByRole('button', { name: 'Expand Product Revenue' }),
  ).toBeVisible();
  await grid(page)
    .getByRole('button', { name: 'Expand Product Revenue' })
    .click();
  await expect(
    grid(page).getByRole('gridcell', { name: 'Enterprise Subscriptions' }),
  ).toBeVisible();
  await grid(page)
    .getByRole('button', { name: 'Collapse Product Revenue' })
    .click();
  await expect(
    grid(page).getByRole('gridcell', { name: 'Enterprise Subscriptions' }),
  ).toHaveCount(0);
});

test('quarterly advertising actual reconciles to filtered postings and a complete journal', async ({
  page,
}) => {
  await open(page);
  await grid(page)
    .getByRole('button', { name: 'Expand Sales & Marketing' })
    .click();
  const panel = await inspect(page, 'advertising', 'q2:actual');
  const drillRows = model.drill('advertising', q2).rows;
  const total = drillRows.reduce((sum, row) => sum + row.reportingAmount, 0);
  await expect(
    panel.getByRole('heading', { name: 'Advertising' }),
  ).toBeVisible();
  await expect(panel.getByRole('status')).toContainText(
    formatValue(total, { currency: 'USD', decimals: 2 }),
  );
  const first = drillRows[0];
  const vendor = panel.getByRole('textbox', {
    name: 'Vendor, reference or journal',
  });
  await vendor.fill('never-present-company');
  await expect(panel.getByText('No postings match this filter.')).toBeVisible();
  await vendor.fill(first.counterparty);
  await expect(panel.getByRole('status')).toContainText('Filtered movement');
  await panel.getByRole('button', { name: first.journalId }).first().click();
  await expect(panel.getByRole('status')).toContainText('2 posting lines');
  await panel.getByRole('button', { name: 'Back to transactions' }).click();
  await expect(vendor).toHaveValue(first.counterparty);
  await panel.press('Escape');
  await expect(panel).toHaveCount(0);
  await expect(
    grid(page).getByRole('button', { name: 'Collapse Sales & Marketing' }),
  ).toHaveAttribute('aria-expanded', 'true');
});

test('variance drill retains actual and budget and calculated ratio exposes inputs', async ({
  page,
}) => {
  await open(page);
  let panel = await inspect(page, 'revenue', 'q2:variance');
  await expect(panel.getByRole('button', { name: /^Actual/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  const journal = model.drill('revenue', q2).rows[0].journalId;
  await panel
    .getByRole('button', { name: journal, exact: true })
    .first()
    .click();
  await expect(panel.getByRole('status')).toContainText('2 posting lines');
  await panel.getByRole('button', { name: /^Budget/ }).click();
  await expect(panel.locator('revo-grid')).toHaveCount(0);
  await expect(
    panel.getByRole('heading', { name: 'Calculation breakdown' }),
  ).toBeVisible();
  await panel.getByRole('button', { name: /^Actual/ }).click();
  await expect(panel.getByRole('status')).toContainText('postings');
  await expect(
    panel.getByRole('button', { name: 'Back to transactions' }),
  ).toHaveCount(0);
  await panel.getByRole('button', { name: 'Close details' }).click();
  panel = await inspect(page, 'gross-margin', 'q2:actual');
  await expect(panel.getByText('Gross Profit', { exact: true })).toBeVisible();
  await expect(panel.getByText('Revenue', { exact: true })).toBeVisible();
  await expect(panel.locator('.fr-inspector-value')).toContainText('%');
});

test('period expansion and currency scope survive report navigation and reload', async ({
  page,
}) => {
  await open(page);
  await option(page, 'Expand period into months').selectOption('q2');
  await expect(
    grid(page).getByRole('columnheader', { name: 'Apr 2026' }),
  ).toBeVisible();
  await expect(
    grid(page).getByRole('columnheader', { name: 'Jun 2026' }),
  ).toBeVisible();
  await option(page, 'Reporting currency').selectOption('GBP');
  await option(page, 'Fiscal year').selectOption('2025');
  await navigation(page).getByRole('link', { name: 'Balance Sheet' }).click();
  await expect(page).toHaveURL(/report=balance-sheet/);
  await expect(option(page, 'Reporting currency')).toHaveValue('GBP');
  await expect(option(page, 'Fiscal year')).toHaveValue('2025');
  await page.reload();
  await expect(
    statement(page).getByRole('heading', { name: 'Balance Sheet' }),
  ).toBeVisible();
  await expect(option(page, 'Reporting currency')).toHaveValue('GBP');
  await expect(option(page, 'Fiscal year')).toHaveValue('2025');
});

test('a saved view restores filter, currency and period together', async ({
  page,
}) => {
  await open(page);
  await page
    .locator('summary')
    .filter({ hasText: /^Saved views/ })
    .click();
  await page.getByRole('button', { name: 'European Operations' }).click();
  await expect(option(page, 'Reporting currency')).toHaveValue('EUR');
  await expect(page.getByLabel('Active filters')).toContainText('Europe');
  await option(page, 'Reporting period').selectOption('monthly');
  await page
    .getByRole('textbox', { name: 'Name this view' })
    .fill('Europe close');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.getByRole('button', { name: 'Reset report' }).click();
  await expect(option(page, 'Reporting currency')).toHaveValue('USD');
  await page.getByRole('button', { name: 'Europe close' }).click();
  await expect(option(page, 'Reporting period')).toHaveValue('monthly');
  await expect(option(page, 'Reporting currency')).toHaveValue('EUR');
  await expect(page.getByLabel('Active filters')).toContainText('Europe');
});

test('balance sheet opening and movement reconcile and cash flow shows selected calculation', async ({
  page,
}) => {
  await open(page, 'balance-sheet');
  const cashId = 'cash';
  const detail = model.drill(cashId, q2, {}, 'actual', 'balance-sheet');
  expect(
    detail.opening! +
      detail.rows.reduce((sum, row) => sum + row.reportingAmount, 0),
  ).toBe(detail.total);
  let panel = await inspect(page, cashId, 'q2:actual');
  await expect(panel.getByText(/Opening balance/)).toContainText(
    formatValue(detail.opening, { currency: 'USD', decimals: 2 }),
  );
  await navigation(page).getByRole('link', { name: 'Cash Flow' }).click();
  panel = await inspect(page, 'closing-cash', 'q2:actual');
  await expect(
    panel.getByRole('heading', { name: 'Calculation breakdown' }),
  ).toBeVisible();
  await expect(
    panel.getByText('Opening Cash Balance', { exact: true }),
  ).toBeVisible();
  await expect(panel.locator('.fr-inspector-value')).toContainText(
    formatValue(detail.total, { currency: 'USD', decimals: 2 }),
  );
});

test('selection opens an integrated chart and updates the chart type', async ({
  page,
}) => {
  await open(page);
  await selectCell(page, 'revenue', 'q2:actual', 'q2:comparison');
  await page.getByRole('button', { name: 'Chart', exact: true }).click();
  const chart = page.getByRole('region', { name: 'Selection chart' });
  await expect(chart).toBeVisible();
  await expect(chart.getByText('Loading chart…')).toHaveCount(0);
  await expect(
    chart.getByText('Chart could not load for this selection.'),
  ).toHaveCount(0);
  await expect(chart.locator('svg,canvas').first()).toBeVisible();
  await expect(chart.getByText('No data in this range.')).toHaveCount(0);
  await expect(
    chart.getByText('Revenue', { exact: true }).first(),
  ).toBeVisible();
  await option(page, 'Chart type').selectOption('line');
  await expect(chart.getByText('Loading chart…')).toHaveCount(0);
  await expect(chart.locator('svg,canvas').first()).toBeVisible();
});

const expectedEuroRevenue =
  model
    .report('profit-loss', periods, { currency: 'EUR' })
    .find((row) => row.id === 'revenue')!.cells.q1.actual! / 100;

async function openEuroExports(page: Page) {
  await open(page);
  await option(page, 'Reporting currency').selectOption('EUR');
  await option(page, 'Display scale').selectOption('thousands');
  await statement(page)
    .locator('summary')
    .filter({ hasText: 'Export' })
    .click();
}

test('native statement XLSX preserves unscaled values as numbers', async ({
  page,
}) => {
  await openEuroExports(page);
  const [current] = await Promise.all([
    page.waitForEvent('download', { timeout: 12_000 }),
    page.getByRole('button', { name: 'Visible statement (.xlsx)' }).click(),
  ]);
  const gridSheet = await readSheet((await current.path())!);
  expect(gridSheet.find((row) => row[0] === 'Revenue')?.[1]).toBe(
    expectedEuroRevenue,
  );
});

test('financial workbook includes five worksheets with numeric amounts', async ({
  page,
}) => {
  await openEuroExports(page);
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Financial workbook (.xlsx)' }).click(),
  ]);
  const path = (await file.path())!;
  const [profit, balance, cash, comparison, details] = await Promise.all(
    [
      'Profit & Loss',
      'Balance Sheet',
      'Cash Flow',
      'Budget Comparison',
      'Supporting Details',
    ].map((name) => readSheet(path, name)),
  );
  expect(profit.find((row) => row[0] === 'Revenue')?.[1]).toBe(
    expectedEuroRevenue,
  );
  expect(balance.some((row) => row[0] === 'Total Assets')).toBe(true);
  expect(
    typeof cash.find((row) => row[0] === 'Closing Cash Balance')?.[1],
  ).toBe('number');
  expect(comparison.find((row) => row[0] === 'Revenue')?.[1]).toBe(
    expectedEuroRevenue,
  );
  expect(details[0]).toContain('Reporting amount (EUR)');
  expect(typeof details[1][9]).toBe('number');
});

test('local currency becomes available only for one entity and resets on consolidation', async ({
  page,
}) => {
  await open(page);
  const currency = option(page, 'Reporting currency');
  await expect(
    currency.getByRole('option', { name: 'Local' }),
  ).toHaveJSProperty('disabled', true);
  await page
    .locator('.fr-toolbar summary')
    .filter({ hasText: 'Filters' })
    .click();
  await page.getByRole('checkbox', { name: 'Meridian UK Ltd.' }).check();
  await currency.selectOption('local');
  await expect(statement(page)).toContainText('GBP · millions');
  await page.getByRole('checkbox', { name: 'Meridian DACH GmbH' }).check();
  await expect(currency).toHaveValue('USD');
  await expect(
    currency.getByRole('option', { name: 'Local' }),
  ).toHaveJSProperty('disabled', true);
});

test('account search reveals matches and preserves financial ancestors', async ({
  page,
}) => {
  await open(page);
  await page
    .locator('.fr-toolbar summary')
    .filter({ hasText: 'Filters' })
    .click();
  const search = page.getByRole('textbox', { name: 'Find account' });
  await search.fill('Advertising');
  await expect(
    grid(page).getByRole('gridcell', { name: 'Advertising', exact: true }),
  ).toBeVisible();
  await expect(
    grid(page).getByRole('button', { name: 'Collapse Sales & Marketing' }),
  ).toBeVisible();
  await expect(
    grid(page).getByRole('button', { name: 'Collapse Operating Expenses' }),
  ).toBeVisible();
  await search.fill('nonexistent account');
  await expect(statement(page).getByRole('status')).toHaveText(
    'No accounts match your search.',
  );
  await search.clear();
  await expect(
    grid(page).getByRole('button', { name: 'Expand Product Revenue' }),
  ).toBeVisible();
});

for (const viewport of [
  { width: 1280, height: 720 },
  { width: 390, height: 844 },
]) {
  test(`dark statement remains navigable at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(() =>
      localStorage.setItem('vitepress-theme-appearance', 'dark'),
    );
    await open(page);
    await expect(page.locator('html')).toHaveClass(/dark/);
    const bounds = await grid(page).boundingBox();
    expect(bounds?.width).toBeLessThanOrEqual(viewport.width);
    expect(bounds?.height).toBeGreaterThan(220);
    await navigation(page).getByRole('link', { name: 'Cash Flow' }).click();
    await expect(
      statement(page).getByRole('heading', { name: 'Cash Flow' }),
    ).toBeVisible();
  });
}
