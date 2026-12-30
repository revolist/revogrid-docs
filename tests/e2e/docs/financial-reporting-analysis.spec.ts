import { dropdown, selectDropdown } from './financial-reporting-ui';
import { expect, test, type Locator, type Page } from '@playwright/test';
import ExcelJS from 'exceljs';
import type { PivotConfig } from '@revolist/pivot';
import type { LedgerRow } from '../../../.vitepress/theme/components/financial-reporting/finance/types';

type LedgerGrid = HTMLRevoGridElement & { getSource(): Promise<LedgerRow[]> };

async function openReport(
  page: Page,
  report: 'pivot-analysis' | 'general-ledger',
) {
  await page.route('**/cdn-cookieyes.com/**', (route) => route.abort());
  await page.goto(`/demo/financial-reporting?report=${report}`);
  const region = page.getByRole('region', {
    name: report === 'pivot-analysis' ? 'Pivot analysis' : 'General ledger',
  });
  const grid = region.locator(
    report === 'pivot-analysis'
      ? 'revo-grid.pivot-grid'
      : 'revo-grid.ledger-grid',
  );
  await expect(grid.locator('revogr-data').first()).toBeAttached();
  return { region, grid };
}

function ledgerDataset(region: Locator, name: string) {
  return region
    .getByRole('radiogroup', { name: 'Ledger dataset' })
    .getByRole('radio', { name, exact: true });
}

const layouts = [
  ['Revenue by Region', ['region', 'country'], ['revenue']],
  ['Expenses by Department', ['department', 'account'], ['expenses']],
  [
    'Profitability by Product',
    ['product', 'customerSegment'],
    ['revenue', 'grossProfit', 'margin'],
  ],
  [
    'Actual versus Budget',
    ['entity', 'department'],
    ['actual', 'budget', 'forecast', 'variance'],
  ],
  [
    'Quarterly Financial Performance',
    ['fiscalYear'],
    ['revenue', 'grossProfit', 'ebitda', 'netIncome'],
  ],
] as const;

for (const [label, rows, values] of layouts) {
  test(`Pivot preset ${label} applies its business dimensions and measures`, async ({
    page,
  }) => {
    const { region, grid } = await openReport(page, 'pivot-analysis');
    await selectDropdown(dropdown(region, 'Layout'), label);
    await expect
      .poll(() =>
        grid.evaluate((el: HTMLRevoGridElement & { pivot: PivotConfig }) => ({
          rows: el.pivot.rows,
          columns: el.pivot.columns,
          values: el.pivot.values.map(({ id }) => id),
        })),
      )
      .toEqual({ rows, columns: ['quarter'], values });
    await expect
      .poll(() =>
        grid.evaluate(
          async (element: HTMLRevoGridElement) =>
            (await element.getSource()).length,
        ),
      )
      .toBeGreaterThan(0);
  });
}

test('Pivot layout is saved across reload and the native field panel opens', async ({
  page,
}) => {
  const { region, grid } = await openReport(page, 'pivot-analysis');
  const layout = dropdown(region, 'Layout');
  await selectDropdown(layout, 'Expenses by Department');
  await region.getByRole('button', { name: 'Save layout' }).click();
  await expect(
    region.getByText('Pivot layout saved on this browser.'),
  ).toBeVisible();
  await page.reload();
  await expect(layout).toHaveAttribute('data-value', 'Expenses by Department');
  const button = region.getByRole('button', { name: 'Pivot fields' });
  const fieldPanel = region.getByRole('complementary', {
    name: 'Configure pivot fields',
  });
  await expect(fieldPanel).toBeVisible();
  await expect(fieldPanel).toContainText('Department');
  await expect(fieldPanel).toContainText('Expenses');
  await button.click();
  await expect(fieldPanel).toBeHidden();
  await expect(grid).toBeVisible();
  await button.click();
  await expect(fieldPanel).toBeVisible();
});

