import { expect, test, type Locator } from '@playwright/test';

const article = '/blog/tanstack-table-vs-react-data-grid';

test.describe.configure({ timeout: 60_000 });

test.beforeEach(async ({ page, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  await page.route('**/*', (route) =>
    new URL(route.request().url()).origin === origin
      ? route.continue()
      : route.abort(),
  );
  await page.goto(article, { waitUntil: 'domcontentloaded' });
});

async function pasteText(target: Locator, text: string) {
  await target.evaluate((element, value) => {
    const clipboardData = new DataTransfer();
    clipboardData.setData('text/plain', value);
    element.dispatchEvent(
      new ClipboardEvent('paste', {
        bubbles: true,
        cancelable: true,
        clipboardData,
      }),
    );
  }, text);
}

for (const library of ['TanStack Table', 'RevoGrid'] as const) {
  test(`${library} validates inventory edits and saves by SKU through a rejection and retry`, async ({
    page,
  }) => {
    await page.getByRole('button', { name: library, exact: true }).click();
    const panel = page.getByRole('region', { name: library, exact: true });
    const search = panel.getByRole('searchbox', { name: 'Search inventory' });
    const status = panel.getByRole('status');
    const pending = panel
      .locator('.inventory-evidence div')
      .filter({ hasText: 'Pending rows' })
      .locator('dd');
    const saved = panel
      .locator('.inventory-evidence div')
      .filter({ hasText: 'Saved packing tape' })
      .locator('dd');
    const request = panel.locator('.inventory-last-request code');
    const save = panel.getByRole('button', { name: 'Save changes' });
    const reload = panel.getByRole('button', { name: 'Reload saved values' });
    const hardware = panel.getByRole('checkbox', { name: 'Hardware only' });
    const isGrid = library === 'RevoGrid';

    await search.fill('SUP-2');
    await expect(panel.getByText('2 matching rows')).toBeVisible();

    function quantity(sku: string) {
      return isGrid
        ? panel
            .getByRole('row')
            .filter({ has: page.getByText(sku, { exact: true }) })
            .getByRole('gridcell')
            .filter({
              has: page.locator(
                '.inventory-grid-number, .inventory-grid-draft',
              ),
            })
            .first()
        : panel.getByRole('textbox', { name: `Quantity for ${sku}` });
    }

    async function edit(sku: string, value: string) {
      const cell = quantity(sku);
      if (isGrid) await cell.dblclick();
      const input = isGrid ? panel.locator('revo-grid input') : cell;
      await input.fill(value);
      await input.press('Enter');
    }

    async function expectQuantity(sku: string, value: string) {
      if (isGrid) await expect(quantity(sku)).toHaveText(value);
      else await expect(quantity(sku)).toHaveValue(value);
    }

    await edit('SUP-203', '-4');
    await expect(status).toContainText('whole number from 0 to 999');
    await expectQuantity('SUP-203', '12');
    await expect(pending).toHaveText('0');

    await edit('SUP-203', '15');
    await expectQuantity('SUP-203', '15');
    await edit('SUP-203', '12');
    await expect(pending).toHaveText('0');

    const sort = isGrid
      ? panel.getByRole('columnheader', { name: 'Quantity' })
      : panel.getByRole('button', { name: 'Sort quantity' });
    await sort.click();
    await expect(
      panel
        .getByRole('row')
        .filter({ hasText: /SUP-20|SUP-21/ })
        .first(),
    ).toContainText('SUP-219');

    const shippingQuantity = quantity('SUP-219');
    await shippingQuantity.click();
    await pasteText(shippingQuantity, '11\n-1');
    await expect(status).toContainText('No quantities changed');
    await expectQuantity('SUP-219', '8');
    await expectQuantity('SUP-203', '12');

    await shippingQuantity.click();
    await pasteText(shippingQuantity, '11\n21');
    await expect(status).toContainText('Pasted quantities into 2 rows');
    await expectQuantity('SUP-219', '11');
    await expectQuantity('SUP-203', '21');
    await expect(pending).toHaveText('2');

    await hardware.check();
    await expect(
      panel.getByText('No items match these filters.'),
    ).toBeVisible();
    await expect(pending).toHaveText('2');
    await save.click();
    await expect(status).toContainText('Save rejected');
    const payload =
      '[{"sku":"SUP-219","quantity":11},{"sku":"SUP-203","quantity":21}]';
    await expect(request).toHaveText(payload);
    await expect(saved).toHaveText('12');

    await panel.getByRole('button', { name: 'Retry save' }).click();
    await expect(status).toContainText('Save accepted');
    await expect(request).toHaveText(payload);
    await expect(pending).toHaveText('0');
    await expect(saved).toHaveText('21');
    await reload.click();
    await search.fill('SUP-203');
    await expectQuantity('SUP-203', '21');
  });

  test(`${library} limits mounted rows at 100,000 records`, async ({
    page,
  }) => {
    await page.getByRole('button', { name: library, exact: true }).click();
    const panel = page.getByRole('region', { name: library, exact: true });
    await page.getByLabel('Dataset size').selectOption('100000');
    await expect(panel.getByText('100,000 matching rows')).toBeVisible();
    await expect(panel.locator('.inventory-observations')).toHaveText(
      /^(?:[1-9]|[1-9]\d) data rows mounted$/,
    );
    await expect(
      page.locator('.inventory-comparison > .inventory-observations'),
    ).toContainText(/~\d+ ms/);
    await panel
      .getByRole('searchbox', { name: 'Search inventory' })
      .fill('INV-99996');
    await expect(panel.getByText('1 matching rows')).toBeVisible();
    await expect(panel.getByText('INV-99996', { exact: true })).toBeVisible();
  });
}
