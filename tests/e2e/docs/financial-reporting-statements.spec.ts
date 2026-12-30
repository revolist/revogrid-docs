import {
  dropdown,
  menu,
  selectDropdown,
  withDisplay,
  withReportPopover,
} from './financial-reporting-ui';
import { expect, test, type Page } from '@playwright/test';
import { assertFinancialWorkbookReconciles } from './financial-reporting-export-assertions';
import { readSheet } from 'read-excel-file/node';
import ExcelJS from 'exceljs';
import type {} from '@revolist/revogrid';
import {
  createFinancialModel,
  formatValue,
  makePeriods,
} from '../../../.vitepress/theme/components/financial-reporting/finance/index';

const appPath = '/demo/financial-reporting';
const navigation = (page: Page) =>
  page.getByRole('navigation', { name: 'Financial reports' });
const statement = (page: Page) => page.locator('.fr-statement');
const grid = (page: Page) => statement(page).locator('revo-grid');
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
  endId = id,
) {
  await grid(page).evaluate(
    async (node, { id, prop, endProp, endId }) => {
      const element = node as HTMLRevoGridElement;
      const rows = await element.getSource();
      const store = await element.getColumnStore('rgCol');
      const source = store.get('source');
      const columns = store.get('items').map((index) => source[index]);
      const y = rows.findIndex((row) => row.id === id);
      const x = columns.findIndex((column) => column.prop === prop);
      const x1 = columns.findIndex((column) => column.prop === endProp);
      const y1 = rows.findIndex((row) => row.id === endId);
      if (y < 0 || x < 0 || x1 < 0 || y1 < 0)
        throw new Error(`Missing requested cell ${id}/${prop}/${endProp}`);
      await element.scrollToRow(y);
      await element.scrollToColumnProp(prop);
      await element.setCellsFocus({ x, y }, { x: x1, y: y1 });
    },
    { id, prop, endProp, endId },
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
    navigation(page).getByRole('button', { name: 'Profit & Loss' }),
  ).toHaveAttribute('aria-pressed', 'true');
  for (const name of ['Q1 2026', 'Q2 2026', 'YTD 2026', 'FY 2026']) {
    await expect(
      grid(page).getByRole('columnheader', { name, exact: true }),
    ).toBeVisible();
  }
  await expect(
    page.getByRole('region', { name: 'Report highlights' }),
  ).toContainText('73.2%');
  const subscriptions = grid(page).getByRole('gridcell', {
    name: 'Enterprise Subscriptions',
  });
  await expect(subscriptions).toBeVisible();
  await grid(page)
    .getByRole('button', { name: 'Collapse Product Revenue' })
    .click();
  await expect(subscriptions).toHaveCount(0);
  await grid(page)
    .getByRole('button', { name: 'Expand Product Revenue' })
    .click();
  await expect(subscriptions).toBeVisible();
});

test('Profit & Loss recycles rows and columns while keeping accounts aligned', async ({
  page,
}) => {
  await open(page, 'profit-loss');
  const sheet = grid(page);
  const revenue = sheet.getByText('Revenue', { exact: true });
  const margin = sheet.getByRole('gridcell', { name: 'Net Margin %' });
  await expect(revenue).toBeInViewport();
  await expect(margin).toHaveCount(0);

  await sheet.locator('.fr-number-cell').first().hover();
  await page.mouse.wheel(0, 1000);
  await expect(margin).toBeInViewport();
  await expect(revenue).toHaveCount(0);
  const row = await margin.getAttribute('data-rgrow');
  const value = sheet.locator(
    `.fr-number-cell[data-rgrow="${row}"][data-rgcol="0"]`,
  );
  await expect(value).toBeInViewport();
  const accountTop = await margin.evaluate(
    (el) => el.getBoundingClientRect().top,
  );
  expect(await value.evaluate((el) => el.getBoundingClientRect().top)).toBe(
    accountTop,
  );

  await page.mouse.wheel(0, -1000);
  await expect(revenue).toBeInViewport();
  await selectDropdown(dropdown(page, 'Reporting period'), 'Monthly');
  const january = sheet.locator(
    '.fr-number-cell[data-rgrow="0"][data-rgcol="0"]',
  );
  const december = sheet.locator(
    '.fr-number-cell[data-rgrow="0"][data-rgcol="47"]',
  );
  await expect(january).toBeInViewport();
  await expect(december).toHaveCount(0);
  await january.hover();
  await page.mouse.wheel(5000, 0);
  await expect(december).toBeInViewport();
  await expect(january).toHaveCount(0);
  await expect(revenue).toBeInViewport();
  await page.mouse.wheel(-5000, 0);
  await expect(january).toBeInViewport();
});