test('Pivot restores the working layout on return without overwriting the saved layout', async ({
  page,
}) => {
  const { region, grid } = await openReport(page, 'pivot-analysis');
  const layout = dropdown(region, 'Layout');
  await selectDropdown(layout, 'Revenue by Region');
  await region.getByRole('button', { name: 'Save layout' }).click();
  await expect(
    region.getByText('Pivot layout saved on this browser.'),
  ).toBeVisible();
  await selectDropdown(layout, 'Expenses by Department');
  await page
    .getByRole('button', { name: 'Profit & Loss', exact: true })
    .click();
  await expect(grid).toHaveCount(0);
  await page
    .getByRole('button', { name: 'Pivot Analysis', exact: true })
    .click();
  await expect(layout).toHaveAttribute('data-value', 'Expenses by Department');
  await expect
    .poll(() =>
      grid.evaluate((element: HTMLRevoGridElement & { pivot: PivotConfig }) =>
        element.pivot.values.map(({ id }) => id),
      ),
    )
    .toEqual(['expenses']);
  await page.reload();
  await expect(layout).toHaveAttribute('data-value', 'Revenue by Region');
});

test('native Pivot workbook contains weighted gross margin and numeric financial amounts', async ({
  page,
}) => {
  const { region, grid } = await openReport(page, 'pivot-analysis');
  await selectDropdown(dropdown(region, 'Layout'), 'Profitability by Product');
  await expect(grid.getByText('Grand Total Gross margin')).toBeVisible();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    region.getByRole('button', { name: 'Export pivot XLSX' }).click(),
  ]);
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile((await download.path())!);
  const rows = workbook.worksheets[0].getSheetValues() as unknown[][];
  const totals = rows.find(
    (row) =>
      row
        ?.slice(1)
        .some(
          (value) =>
            typeof value === 'string' &&
            value.toLowerCase().includes('grand total'),
        ) && row.some((value) => typeof value === 'number'),
  );
  expect(totals).toBeDefined();
  const [revenue, profit, margin] = totals!.slice(-3);
  expect(typeof revenue).toBe('number');
  expect(typeof profit).toBe('number');
  expect(typeof margin).toBe('number');
  expect(margin).toBeCloseTo(Number(profit) / Number(revenue), 10);
});

for (const size of [10_000, 100_000, 500_000]) {
  test(`ledger loads a real first posting in the ${size}-posting dataset`, async ({
    page,
  }) => {
    const { region, grid } = await openReport(page, 'general-ledger');
    await ledgerDataset(
      region,
      `${size.toLocaleString('en-US')} postings`,
    ).click();
    await expect(region.getByRole('status')).toContainText(
      `${size.toLocaleString('en-US')} postings`,
    );
    await expect
      .poll(() =>
        grid.evaluate(async (element: LedgerGrid) => ({
          total: (await element.getSource()).length,
          journal: (await element.getSource())[0]?.journalId,
        })),
      )
      .toEqual({ total: size, journal: expect.stringMatching(/^JE-/) });
    await expect(region).toContainText('Browser data-provider simulation');
  });
}

test('ledger jumps to a distant million-row posting and drops stale blocks after size and account changes', async ({
  page,
}) => {
  const { region, grid } = await openReport(page, 'general-ledger');
  await ledgerDataset(region, '1,000,000 postings').click();
  await expect(region.getByRole('status')).toContainText('1,000,000 postings');
  const options = region.getByRole('button', { name: 'Ledger options' });
  const target = region.getByRole('spinbutton', { name: 'Posting number' });
  const jump = region.getByRole('button', { name: 'Jump' });
  await options.click();
  await target.fill('999950');
  await jump.click();
  await expect
    .poll(() =>
      grid.evaluate(
        async (element: LedgerGrid) =>
          (await element.getSource())[999_949]?.journalId,
      ),
    )
    .toMatch(/^JE-/);
  const activeGrid = await grid.elementHandle();
  await options.click();
  await target.fill('501000');
  await jump.click();
  await ledgerDataset(region, '100,000 postings').click();
  await expect(region.getByRole('status')).toContainText('100,000 postings');
  await expect
    .poll(() =>
      grid.evaluate(
        async (element: LedgerGrid) => (await element.getSource()).length,
      ),
    )
    .toBe(100_000);
  expect(
    await grid.evaluate(
      (element, previous) => element === previous,
      activeGrid,
    ),
  ).toBe(true);

  await options.click();
  await target.fill('95000');
  await jump.click();
  await selectDropdown(dropdown(region, 'Account'), 'Advertising');
  await expect
    .poll(() =>
      grid.evaluate(async (element: LedgerGrid) => {
        const source = await element.getSource();
        return (
          source.length > 128 &&
          source.length < 100_000 &&
          source[0]?.accountId === 'advertising' &&
          source.every(
            (row) => !row?.journalId || row.accountId === 'advertising',
          )
        );
      }),
    )
    .toBe(true);
});

