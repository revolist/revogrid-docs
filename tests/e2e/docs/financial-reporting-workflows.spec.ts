import { expect, test, type Page } from '@playwright/test';
import type {} from '@revolist/revogrid';
import { readFile } from 'node:fs/promises';
import {
  dropdown,
  dropdownList,
  menu,
  selectDropdown,
  withDisplay,
  withReportPopover,
} from './financial-reporting-ui';
import {
  createFinancialModel,
  makePeriods,
  type ReportRow,
} from '../../../.vitepress/theme/components/financial-reporting/finance/index';

const app = '/demo/financial-reporting';
const navigation = (page: Page) =>
  page.getByRole('navigation', { name: 'Financial reports' });
const grid = (page: Page) => page.locator('.fr-statement revo-grid');
const model = createFinancialModel();
const periods = makePeriods('quarterly', 2026);
const quarter = periods.find((period) => period.id === 'q2')!;

async function start(page: Page) {
  await page.route('**/cdn-cookieyes.com/**', (route) => route.abort());
  await page.goto(app);
  await expect(grid(page).getByText('Revenue', { exact: true })).toBeVisible();
}

function tab(page: Page, name: string) {
  return navigation(page).getByRole('button', { name, exact: true });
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

test('the product page launches the shared demo and old report links retain their context', async ({
  page,
}) => {
  await page.route('**/cdn-cookieyes.com/**', (route) => route.abort());
  await page.goto('/financial-reporting');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Review performance. Explain what changed.',
  );
  await page.getByRole('link', { name: 'Open the live application' }).click();
  await expect(page).toHaveURL(/\/demo\/financial-reporting$/);
  const shell = page.locator('[data-demo-id="financial-reporting"]');
  const header = shell.locator('header.demo-shell__heading');
  await expect(header.getByRole('heading', { level: 1 })).toHaveText(
    'Financial Reporting',
  );
  await expect(
    header.getByRole('region', { name: 'Report highlights' }),
  ).toContainText('Revenue YTD');
  await expect(
    header.getByRole('button', { name: 'How it’s built' }),
  ).toBeVisible();
  const fullscreen = header.getByRole('button', { name: 'Open fullscreen' });
  await expect(fullscreen).toBeVisible();
  await expect(
    shell.getByRole('heading', { name: 'Meridian Group', exact: true }),
  ).toHaveCount(0);
  await expect(
    shell.getByRole('link', { name: 'Use in your app' }),
  ).toHaveCount(0);
  await expect(grid(page).getByText('Revenue', { exact: true })).toBeVisible();
  await fullscreen.click();
  const report = shell.getByRole('region', {
    name: 'Meridian Group Financial Reporting',
  });
  await expect(report).toHaveClass(/fr-app--full/);
  await expect(
    report.getByRole('region', { name: 'Report highlights' }),
  ).toBeVisible();
  await report.getByRole('button', { name: 'Exit fullscreen' }).click();
  await expect(fullscreen).toBeVisible();
  await page.goto('/demo/financial-reporting-app?report=cash-flow', {
    waitUntil: 'commit',
  });
  await expect(page).toHaveURL(
    /\/demo\/financial-reporting\?report=cash-flow$/,
  );
  await expect(tab(page, 'Cash Flow')).toHaveAttribute('aria-pressed', 'true');
  await expect(
    grid(page).getByRole('gridcell', { name: 'Opening Cash Balance' }),
  ).toBeVisible();
});

