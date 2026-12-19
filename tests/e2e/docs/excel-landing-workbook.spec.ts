import { expect, test } from '@playwright/test';
import readWorkbook from 'read-excel-file/node';
import writeWorkbook from 'write-excel-file/node';

test('Excel landing preview evaluates cross-sheet edits and preserves undo', async ({
  page,
}) => {
  await page.goto('/excel-data-grid');
  const workbook = page.locator('#workbook');
  const summary = workbook.locator(
    '.xl-forecast-grid revo-grid[aria-label="Summary worksheet"]',
  );
  const history = workbook.getByRole('group', { name: 'History' });
  const undo = history.getByRole('button', { name: 'Undo edit' });
  const redo = history.getByRole('button', { name: 'Redo edit' });
  await expect(undo).toBeDisabled();
  await expect(redo).toBeDisabled();
  await expect(summary.locator('[data-cell="E8"]')).toHaveText('$171,950');
  await workbook.getByRole('button', { name: 'Costs', exact: true }).click();
  const costs = workbook.locator(
    '.xl-forecast-grid revo-grid[aria-label="Costs worksheet"]',
  );
  await costs.locator('[data-cell="E2"]').dblclick();
  const editor = costs.locator('revogr-edit input');
  await editor.fill('10000');
  await editor.press('Enter');
  await workbook.getByRole('button', { name: 'Summary', exact: true }).click();
  await expect(summary.locator('[data-cell="E8"]')).toHaveText('$172,750');
  await undo.click();
  await expect(summary.locator('[data-cell="E8"]')).toHaveText('$171,950');
  await redo.click();
  await expect(summary.locator('[data-cell="E8"]')).toHaveText('$172,750');
});