test('the variance bridge follows the selected subtotal and displays exact bridge values', async ({
  page,
}) => {
  await open(page);
  await selectCell(page, 'ebitda', 'q2:actual');
  await page
    .getByRole('button', { name: 'Variance bridge', exact: true })
    .click();
  const bridge = page.getByRole('region', { name: 'Variance bridge' });
  const totals = bridge.getByRole('complementary', { name: 'Bridge totals' });
  await expect(bridge).toContainText('EBITDA · Q2 2026');
  await expect(totals).toContainText('Budget');
  await expect(totals).toContainText('Actual');
  await expect(totals).toContainText('Difference');
  const ebitda = model
    .report('profit-loss', [q2])
    .find(({ id }) => id === 'ebitda')!.cells.q2;
  for (const value of [ebitda.comparison, ebitda.actual, ebitda.variance]) {
    await expect(totals).toContainText(
      formatValue(value, { currency: 'USD', decimals: 2 }),
    );
  }
  await expect(bridge.locator('.fr-chart-canvas svg').first()).toBeVisible();

  await selectCell(page, 'net-income', 'q2:actual');
  await expect(bridge).toContainText('Net Income · Q2 2026');
  await expect(bridge.locator('.fr-chart-canvas svg').first()).toBeVisible();
  await expect(bridge.getByRole('status')).toHaveCount(0);
});

test('quarterly advertising actual reconciles to filtered postings and a complete journal', async ({
  page,
}) => {
  await open(page);
  const panel = await inspect(page, 'advertising', 'q2:actual');
  const drillRows = model.drill('advertising', q2).rows;
  const total = drillRows.reduce((sum, row) => sum + row.reportingAmount, 0);
  await expect(
    panel.getByRole('heading', { name: 'Advertising' }),
  ).toBeVisible();
  await expect(panel.getByRole('status')).toContainText(
    formatValue(total, { currency: 'USD', decimals: 2 }),
  );
  const breakdown = panel.getByRole('region', { name: 'Posting breakdown' });
  await expect(breakdown.locator('.fr-drill-group-amount').first()).toHaveCSS(
    'font-weight',
    '400',
  );
  const resize = panel.getByRole('separator', {
    name: 'Resize posting breakdown',
  });
  const originalWidth = (await breakdown.boundingBox())!.width;
  await resize.press('ArrowRight');
  await expect
    .poll(async () => (await breakdown.boundingBox())?.width)
    .toBeGreaterThan(originalWidth);
  const first = drillRows[0];
  const vendor = panel.getByRole('textbox', {
    name: 'Vendor, reference or journal',
  });
  await vendor.fill('never-present-company');
  await expect(panel.getByText('No postings match this filter.')).toBeVisible();
  await vendor.fill(first.counterparty);
  await expect(panel.getByRole('status')).toContainText('Filtered movement');
  const postings = panel.locator('revo-grid');
  const postingFilter = await postings.evaluate(
    async (element: HTMLRevoGridElement) =>
      (await element.getSource()).map((entry) => entry.id),
  );
  await panel.getByRole('button', { name: first.journalId }).first().click();
  await expect(panel.getByRole('status')).toContainText('2 posting lines');
  const entry = panel.getByRole('region', { name: 'Selected journal' });
  await expect(entry).toContainText('Debits equal credits');
  await expect(entry).toContainText(first.reference);
  expect(
    await postings.evaluate(async (element: HTMLRevoGridElement) =>
      (await element.getSource()).map((entry) => entry.id),
    ),
  ).toEqual(postingFilter);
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
  const drivers = panel.getByRole('region', { name: 'What drives it' });
  await expect(drivers.getByRole('button').first()).toBeVisible();
  const trend = panel.getByRole('region', { name: 'Monthly comparison trend' });
  await expect(trend.getByRole('heading')).toContainText(
    'Jul 2025 to Jun 2026',
  );
  await expect(
    trend.locator('[data-pivot-chart-combination-mark="column"]'),
  ).toHaveCount(12);
  await expect(
    trend.locator('[data-pivot-chart-combination-line]'),
  ).toHaveAttribute('stroke-dasharray', /\d/);
  await expect(panel.locator('.fr-drill-grid')).toHaveCSS(
    'min-height',
    '250px',
  );
  const equation = panel.getByRole('group', { name: 'Calculation equation' });
  await expect(
    equation.getByRole('button', { name: /^Actual/ }),
  ).toHaveAttribute('aria-pressed', 'true');
  const journal = model.drill('revenue', q2).rows[0].journalId;
  await panel
    .getByRole('button', { name: journal, exact: true })
    .first()
    .click();
  await expect(panel.getByRole('status')).toContainText('2 posting lines');
  await equation.getByRole('button', { name: /^Budget/ }).click();
  await expect(panel.locator('revo-grid')).toHaveCount(0);
  await expect(
    panel.getByRole('heading', { name: 'Calculation breakdown' }),
  ).toBeVisible();
  await equation.getByRole('button', { name: /^Actual/ }).click();
  await expect(panel.getByRole('status')).toContainText('postings');
  await expect(
    panel.getByRole('button', { name: 'Back to transactions' }),
  ).toHaveCount(0);
  await panel.getByRole('button', { name: 'Close details' }).click();
  panel = await inspect(page, 'gross-margin', 'q2:actual');
  await expect(panel.getByText('Gross Profit', { exact: true })).toBeVisible();
  await expect(panel.getByText('Revenue', { exact: true })).toBeVisible();
  await expect(panel.locator('.fr-inspector-value')).toContainText('%');
  await panel.getByRole('button', { name: /^Gross Profit/ }).click();
  await expect(
    panel.getByRole('heading', { name: 'Gross Profit' }),
  ).toBeVisible();
  await expect(panel.getByText('−', { exact: true })).toBeVisible();
  await panel
    .getByRole('button', { name: /^Cost of Revenue/ })
    .first()
    .click();
  await expect(
    panel.getByRole('heading', { name: 'Cost of Revenue' }),
  ).toBeVisible();
  await equation.getByRole('button', { name: /^Cloud Infrastructure/ }).click();
  await expect(
    panel.getByRole('heading', { name: 'Cloud Infrastructure' }),
  ).toBeVisible();
  await panel
    .getByRole('navigation', { name: 'Path to this value' })
    .getByRole('button', { name: 'Cost of Revenue', exact: true })
    .click();
  await expect(
    panel.getByRole('heading', { name: 'Cost of Revenue' }),
  ).toBeVisible();
});