test('workspace tabs, direct links, and browser history retain the active currency', async ({
  page,
}) => {
  await start(page);
  await withDisplay(page, async (option) => option('EUR').click());
  await selectDropdown(
    dropdown(page, 'All financial reports'),
    'Balance Sheet',
  );
  await expect(page).toHaveURL(/report=balance-sheet$/);
  await expect(tab(page, 'Balance Sheet')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.goBack();
  await expect(tab(page, 'Profit & Loss')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await withDisplay(page, async (option) =>
    expect(option('EUR')).toBeChecked(),
  );
  await page.goForward();
  await expect(tab(page, 'Balance Sheet')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await withDisplay(page, async (option) =>
    expect(option('EUR')).toBeChecked(),
  );
});

test('the details dock resizes from the keyboard and pointer while leaving the statement usable', async ({
  page,
}) => {
  await start(page);
  await page.getByRole('button', { name: 'Inspect value' }).click();
  const dock = page.getByRole('complementary', {
    name: 'Financial value details',
  });
  const handle = page.getByRole('separator', { name: 'Resize value details' });
  await expect(dock).toBeVisible();
  const startHeight = Number(await handle.getAttribute('aria-valuemin'));
  await handle.press('Home');
  await expect(handle).toHaveAttribute('aria-valuenow', String(startHeight));
  const close = dock.getByRole('button', { name: 'Close details' });
  const closeTop = (await close.boundingBox())?.y;
  const scrollTop = await dock.evaluate((panel) => {
    panel.scrollTop = panel.scrollHeight;
    return panel.scrollTop;
  });
  expect(scrollTop).toBeGreaterThan(0);
  await expect.poll(async () => (await close.boundingBox())?.y).toBe(closeTop);
  await handle.press('ArrowUp');
  await expect(handle).toHaveAttribute(
    'aria-valuenow',
    String(startHeight + 24),
  );

  const bounds = await handle.boundingBox();
  if (!bounds) throw new Error('The details resize handle is missing.');
  const x = bounds.x + bounds.width / 2;
  const y = bounds.y + bounds.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 24);
  await page.mouse.up();
  await expect(handle).toHaveAttribute('aria-valuenow', String(startHeight));

  await handle.press('End');
  const maximum = await handle.getAttribute('aria-valuemax');
  await expect(handle).toHaveAttribute('aria-valuenow', maximum!);
  await expect(
    grid(page).getByRole('columnheader', { name: 'Account' }),
  ).toBeVisible();
  await close.click();
  await page.getByRole('button', { name: 'Inspect value' }).click();
  await expect(handle).toHaveAttribute('aria-valuenow', maximum!);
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
    await page.addInitScript(() =>
      localStorage.setItem('vitepress-theme-appearance', 'light'),
    );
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
    const report = page.getByRole('region', {
      name: 'Meridian Group Financial Reporting',
    });
    await expect(report).toHaveAttribute('data-rv-color-scheme', 'light');
    await expect(report).toHaveCSS('font-family', /Geist/);
    const shell = page.locator('.financial-reporting-shell');
    await expect(shell.locator('.embedded-shell__body')).toHaveCSS(
      'border-top-width',
      '0px',
    );
    await expect(report.locator('.fr-report-card')).toHaveCSS(
      'border-top-width',
      '1px',
    );
    await expect(
      shell.getByRole('button', { name: /Switch to (light|dark) theme/ }),
    ).toHaveCount(0);

    const siteNav = page.locator('.VPNav');
    const appearance = siteNav.getByRole('switch', { name: 'Appearance' });
    const mobileMenu = siteNav.getByRole('button', {
      name: 'Menu',
      exact: true,
    });
    if (await mobileMenu.isVisible()) {
      await mobileMenu.click();
      await appearance.click();
      await mobileMenu.click();
    } else {
      const inlineAppearance = siteNav
        .locator('.VPNavBarAppearance:not(.collapsed)')
        .getByRole('switch', { name: 'Appearance' });
      if (await inlineAppearance.isVisible()) {
        await inlineAppearance.click();
      } else {
        await siteNav
          .getByRole('button', { name: 'More options' })
          .press('Enter');
        await appearance.click();
        await page.keyboard.press('Escape');
      }
    }
    await expect(report).toHaveAttribute('data-rv-color-scheme', 'dark');
    await expect(
      grid(page).getByRole('columnheader', { name: 'Account' }),
    ).toHaveCSS('background-color', 'rgb(37, 40, 45)');
    await tab(page, 'Cash Flow').click();
    await expect(
      grid(page).getByRole('gridcell', { name: 'Opening Cash Balance' }),
    ).toBeVisible();
    await expect(page.getByText('Reconciled', { exact: true })).toBeVisible();
    await expect(tab(page, 'Cash Flow')).toBeInViewport();
  });
}

test('tablet header keeps its title and highlights readable above the report', async ({
  page,
}) => {
  await page.setViewportSize({ width: 820, height: 1100 });
  await start(page);

  const header = page.locator('header.demo-shell__heading');
  const description = header.getByText('Meridian Group reports.', {
    exact: true,
  });
  const highlights = header.getByRole('region', { name: 'Report highlights' });
  const titleBounds = await description.boundingBox();
  const highlightBounds = await highlights.boundingBox();

  expect(titleBounds).not.toBeNull();
  expect(highlightBounds).not.toBeNull();
  expect(titleBounds!.height).toBeLessThan(35);
  expect(highlightBounds!.y).toBeGreaterThanOrEqual(
    titleBounds!.y + titleBounds!.height,
  );
  await expect(
    grid(page).getByRole('columnheader', { name: 'Account' }),
  ).toBeInViewport();

  await page.getByRole('button', { name: 'Inspect value' }).click();
  const inspector = page.getByRole('complementary', {
    name: 'Financial value details',
  });
  await expect(
    inspector.getByRole('button', { name: /^JE-/ }).first(),
  ).toBeInViewport();
});

test('a report scenario changes full-year forecast while closed Q2 actuals stay immutable', async ({
  page,
}) => {
  await start(page);
  const base = await sourceRow(page, 'revenue');
  await withReportPopover(page, 'Settings', (dialog) =>
    selectDropdown(dropdown(dialog, 'Reporting scenario'), 'Optimistic'),
  );
  await expect
    .poll(() => revenueForecast(page))
    .toBeGreaterThan(base.cells.fy.actual!);
  expect((await sourceRow(page, 'revenue')).cells.q2.actual).toBe(
    base.cells.q2.actual,
  );
  await tab(page, 'Budget & Forecast').click();
  await expect(dropdown(page, 'Forecast scenario')).toHaveAttribute(
    'data-value',
    'Optimistic',
  );
  await expect(dropdown(page, 'Fiscal year')).toHaveCount(0);
});

test('plan applied to forecast propagates to R&D-independent statement rows and undo restores EBITDA', async ({
  page,
}) => {
  await start(page);
  const base = await sourceRow(page, 'ebitda');
  await tab(page, 'Budget & Forecast').click();
  await menu(page, 'Adjust').click();
  await page.getByRole('button', { name: '+15%', exact: true }).click();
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
  await selectDropdown(dropdown(page, 'Region'), 'Europe');
  await page.getByRole('checkbox', { name: 'Commercial', exact: true }).check();
  await menu(page, 'Filters').click();
  await withDisplay(page, async (option) => option('EUR').click());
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

test('variance display modes preserve the numeric source and expense polarity', async ({
  page,
}) => {
  await start(page);
  const baseline = (await sourceRow(page, 'advertising')).cells.q2;
  await withDisplay(page, async (option) => option('Thousands').click());
  await menu(page, 'Display').click();
  await page.getByRole('button', { name: 'More decimals' }).click();
  await expect(
    page.getByRole('spinbutton', { name: 'Decimal places' }),
  ).toHaveValue('1');
  await expect
    .poll(async () => (await sourceRow(page, 'advertising')).cells.q2.actual)
    .toBe(baseline.actual);
  expect(baseline.variance).toBeGreaterThan(0);
  expect(baseline.favorable).toBe(false);
  const modes = page.getByRole('radiogroup', { name: 'Variance display' });
  await expect(
    grid(page).locator('.fr-negative.fr-variance-highlight').first(),
  ).toBeVisible();
  await modes.getByRole('radio', { name: 'Bars' }).click();
  await expect(grid(page).locator('.rv-variance-bar').first()).toBeVisible();
  await expect(grid(page).locator('.fr-variance-highlight')).toHaveCount(0);
  await modes.getByRole('radio', { name: 'Heatmap' }).click();
  await expect(
    grid(page).locator('.fr-variance-heatmap .heatmap-cell').first(),
  ).toBeVisible();
  await expect(grid(page).locator('.rv-variance-bar')).toHaveCount(0);
  await modes.getByRole('radio', { name: 'Off' }).click();
  await expect(grid(page).locator('.fr-direction')).toHaveCount(0);
  await expect(grid(page).locator('.fr-variance-heatmap')).toHaveCount(0);
  await page.reload();
  await menu(page, 'Display').click();
  await expect(modes.getByRole('radio', { name: 'Off' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
  expect((await sourceRow(page, 'advertising')).cells.q2).toEqual(baseline);
});

test('unavailable prior year returns blanks and leaves the historical baseline intact', async ({
  page,
}) => {
  await start(page);
  await withReportPopover(page, 'Settings', (dialog) =>
    selectDropdown(dropdown(dialog, 'Fiscal year'), '2024'),
  );
  await selectDropdown(dropdown(page, 'Compare against'), 'Prior year');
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
  await withDisplay(page, async (option) => {
    await option('GBP').click();
    await option('Millions').click();
  });
  await expect(menu(page, 'Display')).toHaveText('GBP millions');
  await menu(page, 'Export').click();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Filtered data .csv' }).click();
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
  const columns = menu(page, 'Columns');
  await columns.click();
  const budget = page.getByRole('switch', { name: 'Budget', exact: true });
  await budget.click();
  await expect(budget).toHaveAttribute('aria-checked', 'false');
  await expect(
    grid(page).getByRole('columnheader', { name: 'Budget', exact: true }),
  ).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(columns).toBeFocused();
  const period = dropdown(page, 'Reporting period');
  await period.focus();
  await page.keyboard.press('Enter');
  const list = await dropdownList(period);
  await expect(list).toHaveClass(/dropdown-options/);
  await expect(
    list.getByRole('option', { name: 'Quarterly', exact: true }),
  ).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Escape');
  await expect(list).toBeHidden();
  await expect(period).toBeFocused();
  await period.click();
  await expect(list).toBeVisible();
  await page
    .locator('header.demo-shell__heading')
    .getByRole('heading', { name: 'Financial Reporting', exact: true })
    .click();
  await expect(list).toBeHidden();
  const review = page.getByRole('button', { name: /^[0-9]+ to review$/ });
  await review.click();
  await expect(review).toHaveAttribute('aria-expanded', 'true');
  await period.click();
  await expect(review).toHaveAttribute('aria-expanded', 'false');
  await list
    .getByRole('option', { name: 'Rolling 12 months', exact: true })
    .click();
  await expect(
    grid(page).getByRole('columnheader', { name: 'LTM to Jun 2026' }),
  ).toBeVisible();
  await expect(
    grid(page).getByRole('columnheader', { name: 'Budget', exact: true }),
  ).toHaveCount(0);
  await page.reload();
  await expect(dropdown(page, 'Reporting period')).toHaveAttribute(
    'data-value',
    'rolling',
  );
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
    guide.getByText('defineWorksheetTabs', { exact: true }),
  ).toBeVisible();
  await expect(
    guide.getByText('ExportExcelPlugin', { exact: true }),
  ).toBeVisible();
  await expect(
    guide.getByRole('link', { name: 'View source' }),
  ).toHaveAttribute('href', /github\.com\/revolist\/revogrid-docs/);
  await expect(
    guide.getByRole('link', { name: 'Contact sales' }),
  ).toHaveAttribute('href', /^mailto:/);
  await expect(tab(page, 'Balance Sheet')).toHaveAttribute(
    'aria-pressed',
    'true',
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
    grid(page).getByRole('button', { name: 'Collapse Sales & Marketing' }),
  ).toHaveCount(0);
  await tab(page, 'General Ledger').click();
  await expect(page.getByText('6,688 postings', { exact: true })).toBeVisible();
  await tab(page, 'Profit & Loss').click();
  await expect(
    grid(page).getByRole('button', { name: 'Expand Operating Expenses' }),
  ).toBeVisible();
  await expect(
    grid(page).getByRole('button', { name: 'Collapse Sales & Marketing' }),
  ).toHaveCount(0);
});

test('the entire last period and the account column stay pinned around report navigation', async ({
  page,
}) => {
  await start(page);
  await menu(page, 'Columns').click();
  await page.getByRole('switch', { name: 'Pin the last period' }).click();
  await menu(page, 'Columns').click();
  const pins = () =>
    grid(page).evaluate(async (node) =>
      (await (node as HTMLRevoGridElement).getColumns())
        .filter(({ pin }) => pin)
        .map(({ prop, pin }) => ({ prop, pin })),
    );
  const expected = [
    { prop: 'label', pin: 'colPinStart' },
    ...['actual', 'comparison', 'variance', 'variancePercent'].map(
      (measure) => ({
        prop: `fy:${measure}`,
        pin: 'colPinEnd',
      }),
    ),
  ];
  await expect.poll(pins).toEqual(expected);
  await grid(page).evaluate((node) =>
    (node as HTMLRevoGridElement).scrollToColumnProp('ytd:variancePercent'),
  );
  await expect(
    grid(page).getByRole('columnheader', { name: 'FY 2026' }),
  ).toBeVisible();
  await page.reload();
  await expect.poll(pins).toEqual(expected);
  await selectDropdown(dropdown(page, 'Reporting period'), 'Year to date');
  await expect.poll(pins).toEqual(
    expected.map((column) => ({
      ...column,
      prop: column.prop.replace(/^fy:/, 'ytd:'),
    })),
  );
});

test('legacy saved preferences migrate to the display mode and whole-period pin', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'meridian-financial-reporting:v1:preferences',
      JSON.stringify({
        heat: true,
        varianceBars: true,
        pinSummary: true,
      }),
    );
  });
  await start(page);
  await menu(page, 'Display').click();
  const modes = page.getByRole('radiogroup', { name: 'Variance display' });
  await expect(modes.getByRole('radio', { name: 'Bars' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
  await menu(page, 'Columns').click();
  await expect(
    page.getByRole('switch', { name: 'Pin the last period' }),
  ).toHaveAttribute('aria-checked', 'true');
  expect(
    await grid(page).evaluate(
      async (node) =>
        (await (node as HTMLRevoGridElement).getColumns()).filter(
          ({ pin }) => pin === 'colPinEnd',
        ).length,
    ),
  ).toBe(4);
});

test('mobile Columns exposes the optional comparison beside Actual', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page);
  const columns = menu(page, 'Columns');
  const budget = page.getByRole('switch', { name: 'Budget', exact: true });
  const headers = () =>
    grid(page).evaluate(async (node) =>
      (await (node as HTMLRevoGridElement).getColumns()).map(
        ({ prop }) => prop,
      ),
    );
  await columns.click();
  await expect(budget).not.toBeChecked();
  await expect.poll(headers).not.toContain('q2:comparison');
  await budget.click();
  await expect(budget).toBeChecked();
  await expect
    .poll(headers)
    .toEqual(expect.arrayContaining(['q2:actual', 'q2:comparison']));
  await page.reload();
  await expect.poll(headers).toContain('q2:comparison');
  await columns.click();
  await expect(budget).toBeChecked();
  await budget.click();
  await expect(budget).not.toBeChecked();
  await expect.poll(headers).not.toContain('q2:comparison');
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect.poll(headers).toContain('q2:comparison');
});

test('mobile statements can switch the visible period while keeping the account column', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page);
  const picker = page.getByRole('radiogroup', {
    name: 'Visible statement period',
  });
  await expect(
    grid(page).getByRole('columnheader', { name: 'Q2 2026' }),
  ).toBeVisible();
  await picker.getByRole('radio', { name: 'YTD 2026' }).click();
  await expect(
    grid(page).getByRole('columnheader', { name: 'YTD 2026' }),
  ).toBeVisible();
  await expect(
    grid(page).getByRole('columnheader', { name: 'Q2 2026' }),
  ).toHaveCount(0);
  await expect(
    grid(page).getByRole('columnheader', { name: 'Account' }),
  ).toBeVisible();
});