test('Excel landing preview exports and reimports a workbook and rejects the wrong type', async ({
  page,
}) => {
  await page.goto('/excel-data-grid');
  const workbook = page.locator('#workbook');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    workbook.getByRole('button', { name: 'Export .xlsx', exact: true }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('q3-forecast.xlsx');
  const file = workbook.locator('input[type="file"]');
  const path = await download.path();
  if (!path) throw new Error('Workbook download did not produce a file');
  const saved = await readWorkbook(path);
  expect(saved.map(({ sheet }) => sheet)).toEqual([
    'Summary',
    'Revenue',
    'Costs',
  ]);
  expect(saved[0].data[7][4]).toBe(171950);
  const fs = await import('node:fs/promises');
  await file.setInputFiles({
    name: 'round-trip.xlsx',
    mimeType:
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    buffer: await fs.readFile(path),
  });
  await expect(
    workbook
      .getByRole('status')
      .filter({ hasText: 'Worksheet values loaded in this browser.' }),
  ).toBeVisible();
  const imported = workbook.locator('.xl-imported-workbook');
  const nativeGrid = imported.locator('revo-grid');
  await expect(nativeGrid).toBeVisible();
  await expect(
    imported.locator('.xl-imported-tabs').getByText('Summary', { exact: true }),
  ).toBeVisible();
  await expect(
    nativeGrid.getByText('Net after costs', { exact: true }),
  ).toBeVisible();
  await file.setInputFiles({
    name: 'invalid.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('not a workbook'),
  });
  await expect(
    workbook.getByRole('status').filter({ hasText: 'Choose an .xlsx file' }),
  ).toBeVisible();
  await expect(nativeGrid).toBeVisible();
  await workbook.getByRole('button', { name: 'Back to forecast' }).click();
  await expect(nativeGrid).toHaveCount(0);
  await expect(
    workbook.locator(
      '.xl-forecast-grid revo-grid[aria-label="Summary worksheet"]',
    ),
  ).toBeVisible();
});

test('Excel landing reads typed workbook values and exports the selected sheet only', async ({
  page,
}) => {
  const author = await writeWorkbook(
    [
      {
        sheet: 'Overview',
        data: [
          ['  Typed value  ', false, 0],
          [{ type: 'Formula', value: '1+1' }, '=not-a-formula'],
        ],
      },
      {
        sheet: 'Costs',
        data: [
          [
            'Costs sheet loaded',
            149.5,
            false,
            { value: new Date('2026-01-15T00:00:00Z'), format: 'yyyy-mm-dd' },
          ],
        ],
      },
      { sheet: 'Hidden cost', data: [['Hidden data']] },
      { sheet: 'Very hidden cost', data: [['Very hidden data']] },
    ],
    {
      features: [
        {
          files: {
            transform: {
              'xl/workbook.xml': {
                transform(xml) {
                  return xml
                    .replace(
                      'name="Hidden cost"',
                      'name="Hidden cost" state="hidden"',
                    )
                    .replace(
                      'name="Very hidden cost"',
                      'name="Very hidden cost" state="veryHidden"',
                    );
                },
              },
            },
          },
        },
      ],
    },
  ).toBuffer();
  const workbookType =
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  await page.goto('/excel-data-grid');
  const hero = page.locator('#workbook');
  const input = hero.locator('input[type="file"]');
  await input.setInputFiles({
    name: 'authored.xlsx',
    mimeType: workbookType,
    buffer: author,
  });
  await expect(hero.locator('.xl-workbook-notice')).toContainText(
    'Worksheet values loaded',
  );
  const imported = hero.locator('.xl-imported-workbook');
  const tabs = imported.getByRole('group', { name: 'Imported worksheets' });
  const grid = imported.locator('revo-grid');
  await expect(
    tabs.getByRole('button', { name: 'Hidden cost', exact: true }),
  ).toHaveCount(0);
  await expect(
    tabs.getByRole('button', { name: 'Very hidden cost', exact: true }),
  ).toHaveCount(0);
  await expect(grid.getByText('Typed value', { exact: true })).toBeVisible();
  await expect(grid.getByText('=not-a-formula', { exact: true })).toBeVisible();
  await expect(grid.getByText('0', { exact: true })).toBeVisible();
  await expect(
    imported.getByText('Values only.', { exact: false }),
  ).toBeVisible();

  await tabs.getByRole('button', { name: 'Costs' }).click();
  await expect(
    grid.getByText('Costs sheet loaded', { exact: true }),
  ).toBeVisible();
  await input.setInputFiles({
    name: 'broken.xlsx',
    mimeType: workbookType,
    buffer: Buffer.from('not an XLSX archive'),
  });
  await expect(hero.locator('.xl-workbook-notice')).toContainText(
    'Could not read',
  );
  await expect(
    grid.getByText('Costs sheet loaded', { exact: true }),
  ).toBeVisible();
  await expect(tabs.getByRole('button', { name: 'Costs' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    hero
      .getByRole('button', { name: 'Export sheet .xlsx', exact: true })
      .click(),
  ]);
  expect(download.suggestedFilename()).toBe('authored-Costs.xlsx');
  const file = await download.path();
  if (!file) throw new Error('Worksheet download did not produce a file');
  expect(await readWorkbook(file)).toEqual([
    {
      sheet: 'Costs',
      data: [
        ['Costs sheet loaded', 149.5, false, new Date('2026-01-15T00:00:00Z')],
      ],
    },
  ]);

  await input.setInputFiles({
    name: 'replacement.xlsx',
    mimeType: workbookType,
    buffer: await writeWorkbook([['Replacement']]).toBuffer(),
  });
  await expect(grid.getByText('Replacement', { exact: true })).toBeVisible();
  await expect(tabs.getByRole('button', { name: 'Costs' })).toHaveCount(0);
});

test('Excel landing keeps keyboard selection, dialogs and reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/excel-data-grid', { waitUntil: 'networkidle' });
  const workbook = page.locator('#workbook');
  const cell = workbook.locator('[data-cell="E8"]');
  await cell.click();
  const nativeCell = workbook.locator(
    '[role="gridcell"]:has([data-cell="E8"])',
  );
  await expect(nativeCell).toBeFocused();
  await page.keyboard.press('Shift+ArrowUp');
  await expect(workbook.locator('.xl-selection-summary')).toContainText(
    'count 2',
  );
  await expect(workbook.locator('.xl-live-badge')).toHaveCSS(
    'animation-name',
    'none',
  );
  await workbook.getByRole('button', { name: 'Use in your app' }).click();
  const panel = page.getByRole('dialog', {
    name: 'Use this workbook in your app',
  });
  await expect(panel).toBeVisible();
  const frameworks = panel.getByRole('radiogroup', { name: 'Framework' });
  const react = frameworks.getByRole('radio', { name: 'React', exact: true });
  const vue = frameworks.getByRole('radio', { name: 'Vue', exact: true });
  await expect(react).toBeChecked();
  await react.focus();
  await react.press('ArrowRight');
  await expect(vue).toBeChecked();
  await expect(vue).toBeFocused();
  await expect(
    panel.getByText('pnpm add @revolist/vue3-datagrid'),
  ).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(panel).not.toBeVisible();
});