test('filter and comparison changes clear journals outside the refreshed drill scope', async ({
  page,
}) => {
  await open(page);
  const comparison = dropdown(page, 'Compare against');
  await selectDropdown(comparison, 'Prior year');
  const panel = await inspect(page, 'advertising', 'q2:comparison');
  const previousRows = model.drill(
    'advertising',
    q2,
    { comparison: 'previous-year' },
    'comparison',
  ).rows;
  const previous = previousRows[0];
  const other = previousRows.find(
    ({ journalId }) => journalId !== previous.journalId,
  )!;
  await panel.getByRole('button', { name: previous.journalId }).first().click();
  const selected = panel.getByRole('region', { name: 'Selected journal' });
  await expect(selected).toContainText(previous.journalId);
  const filter = panel.getByRole('textbox', {
    name: 'Vendor, reference or journal',
  });
  await filter.fill(previous.journalId);
  await expect(selected).toContainText(previous.journalId);
  await filter.fill(other.journalId);
  await expect(
    panel.getByRole('button', { name: other.journalId }).first(),
  ).toBeVisible();
  await expect(selected).toHaveCount(0);
  await filter.clear();
  await panel.getByRole('button', { name: previous.journalId }).first().click();
  await expect(selected).toContainText(previous.journalId);

  await selectDropdown(comparison, 'Prior period');
  await expect
    .poll(() =>
      panel
        .locator('revo-grid')
        .evaluate(async (element: HTMLRevoGridElement) =>
          (await element.getSource()).map((posting) => posting.date),
        ),
    )
    .toEqual(
      model
        .drill(
          'advertising',
          q2,
          { comparison: 'previous-period' },
          'comparison',
        )
        .rows.map((posting) => posting.date),
    );
  await expect(selected).toHaveCount(0);
  await expect(panel.getByRole('status')).toContainText('Statement movement');
});