test('Period close opens in Gantt and saves checklist status', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await start(page);
  await page.evaluate(() =>
    localStorage.setItem(
      'meridian-financial-reporting:v1:period-close-status',
      'null',
    ),
  );
  await page.goto(`${app}?report=period-close`);
  await expect(page.getByText('Close calendar', { exact: true })).toBeVisible();
  await expect(dropdown(page, 'Reporting period')).toHaveCount(0);
  await page.getByRole('button', { name: 'Filters', exact: true }).click();
  const filters = page.getByRole('dialog', { name: 'Filters' });
  await expect(
    filters.getByText('Legal entities', { exact: true }),
  ).toBeVisible();
  await expect(filters.getByText('Departments', { exact: true })).toHaveCount(
    0,
  );
  await page.getByRole('button', { name: 'Filters', exact: true }).click();
  const close = page.getByRole('region', { name: 'Period close plan' });
  const summary = page.locator('.fr-toolbar');
  await expect(
    summary.getByRole('heading', { name: 'July 2026 close' }),
  ).toBeVisible();
  const gantt = close.locator('revo-grid[aria-label="July close timeline"]');
  await expect(
    gantt.getByRole('columnheader').getByText('Mon 3', { exact: true }),
  ).toBeVisible();
  await expect(gantt.getByText('Sat 8', { exact: true })).toBeVisible();
  await expect(summary.getByText('Working day 4 of 8')).toBeVisible();
  await expect(
    summary.getByRole('progressbar', { name: 'Close checklist completion' }),
  ).toBeVisible();
  await expect(summary.getByText('6 of 17 tasks complete')).toBeVisible();
  await expect(close.getByText('5 of 5', { exact: true })).toBeVisible();
  const marker = await gantt
    .locator('.gantt-background__project-line')
    .boundingBox();
  expect(marker).not.toBeNull();
  const future = gantt.locator('.gantt-background__range--time');
  await expect(future).toHaveCSS('backdrop-filter', 'grayscale(1)');
  const shadedRange = await future.boundingBox();
  expect(shadedRange).not.toBeNull();
  expect(Math.abs(shadedRange!.x - marker!.x)).toBeLessThanOrEqual(1);
  for (const name of [
    'Review exceptional vendor accrual',
    'Recognize deferred revenue',
  ]) {
    const fill = gantt
      .getByRole('img', { name, exact: true })
      .locator('.fr-close-elapsed');
    const seam = await fill.evaluate((element) => {
      const { left, width } = element.getBoundingClientRect();
      const cutoff = parseFloat(
        element.style.getPropertyValue('--fr-close-cutoff'),
      );
      return left + (width * cutoff) / 100;
    });
    expect(seam).toBeGreaterThanOrEqual(marker!.x);
    expect(seam).toBeLessThanOrEqual(marker!.x + marker!.width);
  }
  const status = dropdown(close, 'Status for Close accounts payable');
  await expect(status).toHaveAttribute('data-value', 'Done');
  await status.click();
  await expect(status).toHaveAttribute('aria-expanded', 'true');
  const popupId = await status.getAttribute('aria-controls');
  await page
    .locator(`[id="${popupId}"]`)
    .getByRole('option', { name: 'In progress', exact: true })
    .click();
  await expect(summary.getByText('5 of 17 tasks complete')).toBeVisible();
  await expect(status).toHaveAttribute('data-value', 'In progress');
  await page.reload();
  await expect(status).toHaveAttribute('data-value', 'In progress');
});

