import { expect, test } from '@playwright/test';

for (const route of ['/demo/excel', '/excel-data-grid']) {
  test(`workbook formula bar picks a cell on ${route}`, async ({ page }) => {
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    const workbook = page.locator('.excel-workbook-demo');
    const grid = workbook.locator('revo-grid[aria-label="Budget"]');
    const cell = (row: number, col: number) =>
      grid
        .locator(
          `revogr-viewport-scroll.rgCol .rgCell[data-rgrow="${row}"][data-rgcol="${col}"]`,
        )
        .first();
    await cell(4, 5).click();
    const input = workbook.locator('.northstar-formula-host input');
    await input.fill('=');
    await cell(4, 1).click();
    await expect(input).toHaveValue('=B5');
    await input.press('Enter');
    await expect
      .poll(async () =>
        grid.evaluate((el: HTMLRevoGridElement) => el.source[4]?.F),
      )
      .toBe('=B5');
    await expect(cell(4, 5)).toContainText('1,200');
  });

  test(`workbook editor sizing and Escape cancellation on ${route}`, async ({
    page,
  }) => {
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    const workbook = page.locator('.excel-workbook-demo');
    const grid = workbook.locator('revo-grid[aria-label="Budget"]');
    const cell = (row: number, col: number) =>
      grid
        .locator(
          `revogr-viewport-scroll.rgCol .rgCell[data-rgrow="${row}"][data-rgcol="${col}"]`,
        )
        .first();
    await cell(4, 5).dblclick();
    const editor = grid.locator('revogr-edit input');
    await expect(editor).toHaveCSS(
      'font-size',
      await cell(4, 5).evaluate((el) => getComputedStyle(el).fontSize),
    );
    await editor.press('Escape');

    for (const [row, col] of [
      [3, 2],
      [4, 5],
    ]) {
      await cell(row, col).click();
      const input = workbook.locator('.northstar-formula-host input');
      const original = await input.inputValue();
      await input.fill('=');
      await cell(4, 1).click();
      await expect(input).toHaveValue('=B5');
      await input.press('Escape');
      await expect(input).toHaveValue(original);
      await expect(cell(row, col)).toBeFocused();
    }
  });
}

test('workbook cell editor picks a range and calculates it', async ({
  page,
}) => {
  await page.goto('/demo/excel', { waitUntil: 'domcontentloaded' });
  const grid = page.locator(
    '.excel-workbook-demo revo-grid[aria-label="Budget"]',
  );
  const cell = (row: number, col: number) =>
    grid
      .locator(
        `revogr-viewport-scroll.rgCol .rgCell[data-rgrow="${row}"][data-rgcol="${col}"]`,
      )
      .first();
  await cell(4, 5).dblclick();
  const editor = grid.locator('revogr-edit input');
  await expect(editor).toBeVisible();
  await editor.fill('=SUM(');
  const start = await cell(4, 1).boundingBox();
  const end = await cell(4, 2).boundingBox();
  if (!start || !end) throw new Error('Reference cells are not visible');
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(end.x + end.width / 2, end.y + end.height / 2, {
    steps: 5,
  });
  await page.mouse.up();
  await expect(editor).toHaveValue('=SUM(B5:C5');
  await editor.press('End');
  await editor.type(')');
  await editor.press('Enter');
  await expect
    .poll(async () =>
      grid.evaluate((el: HTMLRevoGridElement) => el.source[4]?.F),
    )
    .toBe('=SUM(B5:C5)');
  await expect(cell(4, 5)).toContainText('2,460');
});