test('ledger releases its inactive grid and restores dataset, account and search on return', async ({
  page,
}) => {
  const { region, grid } = await openReport(page, 'general-ledger');
  const dataset = ledgerDataset(region, '100,000 postings');
  await dataset.click();
  await selectDropdown(dropdown(region, 'Account'), 'Advertising');
  // The remote grid can briefly render the previous query while the next block
  // loads. Read a journal only from a row in the requested account.
  const journal = grid
    .getByRole('row')
    .filter({
      has: page.getByRole('gridcell', { name: 'Advertising', exact: true }),
    })
    .getByRole('gridcell', { name: /^JE-\d+-\d+$/, exact: true })
    .first();
  await expect(journal).toBeVisible();
  const id = await journal.innerText();
  const sourceIdentity = () =>
    grid.evaluate(async (element: LedgerGrid) =>
      (await element.getSource()).map((row) => ({
        id: row?.id,
        accountId: row?.accountId,
        journalId: row?.journalId,
      })),
    );
  const search = region.getByRole('searchbox', { name: 'Search ledger' });
  await search.fill(id);
  await search.press('Enter');
  await expect(region.getByRole('status')).toHaveText('1 posting');
  await expect(journal).toHaveText(id);
  await expect.poll(sourceIdentity).toEqual([
    { id: expect.any(String), accountId: 'advertising', journalId: id },
  ]);
  const postingIdentity = await sourceIdentity();

  await page
    .getByRole('button', { name: 'Profit & Loss', exact: true })
    .click();
  await expect(grid).toHaveCount(0);
  await page
    .getByRole('button', { name: 'General Ledger', exact: true })
    .click();

  await expect(dataset).toBeChecked();
  await expect(dropdown(region, 'Account')).toHaveText('Advertising');
  await expect(search).toHaveValue(id);
  await expect(region.getByRole('status')).toHaveText('1 posting');
  await expect(journal).toHaveText(id);
  await expect.poll(sourceIdentity).toEqual(postingIdentity);
});

test('Ledger retains its native column layout and sorting across reports and reloads', async ({
  page,
}) => {
  const { region, grid } = await openReport(page, 'general-ledger');
  const accountHeader = grid.getByRole('columnheader', {
    name: /^Account(?: Filter Account)?$/,
  });
  const typeHeader = grid.getByRole('columnheader', {
    name: /^Type(?: Filter Type)?$/,
  });
  async function accountPrecedesType() {
    const [account, type] = await Promise.all([
      accountHeader.boundingBox(),
      typeHeader.boundingBox(),
    ]);
    return !!account && !!type && account.x < type.x;
  }
  await expect.poll(accountPrecedesType).toBe(false);
  const from = await accountHeader.boundingBox();
  const to = await typeHeader.boundingBox();
  if (!from || !to) throw new Error('Ledger column headers are missing.');
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + 4, to.y + to.height / 2, { steps: 14 });
  await page.mouse.up();
  await expect.poll(accountPrecedesType).toBe(true);
  const width = async () => (await accountHeader.boundingBox())?.width ?? 0;
  async function resize(header: Locator) {
    const originalWidth = (await header.boundingBox())?.width ?? 0;
    const handle = await header.locator('.resizable-r').boundingBox();
    if (!handle) throw new Error('Ledger resize handle is missing.');
    const x = handle.x + handle.width / 2;
    const y = handle.y + handle.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 46, y, { steps: 4 });
    await page.mouse.up();
    await expect
      .poll(async () => (await header.boundingBox())?.width)
      .toBeGreaterThan(originalWidth + 32);
    return (await header.boundingBox())?.width;
  }
  const resizedWidth = await resize(accountHeader);
  const firstDate = () =>
    grid.evaluate(async (element: HTMLRevoGridElement) => {
      const [first] = await element.getVisibleSource();
      return first?.date;
    });
  const originalDate = await firstDate();
  await grid.evaluate((element: HTMLRevoGridElement) =>
    element.updateColumnSorting({ prop: 'date' }, 'desc', false),
  );
  await expect.poll(firstDate).not.toBe(originalDate);
  const sortedDate = await firstDate();
  const options = region.getByRole('button', { name: 'Ledger options' });
  const showVendor = page.getByRole('checkbox', {
    name: 'Show Vendor / customer',
  });
  async function openColumnChooser() {
    await options.click();
    await region.getByRole('button', { name: 'Columns', exact: true }).click();
    await expect(showVendor).toBeVisible();
  }
  await openColumnChooser();
  await showVendor.uncheck();
  await expect(showVendor).not.toBeChecked();
  await page.keyboard.press('Escape');

  await page.evaluate(() => {
    const url = new URL(location.href);
    url.searchParams.set('workflow', 'million-ledger');
    history.replaceState(history.state, '', url);
    window.dispatchEvent(
      new PopStateEvent('popstate', { state: history.state }),
    );
  });
  await expect(region.getByRole('status')).toHaveText('1,000,000 postings');
  await openColumnChooser();
  await expect(showVendor).toBeChecked();
  await page.keyboard.press('Escape');
  await ledgerDataset(region, 'Reconciled books').click();
  await openColumnChooser();
  await expect(showVendor).not.toBeChecked();
  await page.keyboard.press('Escape');
  await expect.poll(width).toBe(resizedWidth);
  await expect.poll(firstDate).toBe(sortedDate);

  const widthBeforeHiding = await resize(accountHeader);
  const showAccount = page.getByRole('checkbox', {
    name: 'Show Account',
    exact: true,
  });
  await openColumnChooser();
  await showAccount.uncheck();
  await page.keyboard.press('Escape');
  await page
    .getByRole('button', { name: 'Profit & Loss', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'General Ledger', exact: true })
    .click();
  await page.reload();
  await openColumnChooser();
  await expect(showVendor).not.toBeChecked();
  await expect(showAccount).not.toBeChecked();
  await showAccount.check();
  await page.keyboard.press('Escape');
  await expect.poll(width).toBe(widthBeforeHiding);
  await expect.poll(accountPrecedesType).toBe(true);
  await expect.poll(firstDate).toBe(sortedDate);
});

