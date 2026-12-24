import { dropdown, menu, selectDropdown } from './financial-reporting-ui';
import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import type {} from '@revolist/revogrid';

function grid(page: Page) {
  return page.locator('.fr-plan-grid');
}

function cell(page: Page, column: number) {
  const actualColumn = column + 5;
  return grid(page)
    .locator(
      `[role="gridcell"][aria-rowindex="3"][aria-colindex="${actualColumn}"]`,
    )
    .first();
}

async function values(page: Page) {
  return grid(page).evaluate((element: HTMLRevoGridElement) => {
    const row = element.source[0];
    return {
      june: Number(row['2026-06']),
      july: Number(row['2026-07']),
      august: Number(row['2026-08']),
    };
  });
}

function totals(page: Page) {
  return page.locator('.fr-plan-totals dd strong').allTextContents();
}

function status(page: Page) {
  return page.locator('.fr-plan-status');
}

async function open(page: Page) {
  await page.goto('/demo/financial-reporting?report=budget-forecast');
  await selectDropdown(
    dropdown(page, 'Planning layout'),
    'Legal entity accounts',
  );
  await expect(cell(page, 5)).toBeVisible();
}

async function paste(target: Locator, text: string) {
  await target.click();
  const activeGrid = grid(target.page());
  await expect
    .poll(() =>
      activeGrid.evaluate(async (element: HTMLRevoGridElement) => {
        const focus = await element.getFocused();
        return focus?.column?.prop;
      }),
    )
    .toEqual(
      await target.evaluate((element) => {
        const index = Number(element.getAttribute('aria-colindex')) - 9;
        return '2026-' + String(index + 6).padStart(2, '0');
      }),
    );
  await expect(activeGrid.locator('revogr-clipboard.hydrated')).toHaveCount(1);
  await target.evaluate((element, payload) => {
    const clipboardData = new DataTransfer();
    clipboardData.setData('text/plain', payload);
    element.dispatchEvent(
      new ClipboardEvent('paste', {
        clipboardData,
        bubbles: true,
        cancelable: true,
      }),
    );
  }, text);
}

test('advertising scenario raises spend and lowers EBITDA and earnings, with navigation-safe undo', async ({
  page,
}) => {
  await open(page);
  const initial = await totals(page);
  await menu(page, 'Adjust').click();
  await page.getByRole('button', { name: '+15%', exact: true }).click();
  await expect(status(page)).toContainText('increased 15%');
  const edited = await totals(page);
  const asNumber = (value: string) => Number(value.replace(/[^\d.]/g, ''));
  expect(asNumber(edited[0])).toBeGreaterThan(asNumber(initial[0]));
  expect(asNumber(edited[1])).toBeLessThan(asNumber(initial[1]));
  expect(asNumber(edited[2])).toBeLessThan(asNumber(initial[2]));
  const reports = page.getByRole('navigation', { name: 'Financial reports' });
  await reports.getByText('Profit & Loss', { exact: true }).click();
  await expect(
    page.getByRole('region', { name: 'Profit & Loss' }),
  ).toBeVisible();
  await reports.getByText('Budget & Forecast', { exact: true }).click();
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect.poll(() => totals(page)).toEqual(initial);
  await page.getByRole('button', { name: 'Redo', exact: true }).click();
  await expect.poll(() => totals(page)).toEqual(edited);
});

test('native edit evaluates the named baseline and commits local currency cents', async ({
  page,
}) => {
  await open(page);
  const before = await values(page);
  await cell(page, 5).dblclick();
  await grid(page).locator('input').fill('=ROUND(BASELINE*1.15,2)');
  await page.keyboard.press('Enter');
  await expect(status(page)).toHaveText('Forecast updated.');
  const result = await values(page);
  expect(result.july).toBeCloseTo(before.july * 1.15, 2);
  expect(result.june).toEqual(before.june);
  expect(result.august).toEqual(before.august);
});

test('two-row paste commits as one undoable change', async ({ page }) => {
  await open(page);
  const original = await values(page);
  await paste(cell(page, 5), '12,345.50\t6,789.32\n456.32\t1,236.99');
  await expect(status(page)).toHaveText('4 forecast cells updated.');
  expect(await values(page)).toEqual({
    june: original.june,
    july: 12345.5,
    august: 6789.32,
  });
  const second = await grid(page).evaluate(
    (element: HTMLRevoGridElement) => element.source[1]['2026-08'],
  );
  expect(second).toEqual(1236.99);
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect.poll(() => values(page)).toEqual(original);
});

test('paste across protected historical and editable columns leaves both untouched', async ({
  page,
}) => {
  await open(page);
  const initial = await values(page);
  await paste(cell(page, 4), '123\t456');
  await expect(status(page)).toContainText('protected cells');
  expect(await values(page)).toEqual(initial);
  await expect(
    page.getByRole('button', { name: 'Undo', exact: true }),
  ).toBeDisabled();
});