test('Excel landing workbook scrolls inside its frame on narrow screens', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/excel-data-grid');
  const grid = page.locator('.xl-forecast-grid revo-grid');
  await expect(grid).toBeVisible();
  const metrics = await page.evaluate(() => ({
    outer: document.documentElement.scrollWidth,
    viewport: innerWidth,
    gridWidth: document.querySelector('.xl-forecast-grid revo-grid')!
      .clientWidth,
  }));
  expect(metrics.outer).toBe(metrics.viewport);
  expect(metrics.gridWidth).toBeLessThan(metrics.viewport);
  await grid.scrollIntoViewIfNeeded();
  await grid.evaluate((element: HTMLRevoGridElement) =>
    element.scrollToColumnProp('F'),
  );
  await expect(grid.locator('[data-cell="F4"]')).toBeInViewport();
});

test('Excel landing applies conditional rule changes only on confirmation', async ({
  page,
}) => {
  await page.goto('/excel-data-grid');
  const workbook = page.locator('#workbook');
  const cell = workbook.locator('.rgCell:has([data-cell="F3"])');
  const rule = page.getByRole('dialog', { name: 'Conditional formatting' });
  const open = workbook.getByRole('button', {
    name: 'Conditional',
    exact: true,
  });
  await expect(cell).toHaveClass(/xl-rule--red/);
  await open.click();
  const comparison = rule.getByRole('radiogroup', { name: 'Rule comparison' });
  await expect(
    comparison.getByRole('radio', { name: 'Less than' }),
  ).toBeChecked();
  await comparison.getByRole('radio', { name: 'Greater than' }).click();
  await expect(
    comparison.getByRole('radio', { name: 'Greater than' }),
  ).toBeChecked();
  await rule.getByRole('switch', { name: 'Enable rule 1' }).uncheck();
  await rule.getByRole('button', { name: 'Cancel' }).click();
  await expect(cell).toHaveClass(/xl-rule--red/);
  await open.click();
  await rule.getByRole('switch', { name: 'Enable rule 1' }).uncheck();
  await rule.getByRole('button', { name: 'Apply' }).click();
  await expect(cell).not.toHaveClass(/xl-rule--red/);
});