for (const size of ['book', '10000']) {
  test(`ledger search shows and recovers from an empty ${size} dataset result`, async ({
    page,
  }) => {
    const { region, grid } = await openReport(page, 'general-ledger');
    if (size !== 'book') {
      await ledgerDataset(region, '10,000 postings').click();
      await expect(region.getByRole('status')).toContainText('10,000 postings');
    }
    const search = region.getByRole('searchbox', { name: 'Search ledger' });
    await search.fill('___absent___');
    await expect(region.getByRole('status')).toContainText(
      'No postings match these filters',
    );
    await search.clear();
    await expect
      .poll(() =>
        grid.evaluate(
          async (element: LedgerGrid) =>
            (await element.getSource())[0]?.journalId,
        ),
      )
      .toMatch(/^JE-/);
  });
}

test('scaled ledger finds a copied projected journal identifier', async ({
  page,
}) => {
  const { region, grid } = await openReport(page, 'general-ledger');
  await ledgerDataset(region, '1,000,000 postings').click();
  await expect(region.getByRole('status')).toContainText('1,000,000 postings');
  const journal = grid.getByText(/^JE-\d+-\d+$/, { exact: true }).first();
  const id = await journal.innerText();
  const account = await grid.evaluate(
    async (element: LedgerGrid) => (await element.getSource())[0].account,
  );
  await region.getByRole('searchbox', { name: 'Search ledger' }).fill(id);
  await expect(region.getByRole('status')).toHaveText('2 postings');
  await expect(grid.getByText(id, { exact: true })).toHaveCount(2);
  await selectDropdown(dropdown(region, 'Account'), account);
  await expect(region.getByRole('status')).toHaveText('1 posting');
  const posting = grid.getByText(id, { exact: true });
  await expect(posting).toHaveCount(1);
  await posting.click();
  await region.getByRole('button', { name: 'Inspect journal' }).click();
  const details = region.getByRole('complementary', {
    name: 'Journal details',
  });
  await expect(details.locator('dd')).toHaveCount(2);
  await expect(details.getByText('Debits equal credits')).toBeVisible();
});