test('period expansion and currency scope survive report navigation and reload', async ({
  page,
}) => {
  await open(page);
  await selectDropdown(
    dropdown(page, 'Expand period into months'),
    'Q2 2026 months',
  );
  await expect(
    grid(page).getByRole('columnheader', { name: 'Apr 2026' }),
  ).toBeVisible();
  await expect(
    grid(page).getByRole('columnheader', { name: 'Jun 2026' }),
  ).toBeVisible();
  await withDisplay(page, async (option) => option('GBP').click());
  await withReportPopover(page, 'Settings', (dialog) =>
    selectDropdown(dropdown(dialog, 'Fiscal year'), '2025'),
  );
  await navigation(page).getByRole('button', { name: 'Balance Sheet' }).click();
  await expect(page).toHaveURL(/report=balance-sheet/);
  await withDisplay(page, async (option) =>
    expect(option('GBP')).toBeChecked(),
  );
  await withReportPopover(page, 'Settings', (dialog) =>
    expect(dropdown(dialog, 'Fiscal year')).toHaveAttribute(
      'data-value',
      '2025',
    ),
  );
  await page.reload();
  await expect(
    statement(page).getByRole('heading', { name: 'Cash and Cash Equivalents' }),
  ).toBeVisible();
  await withDisplay(page, async (option) =>
    expect(option('GBP')).toBeChecked(),
  );
  await withReportPopover(page, 'Settings', (dialog) =>
    expect(dropdown(dialog, 'Fiscal year')).toHaveAttribute(
      'data-value',
      '2025',
    ),
  );
});

test('a saved view restores filter, currency and period together', async ({
  page,
}) => {
  await open(page);
  const views = menu(page, 'Saved views');
  await expect(views).toHaveText('CFO Monthly Review');
  await views.click();
  const dialog = page.getByRole('dialog', { name: 'Saved views' });
  const european = dialog.getByRole('button', { name: 'European Operations' });
  await expect(european).toHaveAccessibleDescription(
    'UK, Germany, France, in euros',
  );
  await european.click();
  await expect(views).toHaveText('European Operations');
  await expect(views).toBeFocused();
  await expect(dropdown(page, 'Compare against')).toHaveAttribute(
    'data-value',
    'previous-year',
  );
  await withDisplay(page, async (option) =>
    expect(option('EUR')).toBeChecked(),
  );
  await expect(page.getByLabel('Active filters')).toContainText('Europe');
  await selectDropdown(dropdown(page, 'Reporting period'), 'Monthly');
  await views.click();
  await expect(european).toHaveAttribute('aria-pressed', 'true');
  await dialog.getByRole('button', { name: 'Save current view' }).click();
  await expect(
    dialog.getByRole('textbox', { name: 'Name this view' }),
  ).toBeFocused();
  await dialog
    .getByRole('textbox', { name: 'Name this view' })
    .fill('European Operations');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(dialog.getByRole('status')).toHaveText(
    'Use a name different from the preset names.',
  );
  await page
    .getByRole('textbox', { name: 'Name this view' })
    .fill('Europe close');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(views).toHaveText('Europe close');
  await expect(views).toBeFocused();
  await views.click();
  await dialog.getByRole('button', { name: 'Reset report' }).click();
  await withDisplay(page, async (option) =>
    expect(option('USD')).toBeChecked(),
  );
  await views.click();
  await dialog.getByRole('button', { name: 'Europe close' }).click();
  await expect(dropdown(page, 'Reporting period')).toHaveAttribute(
    'data-value',
    'monthly',
  );
  await withDisplay(page, async (option) =>
    expect(option('EUR')).toBeChecked(),
  );
  await expect(page.getByLabel('Active filters')).toContainText('Europe');
  await page.reload();
  await expect(views).toHaveText('Europe close');
});

test('built-in views restore their report layout and comparison', async ({
  page,
}) => {
  await open(page, 'balance-sheet');
  const views = menu(page, 'Saved views');
  const dialog = page.getByRole('dialog', { name: 'Saved views' });
  async function apply(name: string) {
    await views.click();
    await dialog.getByRole('button', { name, exact: true }).click();
    await expect(views).toHaveText(name);
  }

  await apply('Executive Summary');
  await expect(page).toHaveURL(/[?&]report=profit-loss/);
  await expect(dropdown(page, 'Reporting period')).toHaveAttribute(
    'data-value',
    'annual',
  );
  await expect(dropdown(page, 'Compare against')).toHaveAttribute(
    'data-value',
    'previous-year',
  );
  await expect(
    grid(page).getByRole('button', { name: 'Expand Revenue' }),
  ).toBeVisible();
  await apply('Budget Variance Analysis');
  await expect(dropdown(page, 'Reporting period')).toHaveAttribute(
    'data-value',
    'monthly',
  );
  await expect(dropdown(page, 'Compare against')).toHaveAttribute(
    'data-value',
    'budget',
  );
  await menu(page, 'Display').click();
  await expect(page.getByRole('radio', { name: 'Heatmap' })).toBeChecked();
  await page.keyboard.press('Escape');
  await apply('Department Performance');
  await expect(
    grid(page).getByRole('button', { name: 'Expand Revenue' }),
  ).toBeVisible();
  await expect(
    grid(page).getByRole('button', { name: 'Collapse Research & Development' }),
  ).toBeVisible();
  await apply('CFO Monthly Review');
  await expect(dropdown(page, 'Reporting period')).toHaveAttribute(
    'data-value',
    'quarterly',
  );
  await expect(
    grid(page).getByRole('button', { name: 'Collapse Revenue' }),
  ).toBeVisible();
});

