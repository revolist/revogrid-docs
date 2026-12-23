import { expect, test, type Page } from '@playwright/test';
import ExcelJS from 'exceljs';
import type { PivotConfig } from '@revolist/pivot';
import type { LedgerRow } from '../../../.vitepress/theme/components/financial-reporting/finance/types';

type LedgerGrid = HTMLRevoGridElement & { getSource(): Promise<LedgerRow[]> };

async function openReport(
  page: Page,
  report: 'pivot-analysis' | 'general-ledger',
) {
  await page.goto(`/demo/financial-reporting-app?report=${report}`);
  const region = page.getByRole('region', {
    name: report === 'pivot-analysis' ? 'Pivot analysis' : 'General ledger',
  });
  const grid = region.locator('revo-grid');
  await expect(grid.locator('revogr-data').first()).toBeAttached();
  return { region, grid };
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
    await region.getByRole('combobox', { name: 'Layout' }).selectOption(label);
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
  const layout = region.getByRole('combobox', { name: 'Layout' });
  await layout.selectOption('Expenses by Department');
  await region.getByRole('button', { name: 'Save layout' }).click();
  await expect(region.getByRole('status')).toContainText('Pivot layout saved');
  await page.reload();
  await expect(layout).toHaveValue('Expenses by Department');
  const button = region.getByRole('button', { name: 'Pivot fields' });
  await button.click();
  const fieldPanel = region.getByRole('complementary', {
    name: 'Configure pivot fields',
  });
  await expect(fieldPanel).toBeVisible();
  await expect(fieldPanel).toContainText('Department');
  await expect(fieldPanel).toContainText('Expenses');
  await button.click();
  await expect(fieldPanel).toBeHidden();
  await expect(grid).toBeVisible();
});

test('native Pivot workbook contains weighted gross margin and numeric financial amounts', async ({
  page,
}) => {
  const { region, grid } = await openReport(page, 'pivot-analysis');
  await region
    .getByRole('combobox', { name: 'Layout' })
    .selectOption('Profitability by Product');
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
    await region
      .getByRole('combobox', { name: 'Dataset' })
      .selectOption(String(size));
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

test('ledger jumps to a distant million-row posting and drops stale blocks when size changes', async ({
  page,
}) => {
  const { region, grid } = await openReport(page, 'general-ledger');
  const dataset = region.getByRole('combobox', { name: 'Dataset' });
  await dataset.selectOption('1000000');
  await expect(region.getByRole('status')).toContainText('1,000,000 postings');
  const target = region.getByRole('spinbutton', { name: 'Posting number' });
  const jump = region.getByRole('button', { name: 'Jump' });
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
  await target.fill('501000');
  await jump.click();
  await dataset.selectOption('100000');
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
});

for (const size of ['book', '10000']) {
  test(`ledger search shows and recovers from an empty ${size} dataset result`, async ({
    page,
  }) => {
    const { region, grid } = await openReport(page, 'general-ledger');
    if (size !== 'book') {
      await region
        .getByRole('combobox', { name: 'Dataset' })
        .selectOption(size);
      await expect(region.getByRole('status')).toContainText('10,000 postings');
    }
    const search = region.getByRole('searchbox', { name: 'Search ledger' });
    const submit = region.getByRole('button', { name: 'Search', exact: true });
    await search.fill('___absent___');
    await submit.click();
    await expect(region.getByRole('status')).toContainText(
      'No postings match these filters',
    );
    await search.clear();
    await submit.click();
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
  await region
    .getByRole('combobox', { name: 'Dataset' })
    .selectOption('1000000');
  await expect(region.getByRole('status')).toContainText('1,000,000 postings');
  const journal = grid.getByText(/^JE-\d+-\d+$/, { exact: true }).first();
  const id = await journal.innerText();
  await region.getByRole('searchbox', { name: 'Search ledger' }).fill(id);
  await region.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(region.getByRole('status')).toHaveText('2 postings');
  await expect(grid.getByText(id, { exact: true })).toHaveCount(2);
});

test('ledger inspection shows a balanced pair even after searching by a posting account', async ({
  page,
}) => {
  const { region, grid } = await openReport(page, 'general-ledger');
  await region
    .getByRole('searchbox', { name: 'Search ledger' })
    .fill('Cash and Cash Equivalents');
  await region.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(
    grid.locator('[data-rgrow="0"][role="gridcell"]').nth(4),
  ).toHaveText('Cash and Cash Equivalents');
  await grid.locator('[data-rgrow="0"][role="gridcell"]').nth(4).click();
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
  await details.getByRole('button', { name: 'Close journal' }).click();
  await expect(details).toBeHidden();
});
