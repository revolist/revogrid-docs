import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import type {} from '@revolist/revogrid';

function grid(page: Page) {
  return page.locator('.fr-plan-grid');
}

function cell(page: Page, column: number) {
  return grid(page)
    .locator(`[role="gridcell"][aria-rowindex="2"][aria-colindex="${column}"]`)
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
  await page.goto('/demo/financial-reporting-app?report=budget-forecast');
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
        const index = Number(element.getAttribute('aria-colindex')) - 4;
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
  await page.getByRole('button', { name: 'Increase advertising 15%' }).click();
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
  await page.getByLabel('Forecast scenario').selectOption('Optimistic');
  const original = await values(page);
  await page.getByText('Manage scenario', { exact: true }).click();
  await page.getByLabel('New scenario name').fill('Board reforecast');
  await page.getByRole('button', { name: 'Save a copy' }).click();
  await expect(page.getByLabel('Forecast scenario')).toHaveValue(
    'Board reforecast',
  );
  expect(await values(page)).toEqual(original);
  await paste(cell(page, 5), '1200000\t1250000');
  await expect(status(page)).toHaveText('2 forecast cells updated.');
  await page.reload();
  await expect(page.getByLabel('Forecast scenario')).toHaveValue(
    'Board reforecast',
  );
  await expect
    .poll(() => values(page))
    .toEqual({ june: original.june, july: 1200000, august: 1250000 });
  const savedTotals = await totals(page);
  await page.getByLabel('Forecast scenario').selectOption('Base Case');
  await page
    .getByLabel('Compare forecast to')
    .selectOption({ label: 'Board reforecast' });
  await expect(page.locator('.fr-plan-totals dd small')).toHaveText(
    savedTotals.map((amount) => `vs ${amount}`),
  );
  await page.getByLabel('Forecast scenario').selectOption('Board reforecast');
  await page.getByText('Manage scenario', { exact: true }).click();
  await page.getByRole('button', { name: 'Reset scenario' }).click();
  await expect(status(page)).toContainText('Scenario reset');
  expect((await values(page)).july).not.toEqual(1200000);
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