test('pre-existing saved views reopen with their original report preferences', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'meridian-financial-reporting:v1:views',
      JSON.stringify({
        'Legacy year-end': { mode: 'annual', comparison: 'previous-year' },
      }),
    );
  });
  await open(page);
  const views = menu(page, 'Saved views');
  await views.click();
  await page.getByRole('button', { name: 'Legacy year-end' }).click();
  await expect(views).toHaveText('Legacy year-end');
  await expect(dropdown(page, 'Reporting period')).toHaveAttribute(
    'data-value',
    'annual',
  );
  await expect(dropdown(page, 'Compare against')).toHaveAttribute(
    'data-value',
    'previous-year',
  );
  await page.reload();
  await expect(views).toHaveText('Legacy year-end');
});

test('balance sheet opening and movement reconcile and cash flow shows selected calculation', async ({
  page,
}) => {
  await open(page, 'balance-sheet');
  await expect(dropdown(page, 'Compare against')).toHaveAttribute(
    'data-value',
    'previous-period',
  );
  await expect(
    grid(page).getByRole('columnheader', { name: 'As of 30 Jun 2026' }),
  ).toHaveCount(1);
  await expect(
    grid(page).getByRole('columnheader', { name: 'YTD 2026' }),
  ).toHaveCount(0);
  await expect(
    grid(page)
      .getByRole('columnheader', { name: 'Opening', exact: true })
      .first(),
  ).toBeVisible();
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
  panel = await inspect(page, cashId, 'q2:comparison');
  await expect(
    panel.getByText('Comparison balance As of 31 Mar 2026'),
  ).toBeVisible();
  await expect(panel.locator('.fr-inspector-value')).toContainText(
    formatValue(detail.opening, { currency: 'USD', decimals: 2 }),
  );
  await selectDropdown(dropdown(page, 'Compare against'), 'Prior year');
  await navigation(page).getByRole('button', { name: 'Cash Flow' }).click();
  await expect(dropdown(page, 'Compare against')).toHaveAttribute(
    'data-value',
    'previous-year',
  );
  await selectDropdown(dropdown(page, 'Compare against'), 'Prior period');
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
  await navigation(page).getByRole('button', { name: 'Balance Sheet' }).click();
  await expect(dropdown(page, 'Compare against')).toHaveAttribute(
    'data-value',
    'previous-year',
  );
  await navigation(page).getByRole('button', { name: 'Profit & Loss' }).click();
  await expect(dropdown(page, 'Compare against')).toHaveAttribute(
    'data-value',
    'budget',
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
  const marks = chart.locator('.fr-chart-canvas').locator('svg, canvas');
  await expect(marks.first()).toBeVisible();
  await expect(chart.getByText('No data in this range.')).toHaveCount(0);
  await expect(
    chart.getByText('Revenue', { exact: true }).first(),
  ).toBeVisible();
  const summary = chart.getByRole('complementary', { name: 'Chart selection' });
  await expect(summary).toContainText('Revenue');
  await expect(summary).toContainText('Q2 2026 Actual');
  await expect(summary).toContainText('Q2 2026 Budget');
  await chart.getByRole('radio', { name: 'Lines' }).click();
  await expect(chart.getByRole('radio', { name: 'Lines' })).toBeChecked();
  await expect(chart.getByText('Loading chart…')).toHaveCount(0);
  await expect(marks.first()).toBeVisible();
  await expect(
    chart.getByText('Revenue', { exact: true }).first(),
  ).toBeVisible();
  await selectCell(page, 'ebitda', 'q1:actual');
  await expect(summary).toContainText('EBITDA');
  await expect(summary).toContainText('Q1 2026 Actual');
  await expect(summary).not.toContainText('Q2 2026 Budget');
});

const expectedEuroRevenue =
  model
    .report('profit-loss', periods, { currency: 'EUR' })
    .find((row) => row.id === 'revenue')!.cells.q1.actual! / 100;

async function openEuroExports(page: Page) {
  await open(page);
  await withDisplay(page, async (option) => {
    await option('EUR').click();
    await option('Thousands').click();
  });
  await menu(page, 'Export').click();
}

test('native statement XLSX preserves unscaled values as numbers', async ({
  page,
}) => {
  await openEuroExports(page);
  const [current] = await Promise.all([
    page.waitForEvent('download', { timeout: 12_000 }),
    page.getByRole('button', { name: 'Current report .xlsx' }).click(),
  ]);
  const path = (await current.path())!;
  const gridSheet = await readSheet(path);
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(path);
  expect(
    workbook.getWorksheet('Statement')?.getColumn(2).width,
  ).toBeGreaterThanOrEqual(24);
  expect(gridSheet.find((row) => row[0] === 'Revenue')?.[1]).toBe(
    expectedEuroRevenue,
  );
  expect(gridSheet[0][1]).toBe('Q1 2026');
  expect(gridSheet[1]).not.toContain('Jan 2026');

  await grid(page).getByRole('button', { name: 'Expand Q1 2026' }).click();
  await menu(page, 'Export').click();
  const [expanded] = await Promise.all([
    page.waitForEvent('download', { timeout: 12_000 }),
    page.getByRole('button', { name: 'Current report .xlsx' }).click(),
  ]);
  const expandedSheet = await readSheet((await expanded.path())!);
  expect(expandedSheet[0][1]).toBe('Q1 2026');
  expect(expandedSheet[1].slice(1, 5)).toEqual([
    'Jan 2026',
    'Feb 2026',
    'Mar 2026',
    'Actual',
  ]);
  expect(expandedSheet.find((row) => row[0] === 'Revenue')?.[4]).toBe(
    expectedEuroRevenue,
  );
});

test('financial workbook includes five worksheets with numeric amounts', async ({
  page,
}) => {
  await openEuroExports(page);
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Excel workbook' }).click(),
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
  expect(balance[0]).toContain('As of 30 Jun 2026');
  expect(balance[0]).not.toContain('YTD 2026');
  expect(balance[1]).toEqual(
    expect.arrayContaining(['Closing', 'Opening', 'Change']),
  );
  expect(
    typeof cash.find((row) => row[0] === 'Closing Cash Balance')?.[1],
  ).toBe('number');
  expect(comparison.find((row) => row[0] === 'Revenue')?.[1]).toBe(
    expectedEuroRevenue,
  );
  expect(details[0]).toContain('Reporting amount (EUR)');
  expect(typeof details[1][9]).toBe('number');
  const sourcePostings = model.ledger({ currency: 'EUR' });
  assertFinancialWorkbookReconciles(
    profit,
    balance,
    cash,
    comparison,
    details,
    sourcePostings,
  );
  // A balanced pair can disappear without changing any tested P&L leaf.
  expect(() =>
    assertFinancialWorkbookReconciles(
      profit,
      balance,
      cash,
      comparison,
      [details[0], ...details.slice(3)],
      sourcePostings,
    ),
  ).toThrow('Complete source posting scope');
  // A non-revenue line corrupted in the file must fail the posting oracle.
  const corruptedProfit = profit.map((row) =>
    row[0] === 'Legal' ? [row[0], Number(row[1]) + 0.01, ...row.slice(2)] : row,
  );
  expect(() =>
    assertFinancialWorkbookReconciles(
      corruptedProfit,
      balance,
      cash,
      comparison,
      details,
      sourcePostings,
    ),
  ).toThrow('Q1 2026 Legal');
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(path);
  expect(workbook.worksheets.map((sheet) => sheet.name)).toEqual([
    'Profit & Loss',
    'Balance Sheet',
    'Cash Flow',
    'Budget Comparison',
    'Supporting Details',
  ]);
  const profitSheet = workbook.getWorksheet('Profit & Loss')!;
  for (const sheet of workbook.worksheets.slice(0, 4)) {
    sheet.eachRow((row, rowNumber) => {
      if (rowNumber <= 2) return;
      row.eachCell((cell, column) => {
        if (column === 1 || typeof cell.value !== 'number') return;
        const ratio = String(row.getCell(1).value).endsWith('Margin %');
        const measure = (column - 2) % 4;
        const format = ratio
          ? measure <= 1
            ? '0.00%'
            : '0.00" pp"'
          : measure === 3
            ? '0.00%'
            : '"EUR " #,##0.00';
        expect(cell.numFmt, `${sheet.name} ${cell.address}`).toContain(format);
      });
    });
  }
  expect(profitSheet.getColumn(2).width).toBeGreaterThanOrEqual(24);
  const subscriptionRow =
    profit.findIndex((row) => row[0] === 'Enterprise Subscriptions') + 1;
  expect(subscriptionRow).toBeGreaterThan(2);
  expect(profitSheet.getRow(subscriptionRow).outlineLevel).toBe(2);
  expect(profitSheet.getRow(subscriptionRow).collapsed).toBe(false);
});

test('local currency becomes available only for one entity and resets on consolidation', async ({
  page,
}) => {
  await open(page);
  const disabledLocal = () =>
    withDisplay(page, async (option) => expect(option('Local')).toBeDisabled());
  await disabledLocal();
  await menu(page, 'Filters').click();
  await page.getByRole('checkbox', { name: 'Meridian UK Ltd.' }).check();
  await menu(page, 'Filters').click();
  await withDisplay(page, async (option) => option('Local').click());
  await expect(menu(page, 'Display')).toHaveText('GBP thousands');
  await expect(
    statement(page).locator('.fr-statement-title'),
  ).not.toContainText('thousands');
  await menu(page, 'Filters').click();
  await page.getByRole('checkbox', { name: 'Meridian DACH GmbH' }).check();
  await menu(page, 'Filters').click();
  await withDisplay(page, async (option) =>
    expect(option('USD')).toBeChecked(),
  );
  await expect(menu(page, 'Display')).toHaveText('USD thousands');
  await disabledLocal();
});

test('the account search bar keeps the hierarchy toggle and report actions together', async ({
  page,
}) => {
  await open(page);
  const tools = page.locator('.fr-toolbar .rv-search-action-bar');
  const search = tools.getByRole('searchbox', { name: 'Find account' });
  const collapse = tools.getByRole('button', { name: 'Collapse all accounts' });
  const expand = tools.getByRole('button', { name: 'Expand all accounts' });
  await expect(search).toBeVisible();
  await expand.click();
  await collapse.click();
  await expect(
    grid(page).getByRole('button', { name: 'Expand Revenue', exact: true }),
  ).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(search).toBeVisible();
  for (const action of ['Filters', 'Columns', 'Export']) {
    await expect(menu(tools, action)).toBeVisible();
  }
  await expand.click();
  await expect(
    grid(page).getByRole('button', { name: 'Collapse Revenue', exact: true }),
  ).toBeVisible();
});

test('account search reveals matches and preserves financial ancestors', async ({
  page,
}) => {
  await open(page);
  const search = page.getByRole('searchbox', { name: 'Find account' });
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
    grid(page).getByRole('button', { name: 'Collapse Product Revenue' }),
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
    await navigation(page).getByRole('button', { name: 'Cash Flow' }).click();
    await expect(
      statement(page).getByRole('heading', { name: 'Operating Activities' }),
    ).toBeVisible();
  });
}

