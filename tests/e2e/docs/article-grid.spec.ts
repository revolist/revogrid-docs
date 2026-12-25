import { expect, test } from '@playwright/test';

test('the data grid article gives readers an editable, sortable and filterable Core task queue', async ({
  page,
}) => {
  await page.goto('/blog/datagrid');

  const frame = page.frameLocator(
    'iframe[title="Interactive project task grid"]',
  );
  await expect(frame.getByRole('treegrid')).toBeVisible();
  await expect(
    frame.getByText('Review onboarding flow', { exact: true }),
  ).toBeVisible();
  await expect(
    frame.getByText('Prepare release notes', { exact: true }),
  ).toBeVisible();

  const task = frame.getByRole('gridcell', {
    name: 'Review onboarding flow',
    exact: true,
  });
  await task.dblclick();
  const editor = frame.getByRole('textbox');
  await editor.fill('Review welcome flow');
  await editor.press('Enter');
  await expect(
    frame.getByRole('gridcell', { name: 'Review welcome flow', exact: true }),
  ).toBeVisible();
  // The static HTML example remains independent from the editable grid.
  await expect(
    page.getByRole('table').filter({ hasText: 'Review onboarding flow' }),
  ).toBeVisible();

  const taskHeader = frame.getByRole('columnheader', { name: /Task/i });
  const firstCell = frame.getByRole('gridcell').first();
  await taskHeader.click();
  await expect(firstCell).toHaveText('Check mobile layout');
  await taskHeader.click();
  await expect(firstCell).toHaveText('Verify export columns');

  // Hover reveals the real filter control on fine-pointer devices.
  const statusHeader = frame.getByRole('columnheader', { name: /Status/i });
  await statusHeader.hover();
  const filter = statusHeader.getByRole('button', { name: 'Filter Status' });
  await expect(filter).toHaveCSS('opacity', '1');
  await filter.click();
  const dialog = frame.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('combobox').selectOption('contains');
  await dialog.getByPlaceholder('Enter value...').fill('Done');
  await expect(
    frame.getByRole('gridcell', { name: 'Done', exact: true }),
  ).toHaveCount(3);
  for (const name of [
    'Prepare release notes',
    'Update help article',
    'Verify export columns',
  ]) {
    await expect(
      frame.getByRole('gridcell', { name, exact: true }),
    ).toBeVisible();
  }
  await expect(
    frame.getByRole('gridcell', { name: 'Review welcome flow', exact: true }),
  ).toHaveCount(0);
  await dialog.getByRole('button', { name: 'reset' }).click();
  await expect(
    frame.getByRole('gridcell', { name: 'Review welcome flow', exact: true }),
  ).toBeVisible();
});

test('article jump links reach their actual rendered section IDs', async ({
  page,
}) => {
  await page.goto('/blog/datagrid');
  await page
    .getByRole('link', { name: 'Compare a data grid and an HTML table' })
    .click();
  await expect(page).toHaveURL(/#Data-Grid-vs-Data-Table$/);
  await expect(page.locator('#Data-Grid-vs-Data-Table')).toBeInViewport();
  await page
    .getByRole('link', { name: 'Copy a working JavaScript example' })
    .click();
  await expect(page).toHaveURL(/#JavaScript-Data-Grid-Example$/);
  await expect(page.locator('#JavaScript-Data-Grid-Example')).toBeInViewport();
});
test('copy and run the rendered HTML sample without a build step', async ({
  page,
}) => {
  await page.goto('/blog/datagrid');
  const code = await page.locator('.language-html code').innerText();
  await page.setContent(code);
  const first = page.getByRole('gridcell').first();
  await expect(first).toHaveText('Update help article');
  await page.getByRole('columnheader', { name: /Task/i }).click();
  await expect(first).toHaveText('Fix CSV import errors');
  await first.dblclick();
  await page.getByRole('textbox').fill('Fix CSV');
  await page.getByRole('textbox').press('Enter');
  await expect(first).toHaveText('Fix CSV');
});
test('mobile article content and static table do not overflow the page', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/blog/datagrid');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(
    page.locator('iframe[title="Interactive project task grid"]'),
  ).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > innerWidth,
  );
  expect(overflow).toBe(false);
});

test('touch users can open and reset the real Status filter', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    baseURL,
    hasTouch: true,
    isMobile: true,
  });
  try {
    const page = await context.newPage();
    await page.goto('/blog/datagrid');
    const iframe = page.locator('iframe[title="Interactive project task grid"]');
    await iframe.scrollIntoViewIfNeeded();
    const frame = iframe.contentFrame();
    const header = frame.getByRole('columnheader', { name: /Status/i });
    await header.scrollIntoViewIfNeeded();
    const filter = header.getByRole('button', { name: 'Filter Status' });
    await expect(filter).toHaveCSS('opacity', '1');
    await filter.tap();
    const dialog = frame.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('combobox').selectOption('contains');
    await dialog.getByPlaceholder('Enter value...').fill('Done');
    await expect(
      frame.getByRole('gridcell', { name: 'Done', exact: true }),
    ).toHaveCount(3);
    await dialog.getByRole('button', { name: 'reset' }).click();
    await expect(
      frame.getByRole('gridcell', { name: 'Review onboarding flow', exact: true }),
    ).toBeVisible();
  } finally {
    await context.close();
  }
});