test('Excel landing keeps a single cell border and no anchor outline', async ({
  page,
}) => {
  await page.goto('/excel-data-grid');
  await page
    .locator('[data-demo-action="excel_hero_explore_workbook"]')
    .press('Enter');
  await expect(page).toHaveURL(/#workbook$/);
  const workbook = page.locator('#workbook');
  await expect(workbook).toHaveCSS('outline-style', 'none');

  const left = workbook.locator('.rgCell:has([data-cell="B3"])');
  const right = workbook.locator('.rgCell:has([data-cell="C3"])');
  await expect(left).toHaveCSS('border-right-width', '0px');
  await expect(right).toHaveCSS('border-left-width', '0px');
  await expect(left).toHaveCSS('border-bottom-width', '0px');
  await expect(left).toHaveCSS('border-top-width', '0px');
  // The compact theme paints one vertical separator as an inset shadow.
  await expect(left).toHaveCSS('box-shadow', /-1px 0px 0px 0px inset/);
});

test('Excel landing distinguishes keyboard focus from cell selection', async ({
  page,
}) => {
  await page.goto('/excel-data-grid');
  const workbook = page.locator('#workbook');
  const cell = workbook.locator('[role="gridcell"]:has([data-cell="E8"])');
  await expect(cell).toHaveCSS('outline-width', '2px');
  const formula = workbook.getByRole('textbox', {
    name: 'Formula or value for E8',
  });
  await formula.focus();
  await page.keyboard.press('Tab');
  await expect(cell).toBeFocused();
  await expect
    .poll(() =>
      cell.evaluate((element) => {
        if (!element.matches(':focus-visible')) return 'not keyboard focused';
        const ring = element
          .closest('revo-grid')
          ?.querySelector('revogr-focus.focused-cell');
        return ring
          ? getComputedStyle(ring).boxShadow.includes('0px 0px 0px 3px') &&
              getComputedStyle(element).outlineStyle === 'none'
          : getComputedStyle(element).outlineWidth === '3px';
      }),
    )
    .toBe(true);
});

test('Excel landing applies workbook toolbar formatting to native grid cells', async ({
  page,
}) => {
  await page.goto('/excel-data-grid');
  const workbook = page.locator('#workbook');
  const cell = workbook.locator('.rgCell:has([data-cell="E8"])');
  await expect(cell).toHaveCSS('font-weight', '400');
  await cell.click();
  const toolbar = workbook.getByRole('toolbar', { name: 'Formatting toolbar' });
  await expect(toolbar).toBeVisible();
  await expect(toolbar.getByRole('button', { name: 'Currency' })).toBeEnabled();
  await toolbar.getByRole('button', { name: 'Bold', exact: true }).click();
  await expect(cell).toHaveCSS('font-weight', '700');
  await workbook.getByRole('button', { name: 'Costs', exact: true }).click();
  await expect(cell).toHaveCSS('font-weight', '400');
  await workbook.getByRole('button', { name: 'Summary', exact: true }).click();
  await expect(cell).toHaveCSS('font-weight', '700');
  await cell.click();
  await toolbar
    .getByRole('button', { name: 'More formatting options' })
    .click();
  await page
    .getByRole('menu', { name: 'More formatting options' })
    .getByRole('menuitem', { name: 'Format', exact: true })
    .click();
  const dialog = page.getByRole('dialog', { name: /format cells/i });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(dialog).not.toBeVisible();
});

test('Excel landing formula bar writes through the native workbook grid', async ({
  page,
}) => {
  await page.goto('/excel-data-grid');
  const workbook = page.locator('#workbook');
  await workbook.getByRole('button', { name: 'Costs', exact: true }).click();
  await workbook.locator('.xl-forecast-grid [data-cell="E2"]').click();
  const editor = workbook.getByRole('textbox', {
    name: 'Formula or value for E2',
  });
  await editor.fill('=9000+1000');
  await editor.press('Enter');
  await expect(
    workbook.locator('.xl-forecast-grid [data-cell="E2"]'),
  ).toHaveText('$10,000');
  await workbook.getByRole('button', { name: 'Summary', exact: true }).click();
  await expect(
    workbook.locator('.xl-forecast-grid [data-cell="E8"]'),
  ).toHaveText('$172,750');
});

test('Excel forecast fills its desktop card with proportionate columns', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.goto('/excel-data-grid');
  const grid = page.locator('.xl-forecast-grid revo-grid');
  await expect(grid).toBeVisible();
  await expect
    .poll(() =>
      grid.evaluate((element) => {
        const first = element.querySelector<HTMLElement>(
          '[role="gridcell"]:has([data-cell="A3"])',
        );
        const last = element.querySelector<HTMLElement>(
          '[role="gridcell"]:has([data-cell="F3"])',
        );
        if (!first || !last) return false;
        const frame = element.getBoundingClientRect();
        const offset = Math.abs(
          frame.right - last.getBoundingClientRect().right,
        );
        return offset <= 2 && first.getBoundingClientRect().width > 230;
      }),
    )
    .toBe(true);
});
