import { expect, test } from '@playwright/test';

const samples = [
  ['Clipboard', 'Aurora 120'],
  ['Editing', 'Meridian Alloys'],
  ['Filtering', 'Nordlys Telecom'],
  ['Structure', 'Oslo Storgata'],
  ['Grouping', 'Warehouse automation'],
  ['Tree', 'Schema mapping'],
  ['Remote', 'ORD-1119'],
] as const;

test('each displayed example mounts independently and demonstrates its workflow', async ({
  page,
}) => {
  await page.goto('/excel-data-grid', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.excel-landing')).toBeVisible();
  const harnessPath = '/tests/e2e/docs/workflow-example-harness.ts';
  await page.evaluate(async (path) => {
    await import(/* @vite-ignore */ path);
  }, harnessPath);
  for (const [name, firstValue] of samples) {
    await page.evaluate(
      async ({ path, example }) => {
        const { mountExample } = await import(/* @vite-ignore */ path);
        mountExample(example);
      },
      { path: harnessPath, example: name },
    );
    const sample = page.locator('#workflow-example-test');
    const grid = sample.locator('revo-grid');
    await expect(grid).toBeVisible();
    await expect(grid).toContainText(firstValue);

    if (name === 'Clipboard') {
      await expect
        .poll(() => grid.evaluate((el: HTMLRevoGridElement) => el.range))
        .toBe(true);
    } else if (name === 'Editing') {
      const cell = grid
        .locator(
          'revogr-viewport-scroll.rgCol .rgCell[data-rgrow="0"][data-rgcol="0"]',
        )
        .first();
      await cell.dblclick();
      await grid.locator('revogr-edit input').fill('Updated supplier');
      await grid.locator('revogr-edit input').press('Enter');
      await expect(cell).toHaveText('Updated supplier');
    } else if (name === 'Filtering') {
      await grid
        .getByRole('textbox', { name: 'Filter Customer' })
        .fill('Nordlys');
      await expect(grid).toContainText('Nordlys Telecom');
      await expect(grid).not.toContainText('Aurora Capital');
    } else if (name === 'Structure') {
      await expect
        .poll(() =>
          grid.evaluate((el: HTMLRevoGridElement) => el.canMoveColumns),
        )
        .toBe(true);
      await expect(
        grid.locator('revogr-data[type="rgRow"][col-type="colPinStart"]'),
      ).toBeVisible();
    } else if (name === 'Grouping') {
      await grid.locator('button').first().click();
      await expect(grid).not.toContainText('Warehouse automation');
    } else if (name === 'Tree') {
      await grid.locator('button[aria-expanded="true"]').first().click();
      await expect(grid).not.toContainText('Schema mapping');
    } else if (name === 'Remote') {
      await sample.getByRole('button', { name: 'Paging', exact: true }).click();
      await expect(sample.getByText('Page 1', { exact: false })).toBeVisible();
      await sample.getByRole('button', { name: 'Next', exact: true }).click();
      await expect(sample.getByText('Page 2', { exact: false })).toBeVisible();
      await expect(sample.locator('revo-grid')).toContainText('ORD-1099');
      await sample.getByPlaceholder('Customer').fill('Aurora');
      await expect(sample.getByText('Page 1', { exact: false })).toBeVisible();
      await expect(sample.locator('revo-grid')).not.toContainText(
        'Brightwater',
      );
    }
  }
});

test('each carousel code view displays its complete focused example', async ({
  page,
}) => {
  await page.goto('/excel-data-grid', { waitUntil: 'domcontentloaded' });
  const carousel = page.locator('.excel-workflow-carousel');
  const workflows = [
    ['Copy and paste from Excel', 'DataGridFormattingPlugin'],
    ['Spreadsheet editing', 'ColumnDropdown'],
    ['Filtering and sorting', 'FilterHeaderPlugin'],
    ['Rows and columns', 'RowOrderPlugin'],
    ['Grouping', 'const grouping'],
    ['Tree data', 'TreeDataPlugin'],
    ['Remote data', 'InfinityScrollPlugin'],
  ] as const;
  for (const [title, feature] of workflows) {
    await carousel.getByRole('tab', { name: new RegExp(title) }).click();
    const panel = carousel.getByRole('tabpanel');
    await panel.getByRole('button', { name: 'Code', exact: true }).click();
    const code = panel.locator('.workflow-source');
    await expect(code).toContainText('import RevoGrid');
    await expect(code).toContainText('<template>');
    await expect(code).toContainText(feature);
    await expect(code).not.toContainText('ExcelLandingContent');
  }
});