test('closing a period expansion returns the inspector to a visible quarter', async ({
  page,
}) => {
  await open(page);
  await grid(page)
    .getByRole('button', { name: 'Expand Q2 2026', exact: true })
    .click();
  await selectCell(page, 'gross-margin', '2026-04:actual');
  await expect(statement(page).locator('.fr-statement-title')).toContainText(
    'Apr 2026',
  );
  await selectDropdown(
    dropdown(page, 'Expand period into months'),
    'Period groups',
  );
  await page.getByRole('button', { name: 'Inspect value' }).click();
  const panel = page.getByRole('complementary', {
    name: 'Financial value details',
  });
  await expect(
    panel.getByRole('heading', { name: 'Advertising' }),
  ).toBeVisible();
  await expect(
    panel.getByText('Q2 2026 · Actual', { exact: true }),
  ).toBeVisible();
});

test('cash flow expands working capital and drills into its reconciled receivables movement', async ({
  page,
}) => {
  await open(page, 'cash-flow');
  const account = grid(page).getByRole('gridcell', {
    name: 'Receivables',
    exact: true,
  });
  await expect(account).toBeVisible();
  await grid(page)
    .getByRole('button', { name: 'Collapse Changes in Working Capital' })
    .click();
  await expect(account).toHaveCount(0);
  await grid(page)
    .getByRole('button', { name: 'Expand Changes in Working Capital' })
    .click();
  const panel = await inspect(page, 'working-receivables', 'q2:actual');
  await expect(
    panel.getByRole('heading', { name: 'Receivables', exact: true }),
  ).toBeVisible();
  await expect(
    panel.getByRole('button', { name: /^JE-/ }).first(),
  ).toBeVisible();
});