test('variance and cash bridges reconcile and render native waterfall marks', async ({
  page,
}) => {
  await start(page);
  for (const [report, title] of [
    ['Profit & Loss', 'Variance bridge'],
    ['Cash Flow', 'Cash bridge'],
  ]) {
    if (report === 'Cash Flow') await tab(page, report).click();
    await page.getByRole('button', { name: title, exact: true }).click();
    const bridge = page.getByRole('region', { name: title });
    await expect(bridge.locator('.fr-chart-canvas svg').first()).toBeVisible();
    await expect(bridge.getByRole('status')).toHaveCount(0);
    await bridge.getByRole('button', { name: 'Close bridge' }).click();
    await expect(bridge).toHaveCount(0);
  }
});

test('copy selection uses unscaled numeric values from the actual and budget cells', async ({
  page,
  context,
}) => {
  await start(page);
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const revenue = await sourceRow(page, 'revenue');
  await grid(page).evaluate(async (node) => {
    await (node as HTMLRevoGridElement).setCellsFocus(
      { x: 0, y: 0 },
      { x: 1, y: 0 },
    );
  });
  await menu(page, 'Export').click();
  await page
    .getByRole('button', { name: 'Copy selection', exact: true })
    .click();
  await expect(
    page.getByRole('status').filter({ hasText: 'Selection copied' }),
  ).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    [revenue.cells.q1.actual! / 100, revenue.cells.q1.comparison! / 100].join(
      '\t',
    ),
  );
});

