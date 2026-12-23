import { expect, test, type Page } from '@playwright/test';
import type {} from '@revolist/revogrid';
import { readFile } from 'node:fs/promises';
import {
  createFinancialModel,
  makePeriods,
  type ReportRow,
} from '../../../.vitepress/theme/components/financial-reporting/finance/index';

const app = '/demo/financial-reporting-app';
const navigation = (page: Page) =>
  page.getByRole('navigation', { name: 'Financial reports' });
const grid = (page: Page) => page.locator('.fr-statement revo-grid');
const option = (page: Page, name: string) =>
  page.getByRole('combobox', { name, exact: true });
const model = createFinancialModel();
const periods = makePeriods('quarterly', 2026);
const quarter = periods.find((period) => period.id === 'q2')!;

async function start(page: Page) {
  await page.route('**/cdn-cookieyes.com/**', (route) => route.abort());
  await page.goto(app);
  await expect(grid(page).getByText('Revenue', { exact: true })).toBeVisible();
}

function tab(page: Page, name: string) {
  return navigation(page).getByRole('link', { name, exact: true });
}

function menu(page: Page, label: string) {
  return page.locator('summary').filter({ hasText: label });
}

function sourceRow(page: Page, id: string) {
  return grid(page).evaluate(async (node, id) => {
    const rows = await (node as HTMLRevoGridElement).getSource();
    return rows.find((row) => row.id === id) as ReportRow;
  }, id);
}

function revenueForecast(page: Page) {
  return sourceRow(page, 'revenue').then((row) => row.cells.fy.actual);
}

test('direct link, single Back and Forward retain the active currency', async ({
  page,
}) => {
  await start(page);
  await option(page, 'Reporting currency').selectOption('EUR');
  await tab(page, 'Balance Sheet').click();
  await expect(tab(page, 'Balance Sheet')).toHaveAttribute(
    'aria-current',
    'page',
  );
  await page.goBack();
  await expect(tab(page, 'Profit & Loss')).toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(option(page, 'Reporting currency')).toHaveValue('EUR');
  await page.goForward();
  await expect(tab(page, 'Balance Sheet')).toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(option(page, 'Reporting currency')).toHaveValue('EUR');
});