test('expanded months lead their quarter and open the matching account drill', async ({
  page,
}) => {
  await open(page);
  const visibleProperties = () =>
    grid(page).evaluate(async (element) => {
      const store = await (element as HTMLRevoGridElement).getColumnStore(
        'rgCol',
      );
      const columns = store.get('source');
      return store.get('items').map((index) => columns[index].prop);
    });
  const totals = [
    'q2:actual',
    'q2:comparison',
    'q2:variance',
    'q2:variancePercent',
  ];
  await expect.poll(visibleProperties).toEqual(expect.arrayContaining(totals));
  await expect.poll(visibleProperties).not.toContain('2026-04:actual');
  await grid(page)
    .getByRole('button', { name: 'Expand Q2 2026', exact: true })
    .press('Enter');
  await expect(
    grid(page).getByRole('columnheader', { name: 'Apr 2026' }),
  ).toBeVisible();
  await expect(
    grid(page).getByRole('button', { name: 'Collapse Q2 2026', exact: true }),
  ).toHaveAttribute('aria-expanded', 'true');
  const properties = await visibleProperties();
  const summary = properties.indexOf('q2:actual');
  expect(properties.slice(summary - 3, summary + totals.length)).toEqual([
    '2026-04:actual',
    '2026-05:actual',
    '2026-06:actual',
    ...totals,
  ]);
  await page.getByRole('button', { name: 'Inspect Apr actual' }).click();
  const details = page.getByRole('complementary', {
    name: 'Financial value details',
  });
  await expect(details).toContainText('Apr 2026');
  await expect(
    details.getByText('Cobalt Networks', { exact: true }).first(),
  ).toBeVisible();
});