test('collaboration spreadsheet can pick a cell while editing a formula', async ({
  page,
}) => {
  await page.goto('/demo/collaboration', { waitUntil: 'domcontentloaded' });
  const grid = page.locator('revo-grid.spreadsheet-grid');
  const cell = (row: number, col: number) =>
    grid
      .locator(
        `revogr-viewport-scroll.rgCol .rgCell[data-rgrow="${row}"][data-rgcol="${col}"]`,
      )
      .first();
  await cell(0, 3).dblclick();
  const editor = grid.locator('revogr-edit input');
  await expect(editor).toBeVisible();
  await editor.fill('=');
  await cell(1, 2).click();
  await expect(editor).toHaveValue('=C2');
  await editor.press('Escape');
  await cell(0, 3).click();
  const formula = page.locator('.spreadsheet-formula-editor input');
  await formula.click();
  await formula.press('ControlOrMeta+A');
  await formula.pressSequentially('=');
  await cell(1, 2).click();
  await expect(formula).toHaveValue('=C2');
  await formula.press('Escape');
});

test('cross-sheet formula references survive worksheet switches and calculate', async ({
  page,
}) => {
  await page.goto('/demo/excel', { waitUntil: 'domcontentloaded' });
  const workbook = page.locator('.excel-workbook-demo');
  const grid = (name: string) =>
    workbook.locator(`revo-grid[aria-label="${name}"]`);
  const cell = (name: string, row: number, col: number) =>
    grid(name)
      .locator(
        `revogr-viewport-scroll.rgCol .rgCell[data-rgrow="${row}"][data-rgcol="${col}"]`,
      )
      .first();
  const tab = (name: string) =>
    workbook.locator('.rv-worksheet-tabs__tab').filter({ hasText: name });
  await cell('Budget', 4, 5).click();
  await workbook.locator('.northstar-formula-host input').fill('=');
  await tab('Revenue').click();
  const draft = workbook.locator('.northstar-reference-draft');
  await expect(draft).toBeVisible();
  await cell('Revenue', 3, 1).click();
  await expect(draft).toHaveValue('=Revenue!B4');
  await draft.press('End');
  await draft.pressSequentially('+');
  await tab('Expenses').click();
  await cell('Expenses', 1, 3).click();
  await expect(draft).toHaveValue('=Revenue!B4+Expenses!D2');
  await draft.press('Enter');
  await expect(grid('Budget')).toBeVisible();
  await expect
    .poll(() =>
      grid('Budget').evaluate((el: HTMLRevoGridElement) => el.source[4]?.F),
    )
    .toBe('=Revenue!B4+Expenses!D2');
  await expect(cell('Budget', 4, 5)).toContainText('25,600');
});

test('cross-sheet range selection from a cell editor can be cancelled', async ({
  page,
}) => {
  await page.goto('/excel-data-grid', { waitUntil: 'domcontentloaded' });
  const workbook = page.locator('.excel-workbook-demo');
  const grid = (name: string) =>
    workbook.locator(`revo-grid[aria-label="${name}"]`);
  const cell = (name: string, row: number, col: number) =>
    grid(name)
      .locator(
        `revogr-viewport-scroll.rgCol .rgCell[data-rgrow="${row}"][data-rgcol="${col}"]`,
      )
      .first();
  await cell('Budget', 4, 5).dblclick();
  await grid('Budget').locator('revogr-edit input').fill('=SUM(');
  await workbook
    .locator('.rv-worksheet-tabs__tab')
    .filter({ hasText: 'Revenue' })
    .click();
  const draft = workbook.locator('.northstar-reference-draft');
  await expect(draft).toBeVisible();
  const start = await cell('Revenue', 3, 1).boundingBox();
  const end = await cell('Revenue', 3, 2).boundingBox();
  if (!start || !end) throw new Error('Reference cells are not visible');
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(end.x + end.width / 2, end.y + end.height / 2, {
    steps: 5,
  });
  await page.mouse.up();
  await expect(draft).toHaveValue('=SUM(Revenue!B4:C4');
  await draft.press('Escape');
  await expect(grid('Budget')).toBeVisible();
  await expect
    .poll(() =>
      grid('Budget').evaluate((el: HTMLRevoGridElement) => el.source[4]?.F),
    )
    .toBe(1460);
});
