import { expect, test } from '@playwright/test';

const frameworkApiExamples = {
  react: 'gridRef.current',
  vue: 'gridRef.value.$el',
  angular: 'standalone: true',
  svelte: '{#if browser}',
};

for (const [framework, apiExample] of Object.entries(frameworkApiExamples)) {
  test(`${framework} capabilities select one card and display its preview`, async ({
    page,
  }) => {
    await page.goto(`/${framework}-data-grid`);

    const section = page.locator('#capabilities');
    const tabs = section.getByRole('tab');
    const panel = section.getByRole('tabpanel');
    const grid = panel.locator('revo-grid');
    await expect(grid).toBeVisible();
    await expect(tabs).toHaveCount(6);
    await expect(section.getByRole('tab', { selected: true })).toHaveCount(1);

    const snippets = {
      'virtual-scroll': { code: '100_000', cell: 'Row' },
      editing: { code: 'CellReferencePlugin', cell: 'Monitor stand' },
      'cell-renderers': { code: 'cellTemplate:', cell: 'On track' },
      'custom-editors': { code: 'QuantityEditor', cell: 'Quantity' },
      'framework-api': { code: apiExample, cell: 'Price' },
    };

    for (const [id, { code, cell }] of Object.entries(snippets)) {
      const tab = section.locator(`#rg-showcase-tab-${id}`);
      await tab.click();

      await expect(tab).toHaveAttribute('aria-selected', 'true');
      await expect(section.getByRole('tab', { selected: true })).toHaveCount(1);
      await expect(section.locator('.rg-showcase-feature.active')).toHaveCount(
        1,
      );
      await expect(panel).toHaveAttribute(
        'aria-labelledby',
        (await tab.getAttribute('id'))!,
      );
      await expect(panel).toHaveAttribute(
        'id',
        (await tab.getAttribute('aria-controls'))!,
      );
      await expect(grid.getByText(cell, { exact: true }).first()).toBeVisible();
      await expect(panel.locator('code')).toContainText(code);
      await expect
        .poll(() =>
          panel
            .locator('code .line span')
            .evaluateAll(
              (tokens) =>
                new Set(
                  tokens.map((token) => (token as HTMLElement).style.color),
                ).size,
            ),
        )
        .toBeGreaterThan(1);
    }

    const licensing = section.getByRole('tab', {
      name: /production licensing/i,
    });
    await licensing.click();
    await expect(licensing).toHaveAttribute('aria-selected', 'true');
    await expect(section.getByRole('tab', { selected: true })).toHaveCount(1);
    await expect(
      grid.getByText('Northstar Labs', { exact: true }),
    ).toBeVisible();
    await expect(panel.locator('code')).toHaveCount(0);
    await expect(
      panel.getByRole('link', { name: 'Compare plans' }),
    ).toHaveAttribute('href', '/pricing');
  });
}

test('virtual scrolling, numeric editing, and grid API controls work in the live Vue previews', async ({
  page,
}) => {
  await page.goto('/vue-data-grid');
  const section = page.locator('#capabilities');
  const grid = section.locator('revo-grid');
  await expect(grid.getByText('Monitor stand', { exact: true })).toBeVisible();

  await section.locator('#rg-showcase-tab-virtual-scroll').click();
  await expect(grid.getByText('Row', { exact: true })).toBeVisible();
  await grid.evaluate(async (element: HTMLRevoGridElement) => {
    await element.scrollToRow(90_000);
  });
  await expect(grid.getByText('90001', { exact: true })).toBeVisible();

  await section.locator('#rg-showcase-tab-custom-editors').click();
  const quantity = grid.locator('[data-rgrow="0"][data-rgcol="1"]');
  await quantity.dblclick();
  const editor = grid.locator('revogr-edit input[aria-label="Quantity"]');
  await expect(editor).toHaveValue('18');
  await editor.fill('19');
  await editor.press('Enter');
  await expect(quantity).toHaveText('19');

  await section.locator('#rg-showcase-tab-framework-api').click();
  await section.getByRole('button', { name: 'Edit first price' }).click();
  await expect(grid.locator('revogr-edit input')).toHaveValue('124');
});