test('mobile cash flow expands its quarter with the total still visible', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, 'cash-flow');
  const statementGrid = grid(page);
  const expand = statementGrid.getByRole('button', {
    name: 'Expand Q2 2026',
    exact: true,
  });
  const collapse = statementGrid.getByRole('button', {
    name: 'Collapse Q2 2026',
    exact: true,
  });
  const actual = statementGrid.getByRole('columnheader', {
    name: 'Actual',
    exact: true,
  });
  const columns = () =>
    statementGrid.evaluate(async (element: HTMLRevoGridElement) => {
      const store = await element.getColumnStore('rgCol');
      const source = store.get('source');
      return store.get('items').map((index) => source[index].prop);
    });
  await expect(actual).toBeInViewport();
  await expect.poll(columns).not.toContain('2026-04:actual');
  await expand.click();
  await expect(collapse).toHaveAttribute('aria-expanded', 'true');
  await expect(actual).toBeInViewport();
  await expect
    .poll(columns)
    .toEqual(
      expect.arrayContaining([
        'q2:actual',
        '2026-04:actual',
        '2026-05:actual',
        '2026-06:actual',
      ]),
    );
  await collapse.click();
  await expect.poll(columns).not.toContain('2026-04:actual');
  await expect(actual).toBeInViewport();
});

test('statement chart asks for comparable units when amounts and ratios share a selection', async ({
  page,
}) => {
  await open(page);
  await selectCell(
    page,
    'gross-profit',
    'q2:actual',
    'q2:actual',
    'gross-margin',
  );
  await page.getByRole('button', { name: 'Chart', exact: true }).click();
  const chart = page.getByRole('region', { name: 'Selection chart' });
  await expect(chart.getByRole('status')).toContainText(
    'Select one unit to chart',
  );
  await expect(chart.locator('.fr-chart-canvas')).toBeHidden();
  await selectCell(page, 'gross-margin', 'q2:actual');
  await expect(chart.getByRole('status')).toHaveCount(0);
  await expect(chart.locator('.fr-chart-canvas svg').first()).toBeVisible();
  await selectCell(page, 'gross-margin', 'q2:actual', 'q2:variance');
  await expect(chart.getByRole('status')).toContainText(
    'Select one unit to chart',
  );
});

test('statement chart includes the visible variance percent column', async ({
  page,
}) => {
  await open(page);
  await selectCell(page, 'revenue', 'q2:variancePercent');
  await page.getByRole('button', { name: 'Chart', exact: true }).click();
  const chart = page.getByRole('region', { name: 'Selection chart' });
  await expect(
    chart.getByRole('complementary', { name: 'Chart selection' }),
  ).toContainText('Q2 2026 Var %');
  await expect(chart.locator('.fr-chart-canvas svg').first()).toBeVisible();
  await selectCell(page, 'revenue', 'q2:actual', 'q2:variancePercent');
  await expect(chart.getByRole('status')).toContainText(
    'Select one unit to chart',
  );
});