test('mobile inspection gives posting rows the workspace and returns to the statement', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page);
  const inspect = page.getByRole('button', { name: 'Inspect value' });
  await inspect.click();
  const panel = page.getByRole('complementary', {
    name: 'Financial value details',
  });
  await expect(
    panel.getByRole('heading', { name: 'Advertising', exact: true }),
  ).toBeInViewport();
  const posting = panel
    .getByRole('button', { name: /^\d{4}-\d{2}-\d{2} · Open journal JE-/ })
    .first();
  await expect(posting).toBeInViewport();
  await expect(
    panel.getByRole('columnheader', { name: 'Amount', exact: true }),
  ).toBeInViewport();
  const vendor = panel.getByRole('columnheader', {
    name: 'Vendor',
    exact: true,
  });
  await expect
    .poll(async () => (await vendor.boundingBox())?.width)
    .toBeGreaterThan(145);
  await expect(grid(page)).toBeHidden();
  await posting.press('Enter');
  await expect(panel.getByText('Debits equal credits')).toBeVisible();
  const journal = panel.getByRole('region', { name: 'Selected journal' });
  await expect(journal).toBeFocused();
  await journal.press('Escape');
  await expect(journal).toBeHidden();
  await expect(posting).toBeFocused();
  await expect(posting).toBeInViewport();
  await panel.getByRole('button', { name: 'Close details' }).click();
  await expect(inspect).toBeFocused();
  await page.waitForTimeout(600);
  await expect(inspect).toBeFocused();
  await expect(grid(page)).toBeVisible();
  await expect(
    grid(page).getByRole('columnheader', { name: 'Q2 2026' }),
  ).toBeVisible();
});

test('review list shares the period and opens the flagged account variance', async ({
  page,
}) => {
  await start(page);
  const review = page.getByRole('button', { name: /^[0-9]+ to review$/ });
  await review.click();
  const issues = page.getByRole('dialog', { name: /^[0-9]+ to review$/ });
  await expect(
    issues.getByText('YTD 2026 · Budget', { exact: true }),
  ).toBeVisible();
  await issues.getByRole('button', { name: /^Advertising/ }).click();
  const inspector = page.getByRole('complementary', {
    name: 'Financial value details',
  });
  await expect(
    inspector
      .getByRole('heading', { name: 'Advertising', exact: true })
      .first(),
  ).toBeVisible();
  await expect(inspector).toContainText('YTD 2026');
  await expect(review).toHaveAttribute('aria-expanded', 'false');
  await review.click();
  await issues
    .getByRole('button', { name: /^Unusual entry from Brightline Media/ })
    .click();
  await expect(
    inspector.getByRole('region', { name: 'Selected journal' }),
  ).toBeVisible();
  await review.click();
  await issues.getByRole('button', { name: /^Close task is late/ }).click();
  await expect(
    page.getByRole('region', { name: 'Period close plan' }),
  ).toBeVisible();
});