test('ledger account and search filters keep the selected posting and its balanced journal visible', async ({
  page,
}) => {
  const { region, grid } = await openReport(page, 'general-ledger');
  await selectDropdown(
    dropdown(region, 'Account'),
    'Cash and Cash Equivalents',
  );
  const context = region.getByRole('group', {
    name: 'Selected ledger posting',
  });
  const firstPosting = grid
    .getByRole('gridcell', { name: 'Cash and Cash Equivalents', exact: true })
    .first();
  await expect(firstPosting).toHaveText('Cash and Cash Equivalents');
  const id = await grid.evaluate(async (element: LedgerGrid) => {
    const source = await element.getSource();
    return source.every(({ accountId }) => accountId === 'cash')
      ? source[0]?.journalId
      : undefined;
  });
  expect(id).toMatch(/^JE-/);
  await firstPosting.click();
  await expect(context.getByText(id!, { exact: true })).toBeVisible();
  await expect(context.getByText('Debits equal credits')).toBeVisible();
  await region.getByRole('searchbox', { name: 'Search ledger' }).fill(id!);
  await expect(region.getByRole('status')).toHaveText('1 posting');
  await firstPosting.click();
  await region.getByRole('button', { name: 'Inspect journal' }).click();
  const details = region.getByRole('complementary', {
    name: 'Journal details',
  });
  await expect(details.locator('dd')).toHaveCount(2);
  const amounts = (await details.locator('dd').allTextContents()).map(
    (value) =>
      (value.startsWith('(') ? -1 : 1) * Number(value.replace(/[^\d.]/g, '')),
  );
  expect(amounts[0] + amounts[1]).toBe(0);
  await expect(details).toBeFocused();
  await details.press('Escape');
  await expect(details).toBeHidden();
  await expect(
    region.getByRole('button', { name: 'Inspect journal' }),
  ).toBeFocused();
});

test('Pivot contributor dock queries monthly facts from the selected value', async ({
  page,
}) => {
  const { region, grid } = await openReport(page, 'pivot-analysis');
  const value = grid.getByRole('gridcell', { name: /\$[\d,]+/ }).first();
  await value.click();
  const inspect = region.getByRole('button', { name: 'Inspect contributors' });
  await expect(inspect).toBeEnabled();
  await inspect.click();
  const dock = region.getByRole('region', { name: 'Pivot contributors' });
  await expect(dock.getByText(/monthly source facts/)).toBeVisible();
  await expect(
    dock.getByRole('gridcell', { name: /2026-0[1-6]/ }).first(),
  ).toBeVisible();
  await dock.getByRole('button', { name: 'Close contributors' }).click();
  await expect(dock).toHaveCount(0);
  await inspect.click();
  await expect(dock).toBeVisible();
  await selectDropdown(dropdown(region, 'Layout'), 'Expenses by Department');
  await expect(dock).toHaveCount(0);
});

test('linked Pivot chart follows a change of business layout', async ({
  page,
}) => {
  const { region } = await openReport(page, 'pivot-analysis');
  const chart = region.getByRole('region', { name: 'Linked Pivot chart' });
  await expect(chart.locator('.fr-chart-canvas svg').first()).toBeVisible();
  await expect(
    chart.getByText('North America', { exact: true }).first(),
  ).toBeAttached();
  await selectDropdown(dropdown(region, 'Layout'), 'Expenses by Department');
  await expect(
    chart.getByText('Engineering', { exact: true }).first(),
  ).toBeAttached();
  await region.getByRole('button', { name: 'Close Pivot chart' }).click();
  await expect(chart).toHaveCount(0);
  await region
    .getByRole('button', { name: 'Chart Pivot', exact: true })
    .click();
  await expect(
    chart.getByText('Engineering', { exact: true }).first(),
  ).toBeAttached();
});