test('invalid input in a forecast range rejects the entire paste', async ({
  page,
}) => {
  await open(page);
  const initial = await values(page);
  await paste(cell(page, 5), '456\twrong');
  await expect(status(page)).toContainText('Enter an amount');
  expect(await values(page)).toEqual(initial);
});

test('custom scenario copies the current scenario and persists values after reload', async ({
  page,
}) => {
  await open(page);
  await selectDropdown(dropdown(page, 'Forecast scenario'), 'Optimistic');
  const original = await values(page);
  await menu(page, 'Manage scenario').click();
  await page.getByLabel('New scenario name').fill('Board reforecast');
  await page.getByRole('button', { name: 'Save a copy' }).click();
  await expect(dropdown(page, 'Forecast scenario')).toHaveAttribute(
    'data-value',
    'Board reforecast',
  );
  expect(await values(page)).toEqual(original);
  await paste(cell(page, 5), '1200000\t1250000');
  await expect(status(page)).toHaveText('2 forecast cells updated.');
  await page.reload();
  await expect(dropdown(page, 'Forecast scenario')).toHaveAttribute(
    'data-value',
    'Board reforecast',
  );
  await expect
    .poll(() => values(page))
    .toEqual({ june: original.june, july: 1200000, august: 1250000 });
  const savedTotals = await totals(page);
  const savedAnnual = await grid(page).evaluate(
    (element: HTMLRevoGridElement) => element.source[0].annualScenario,
  );
  await selectDropdown(dropdown(page, 'Forecast scenario'), 'Base Case');
  await selectDropdown(
    dropdown(page, 'Compare forecast to'),
    'Board reforecast',
  );
  await expect(page.locator('.fr-plan-totals dd small')).toHaveText(
    savedTotals.map((amount) => `vs ${amount}`),
  );
  await expect
    .poll(() =>
      grid(page).evaluate(
        (element: HTMLRevoGridElement) => element.source[0].annualBaseline,
      ),
    )
    .toBe(savedAnnual);
  await selectDropdown(dropdown(page, 'Forecast scenario'), 'Board reforecast');
  await menu(page, 'Manage scenario').click();
  await page.getByRole('button', { name: 'Reset scenario' }).click();
  await expect(status(page)).toContainText('Scenario reset');
  await expect.poll(() => values(page)).toEqual(original);
});

test('escaping an editor leaves its value unchanged and focus survives to keyboard navigation', async ({
  page,
}) => {
  await open(page);
  const original = await values(page);
  await cell(page, 5).dblclick();
  await grid(page).locator('input').fill('12');
  await page.keyboard.press('Escape');
  await expect(grid(page).locator('input')).toHaveCount(0);
  expect(await values(page)).toEqual(original);
  const focused = () =>
    grid(page).evaluate(async (element: HTMLRevoGridElement) => {
      const focus = await element.getFocused();
      return focus ? { x: focus.cell.x, y: focus.cell.y } : null;
    });
  const immediate = await focused();
  expect(immediate).not.toBeNull();
  await page.waitForTimeout(600);
  expect(await focused()).toEqual(immediate);
  await page.keyboard.press('ArrowRight');
  await expect.poll(focused).toEqual({ x: immediate!.x + 1, y: immediate!.y });
});

test('custom adjustment applies to the selected legal-entity account and is undone atomically', async ({
  page,
}) => {
  await open(page);
  const original = await values(page);
  await cell(page, 5).click();
  await menu(page, 'Adjust').click();
  await page.getByRole('spinbutton', { name: 'Percent change' }).fill('-7.25');
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(status(page)).toContainText('decreased 7.25%');
  const adjusted = await values(page);
  expect(adjusted.june).toBe(original.june);
  expect(adjusted.july).toBe(
    Math.round((original.july * 100 * 9275) / 10000) / 100,
  );
  expect(adjusted.august).toBe(
    Math.round((original.august * 100 * 9275) / 10000) / 100,
  );
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect.poll(() => values(page)).toEqual(original);
});

async function editConsolidated(
  page: Page,
  id: string,
  month: string,
  value: string,
) {
  const focus = await grid(page).evaluate(
    async (element: HTMLRevoGridElement, { id, month }) => {
      const rows = await element.getSource();
      const columns = (await element.getColumns()).filter(({ pin }) => !pin);
      const y = rows.findIndex((row) => row.id === id);
      const x = columns.findIndex(({ prop }) => prop === month);
      await element.scrollToRow(y);
      await element.scrollToColumnProp(month);
      await element.setCellsFocus({ x, y }, { x, y });
      return { x, y };
    },
    { id, month },
  );
  const selected = grid(page)
    .locator(
      `[role="gridcell"][aria-colindex="${focus.x + 2}"][aria-rowindex="${focus.y + 3}"]`,
    )
    .first();
  await selected.dblclick();
  const edit = grid(page).locator('input:visible').first();
  await edit.fill(value);
  await edit.press('Enter');
}