for (const [width, height] of [
  [1280, 720],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
  [768, 1024],
  [390, 844],
]) {
  test(`report navigation, theme and pinned account remain usable at ${width} × ${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await start(page);
    const selection = await page.locator('.fr-app').evaluate((node) => {
      const current = node.querySelector('revo-grid') as HTMLRevoGridElement;
      return Promise.all([
        current.getColumns(),
        document.documentElement.scrollWidth,
      ]);
    });
    expect(selection[0][0]).toMatchObject({
      prop: 'label',
      pin: 'colPinStart',
    });
    expect(selection[1]).toBeLessThanOrEqual(width);
    await tab(page, 'Cash Flow').click();
    await expect(
      grid(page).getByRole('gridcell', { name: 'Opening Cash Balance' }),
    ).toBeVisible();
    await expect(page.getByText('Reconciled', { exact: true })).toBeVisible();
    await expect(tab(page, 'Cash Flow')).toBeInViewport();
  });
}

test('a report scenario changes full-year forecast while closed Q2 actuals stay immutable', async ({
  page,
}) => {
  await start(page);
  const base = await sourceRow(page, 'revenue');
  await option(page, 'Reporting scenario').selectOption('Optimistic');
  await expect
    .poll(() => revenueForecast(page))
    .toBeGreaterThan(base.cells.fy.actual!);
  expect((await sourceRow(page, 'revenue')).cells.q2.actual).toBe(
    base.cells.q2.actual,
  );
  await tab(page, 'Budget & Forecast').click();
  await expect(option(page, 'Forecast scenario')).toHaveValue('Optimistic');
  await expect(option(page, 'Fiscal year')).toHaveCount(0);
});

test('plan applied to forecast propagates to R&D-independent statement rows and undo restores EBITDA', async ({
  page,
}) => {
  await start(page);
  const base = await sourceRow(page, 'ebitda');
  await tab(page, 'Budget & Forecast').click();
  await page.getByRole('button', { name: 'Increase advertising 15%' }).click();
  await tab(page, 'Profit & Loss').click();
  await expect
    .poll(async () => (await sourceRow(page, 'ebitda')).cells.fy.actual)
    .toBeLessThan(base.cells.fy.actual!);
  expect((await sourceRow(page, 'ebitda')).cells.q2.actual).toBe(
    base.cells.q2.actual,
  );
  await tab(page, 'Budget & Forecast').click();
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await tab(page, 'Profit & Loss').click();
  await expect
    .poll(async () => (await sourceRow(page, 'ebitda')).cells.fy.actual)
    .toBe(base.cells.fy.actual);
});

test('Europe with a selected department reconciles translated account values and retains the scope', async ({
  page,
}) => {
  await start(page);
  await menu(page, 'Filters').click();
  await option(page, 'Region').selectOption('Europe');
  await page.getByRole('checkbox', { name: 'Commercial', exact: true }).check();
  await menu(page, 'Filters').click();
  await option(page, 'Reporting currency').selectOption('EUR');
  const expected = model.report('profit-loss', [quarter], {
    regions: ['Europe'],
    departments: ['Commercial'],
    currency: 'EUR',
  });
  await expect
    .poll(async () => (await sourceRow(page, 'revenue')).cells.q2.actual)
    .toBe(expected.find((row) => row.id === 'revenue')?.cells.q2.actual);
  await tab(page, 'Balance Sheet').click();
  await expect(page.getByText('Reconciled', { exact: true })).toBeVisible();
  await expect(page.locator('.fr-active-filters')).toContainText('Commercial');
});

test('report scale and decimal changes preserve numeric source and correct expense polarity', async ({
  page,
}) => {
  await start(page);
  await page.getByRole('button', { name: 'Expand Sales & Marketing' }).click();
  const baseline = (await sourceRow(page, 'advertising')).cells.q2;
  await option(page, 'Display scale').selectOption('thousands');
  await menu(page, 'Display').click();
  await option(page, 'Decimal places').selectOption('0');
  await expect
    .poll(async () => (await sourceRow(page, 'advertising')).cells.q2.actual)
    .toBe(baseline.actual);
  expect(baseline.variance).toBeGreaterThan(0);
  expect(baseline.favorable).toBe(false);
  await page.getByRole('checkbox', { name: 'Highlight variances' }).uncheck();
  await expect(grid(page).locator('.fr-direction')).toHaveCount(0);
});

test('unavailable prior year returns blanks and leaves the historical baseline intact', async ({
  page,
}) => {
  await start(page);
  await option(page, 'Fiscal year').selectOption('2024');
  await option(page, 'Compare against').selectOption('previous-year');
  await expect
    .poll(async () => (await sourceRow(page, 'revenue')).cells.q2.comparison)
    .toBeNull();
  const value = (await sourceRow(page, 'revenue')).cells.q2;
  expect(value.actual).toBeGreaterThan(0);
  expect(value.variance).toBeNull();
  expect(value.favorable).toBeNull();
});

test('CSV export includes the collapsed children and unscaled currency values', async ({
  page,
}) => {
  await start(page);
  await option(page, 'Reporting currency').selectOption('GBP');
  await option(page, 'Display scale').selectOption('millions');
  await menu(page, 'Export').click();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Full statement (.csv)' }).click();
  const path = await (await pending).path();
  expect(path).toBeTruthy();
  const contents = await readFile(path!, 'utf8');
  const expected = model
    .report('profit-loss', periods, { currency: 'GBP' })
    .find((row) => row.id === 'enterprise-subscriptions')!;
  expect(contents).toContain(
    `"Enterprise Subscriptions","${expected.cells.q1.actual! / 100}"`,
  );
  expect(contents).toContain('"Q2 2026 Budget"');
});

test('hide comparison columns, switch time windows and reload the saved layout', async ({
  page,
}) => {
  await start(page);
  await menu(page, 'Display').click();
  await page.getByRole('checkbox', { name: 'Comparison', exact: true }).check();
  await menu(page, 'Display').click();
  await option(page, 'Reporting period').selectOption('rolling');
  await expect(
    grid(page).getByRole('columnheader', { name: 'LTM to Jun 2026' }),
  ).toBeVisible();
  await expect(
    grid(page).getByRole('columnheader', { name: 'Budget', exact: true }),
  ).toHaveCount(0);
  await page.reload();
  await expect(option(page, 'Reporting period')).toHaveValue('rolling');
  await expect(
    grid(page).getByRole('columnheader', { name: 'Budget', exact: true }),
  ).toHaveCount(0);
});

test('opening developer help preserves selected report and exposes adoption paths', async ({
  page,
}) => {
  await start(page);
  await tab(page, 'Balance Sheet').click();
  await page.getByRole('button', { name: 'How it’s built' }).click();
  const guide = page.getByRole('region', { name: 'How it’s built' });
  await expect(guide).toContainText('RevoGrid Pro');
  await expect(
    guide.getByRole('link', { name: 'View source' }),
  ).toHaveAttribute('href', /github\.com\/revolist\/revogrid-docs/);
  await expect(
    guide.getByRole('link', { name: 'Contact sales' }),
  ).toHaveAttribute('href', /^mailto:/);
  await expect(tab(page, 'Balance Sheet')).toHaveAttribute(
    'aria-current',
    'page',
  );
});

test('collapsed hierarchy reopens to the saved level after switching to ledger and returning', async ({
  page,
}) => {
  await start(page);
  await page
    .getByRole('button', { name: 'Collapse Operating Expenses' })
    .click();
  await expect(
    grid(page).getByRole('button', { name: 'Expand Sales & Marketing' }),
  ).toHaveCount(0);
  await tab(page, 'General Ledger').click();
  await expect(page.getByText('6,688 postings', { exact: true })).toBeVisible();
  await tab(page, 'Profit & Loss').click();
  await expect(
    grid(page).getByRole('button', { name: 'Expand Operating Expenses' }),
  ).toBeVisible();
  await expect(
    grid(page).getByRole('button', { name: 'Expand Sales & Marketing' }),
  ).toHaveCount(0);
});

test('YTD pin and the account column persist around horizontal report navigation', async ({
  page,
}) => {
  await start(page);
  await menu(page, 'Display').click();
  await page.getByRole('checkbox', { name: 'Pin YTD actual' }).check();
  await menu(page, 'Display').click();
  const pins = () =>
    grid(page).evaluate(async (node) =>
      (await (node as HTMLRevoGridElement).getColumns())
        .filter(({ pin }) => pin)
        .map(({ prop, pin }) => ({ prop, pin })),
    );
  await expect.poll(pins).toEqual([
    { prop: 'label', pin: 'colPinStart' },
    { prop: 'ytd:actual', pin: 'colPinEnd' },
  ]);
  await page.reload();
  await expect.poll(pins).toEqual([
    { prop: 'label', pin: 'colPinStart' },
    { prop: 'ytd:actual', pin: 'colPinEnd' },
  ]);
});