test('linked Pivot chart puts amounts and gross margin on separate scales', async ({
  page,
}) => {
  const { region } = await openReport(page, 'pivot-analysis');
  const chart = region.getByRole('region', { name: 'Linked Pivot chart' });
  await selectDropdown(dropdown(region, 'Layout'), 'Profitability by Product');
  const amounts = chart.getByRole('radio', { name: 'Amounts' });
  const ratios = chart.getByRole('radio', { name: 'Ratios' });
  const nativeChart = chart.locator('.fr-chart-canvas svg').first();
  await expect(amounts).toBeChecked();
  await expect(nativeChart).toContainText('Gross profit');
  await expect(nativeChart).not.toContainText('Gross margin');
  await ratios.click();
  await expect(ratios).toBeChecked();
  await expect(nativeChart).toContainText('Gross margin');
  await expect(nativeChart).toContainText('Percentage');
  const ticks = nativeChart.locator(
    'text[data-pivot-chart-axis-tick][data-axis="y"]',
  );
  await expect(
    ticks.filter({ hasText: /^[1-9]\d*(?:\.\d+)?%$/ }).first(),
  ).toBeVisible();
  await expect(nativeChart).not.toContainText('Gross profit');
  await selectDropdown(dropdown(region, 'Layout'), 'Revenue by Region');
  await expect(ratios).toHaveCount(0);
  await expect(nativeChart).toContainText('North America');
  await expect(ticks.filter({ hasText: /%$/ })).toHaveCount(0);
});

test('book scope debit and credit split the posted amounts and reconcile', async ({
  page,
}) => {
  const { region, grid } = await openReport(page, 'general-ledger');
  const scope = region.getByRole('group', {
    name: 'Book scope reconciliation',
  });
  await expect(scope.getByText(/^Debit/)).toBeVisible();
  await expect(scope.getByText(/^Credit/)).toBeVisible();
  const totals = await grid.evaluate(async (element: HTMLRevoGridElement) => {
    return (await element.getSource()).reduce(
      (value, row) => {
        value.debit += row.debit ?? 0;
        value.credit += row.credit ?? 0;
        value.posted += row.reportingAmount;
        return value;
      },
      { debit: 0, credit: 0, posted: 0 },
    );
  });
  expect(totals.debit).toBeGreaterThan(0);
  expect(totals.debit).toBe(totals.credit);
  expect(totals.debit - totals.credit).toBe(totals.posted);
});

test('mobile ledger keeps dataset switching and column tools available', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const { region, grid } = await openReport(page, 'general-ledger');
  const book = ledgerDataset(region, 'Reconciled books');
  await expect(book).toBeChecked();
  await book.press('ArrowRight');
  await expect(ledgerDataset(region, '10,000 postings')).toBeChecked();
  await expect(region.getByRole('status')).toHaveText('10,000 postings');

  const options = region.getByRole('button', { name: 'Ledger options' });
  await options.click();
  const dialog = region.getByRole('dialog', { name: 'Ledger options' });
  await expect(
    dialog.getByRole('spinbutton', { name: 'Posting number' }),
  ).toBeVisible();
  await dialog.getByRole('checkbox', { name: 'Pin date' }).uncheck();
  await expect
    .poll(() =>
      grid.evaluate(
        async (element: HTMLRevoGridElement) =>
          (await element.getColumns()).find(({ prop }) => prop === 'date')?.pin,
      ),
    )
    .toBeUndefined();
  await page.keyboard.press('Escape');
  await page
    .getByRole('button', { name: 'Profit & Loss', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'General Ledger', exact: true })
    .click();
  await options.click();
  await expect(
    dialog.getByRole('checkbox', { name: 'Pin date' }),
  ).not.toBeChecked();
  await page.keyboard.press('Escape');
  await book.click();
  await expect(
    region.getByRole('group', { name: 'Book scope reconciliation' }),
  ).toBeVisible();
  await options.click();
  await expect(
    dialog.getByRole('button', { name: 'Export ledger XLSX' }),
  ).toBeVisible();
});

test('Pivot period defaults to closed months and persists an independently chosen quarter', async ({
  page,
}) => {
  const { region, grid } = await openReport(page, 'pivot-analysis');
  const chooser = dropdown(region, 'Pivot period');
  await expect(chooser).toHaveAttribute('data-value', 'ytd');
  await expect(grid.getByText('Q2', { exact: true }).first()).toBeVisible();
  await expect(grid.getByText('Q3', { exact: true })).toHaveCount(0);
  await selectDropdown(chooser, 'FY 2026');
  await expect(grid.getByText('Q3', { exact: true }).first()).toBeVisible();
  await selectDropdown(chooser, 'Q3 2026');
  await expect(grid.getByText('Q1', { exact: true })).toHaveCount(0);
  await page.reload();
  await expect(chooser).toHaveAttribute('data-value', 'q3');
  await expect(grid.getByText('Q3', { exact: true }).first()).toBeVisible();
});