test('consolidated forecast edits allocate across selected entities and update the income statement', async ({
  page,
}) => {
  await page.goto('/demo/financial-reporting?report=budget-forecast');
  const scope = page.getByRole('region', {
    name: 'Budget and forecast workspace',
  });
  await expect(dropdown(scope, 'Planning layout')).toHaveAttribute(
    'data-value',
    'consolidated',
  );
  await expect(
    grid(page).getByRole('button', { name: 'Collapse Sales & Marketing' }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Start free trial', exact: true }),
  ).toHaveCount(0);
  const target = 160000;
  const getAmount = () =>
    grid(page).evaluate(
      async (element: HTMLRevoGridElement) =>
        (await element.getSource()).find((row) => row.id === 'advertising')?.[
          '2026-07'
        ],
    );
  const initial = await getAmount();
  const originalFY = await grid(page).evaluate(
    async (element: HTMLRevoGridElement) =>
      (await element.getSource()).find((row) => row.id === 'advertising')
        ?.annualScenario,
  );
  await editConsolidated(page, 'advertising', '2026-07', String(target));
  await expect.poll(getAmount).toBe(target);
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect.poll(getAmount).toBe(initial);
  await page.getByRole('button', { name: 'Redo', exact: true }).click();
  await expect.poll(getAmount).toBe(target);
  await selectDropdown(
    dropdown(page, 'Planning layout'),
    'Legal entity accounts',
  );
  const amounts = await grid(page).evaluate(
    async (element: HTMLRevoGridElement) =>
      (await element.getSource())
        .filter((row) => row.account === 'Advertising')
        .map((row) => row['2026-07']),
  );
  expect(amounts).toHaveLength(4);
  expect(amounts.every((amount) => amount > 0)).toBe(true);
  await page
    .getByRole('navigation', { name: 'Financial reports' })
    .getByRole('button', { name: 'Profit & Loss' })
    .click();
  const actual = await page
    .locator('.fr-statement revo-grid')
    .evaluate(
      async (element: HTMLRevoGridElement) =>
        (await element.getSource()).find((row) => row.id === 'advertising')
          ?.cells.fy.actual,
    );
  expect(actual).toBe(
    Math.round(originalFY * 100) + Math.round((target - initial) * 100),
  );
});

test('subscription assumptions change only the selected future month and undo cleanly', async ({
  page,
}) => {
  await page.goto('/demo/financial-reporting?report=budget-forecast');
  const amounts = () =>
    grid(page).evaluate(async (element: HTMLRevoGridElement) => {
      const rows = await element.getSource();
      const [driver, subscription, expense] = [
        'subscription-growth',
        'enterprise-subscriptions',
        'advertising',
      ].map((id) => rows.find((row) => row.id === id));
      return {
        driver: driver?.['2026-07'],
        july: subscription?.['2026-07'],
        august: subscription?.['2026-08'],
        june: subscription?.['2026-06'],
        expense: expense?.['2026-07'],
      };
    });
  await expect(
    grid(page).getByText('Subscription growth', { exact: true }),
  ).toBeVisible();
  const original = await amounts();
  await editConsolidated(page, 'subscription-growth', '2026-07', '12.5%');
  await expect.poll(async () => (await amounts()).driver).toBe(12.5);
  const updated = await amounts();
  expect(updated.july).toBeGreaterThan(original.july);
  expect(updated.august).toBe(original.august);
  expect(updated.june).toBe(original.june);
  expect(updated.expense).toBe(original.expense);
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect.poll(amounts).toEqual(original);
  await page.getByRole('button', { name: 'Redo', exact: true }).click();
  await expect.poll(amounts).toEqual(updated);
});

test('a consolidated paste crossing a locked subtotal rejects the entire range', async ({
  page,
}) => {
  await page.goto('/demo/financial-reporting?report=budget-forecast');
  const growth = grid(page).getByText('Subscription growth', { exact: true });
  await expect(growth).toBeVisible();
  await grid(page).evaluate(async (element: HTMLRevoGridElement) => {
    await element.setCellsFocus({ x: 6, y: 0 }, { x: 6, y: 0 });
  });
  const first = grid(page)
    .locator('[role="gridcell"][aria-colindex="8"][aria-rowindex="3"]')
    .first();
  await first.click();
  await first.evaluate((element) => {
    const clipboardData = new DataTransfer();
    clipboardData.setData('text/plain', '15\n20\n999000');
    element.dispatchEvent(
      new ClipboardEvent('paste', {
        clipboardData,
        bubbles: true,
        cancelable: true,
      }),
    );
  });
  await expect(status(page)).toContainText('paste crosses protected rows');
  await expect(
    page.getByRole('button', { name: 'Undo', exact: true }),
  ).toBeDisabled();
});
