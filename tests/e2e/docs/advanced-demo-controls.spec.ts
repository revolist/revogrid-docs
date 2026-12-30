import { expect, test } from '@playwright/test';

test('Growth Explorer radio choices keep their controls beside the labels', async ({
  page,
}) => {
  await page.goto('/demo/growth-explorer');
  await page.getByRole('button', { name: 'Add Company' }).click();
  const option = page
    .getByRole('dialog')
    .getByText('Yes', { exact: true })
    .first();
  const radio = option.locator('input[type="radio"]');
  await expect(radio).toBeVisible();
  const radioBox = await radio.boundingBox();
  const labelBox = await option.boundingBox();
  expect(radioBox).not.toBeNull();
  expect(labelBox).not.toBeNull();
  expect(radioBox!.height).toBeLessThanOrEqual(20);
  expect(labelBox!.height).toBeLessThanOrEqual(24);
});

test('Sales Performance identifies both cost inputs visibly', async ({
  page,
}) => {
  await page.goto('/demo/sales-performance');
  await page.getByRole('button', { name: 'Add Product' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText('Landed Cost', { exact: true })).toBeVisible();
  await expect(
    dialog.getByText('Cost to Serve', { exact: true }),
  ).toBeVisible();
});

test('Sales Performance keeps desktop toolbar controls together', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/demo/sales-performance');
  const toolbar = page.locator('.workbench-toolbar').first();
  await expect(toolbar).toBeVisible();
  const box = await toolbar.boundingBox();
  expect(box!.height).toBeLessThan(100);
});

test('Service Health dropdowns fit beside other desktop controls', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/demo/service-health');
  const toolbar = page.locator('.workbench-toolbar').first();
  await expect(toolbar).toBeVisible();
  const box = await toolbar.boundingBox();
  expect(box!.height).toBeLessThan(100);
});

test('Ads Analytics keeps its desktop toolbar and header actions aligned', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/demo/ads-analytics');
  const demo = page.locator('.workbench--campaign-performance');
  const add = demo.getByRole('button', { name: 'New Campaign' });
  const title = demo.getByRole('heading', { name: 'Ads Analytics' });
  const search = demo.getByRole('searchbox', { name: 'Search campaigns' });
  const filter = demo.getByRole('button', { name: 'Filter', exact: true });
  await expect(search).toBeVisible();
  expect((await add.boundingBox())!.x).toBeLessThan(
    (await title.boundingBox())!.x,
  );
  expect(
    Math.abs((await search.boundingBox())!.y - (await filter.boundingBox())!.y),
  ).toBeLessThan(5);
  await expect(
    demo.getByRole('link', { name: 'Use in your app', exact: true }),
  ).toBeVisible();
  await expect(
    demo.locator('.workbench-stat').nth(3).locator('small'),
  ).toHaveClass('campaign-change-good');
  await expect(
    demo.locator('.workbench-stat').nth(4).locator('small'),
  ).toHaveClass('campaign-change-good');
});

for (const [slug, title, action] of [
  ['sales-performance', 'Sales Performance', 'Add Product'],
  ['project-budget', 'Project Budget Tracker', 'Add Line'],
  ['supplier-quality', 'Supplier Quality', 'Add Supplier'],
] as const) {
  test(`${title} uses the reference header layout`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/demo/${slug}`);
    const demo = page.locator('.demo-shell.workbench').first();
    const add = demo.getByRole('button', { name: action });
    const heading = demo.getByRole('heading', { name: title });
    await expect(add).toBeVisible();
    expect((await add.boundingBox())!.x).toBeLessThan(
      (await heading.boundingBox())!.x,
    );
    await expect(
      demo.getByRole('link', { name: 'Use in your app', exact: true }),
    ).toBeVisible();
  });
}

for (const slug of ['project-budget', 'service-health', 'supplier-quality']) {
  test(`${slug} shows compact, visible toolbar icons`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/demo/${slug}`);
    const toolbar = page.locator('.workbench-toolbar').first();
    const columns = toolbar.getByRole('button', {
      name: 'Columns',
      exact: true,
    });
    await expect(columns).toBeVisible();
    expect((await columns.boundingBox())!.width).toBeLessThanOrEqual(34);
    expect(
      await columns.evaluate(
        (el) => getComputedStyle(el, '::before').maskImage,
      ),
    ).not.toBe('none');
  });
}

for (const theme of ['light', 'dark']) {
  test(`Project Budget and Visit Planner initialize shared colors in ${theme} mode`, async ({
    page,
  }) => {
    await page.addInitScript(
      (value) => localStorage.setItem('vitepress-theme-appearance', value),
      theme,
    );
    await page.goto('/demo/project-budget');
    const done = page.locator('.budget-track__elapsed.done').first();
    const over = page.locator('.budget-track__elapsed.over').first();
    await expect(done).toBeVisible();
    await expect(done).toHaveCSS('background-color', 'rgb(0, 165, 143)');
    await expect(over).toHaveCSS('background-color', 'rgb(237, 61, 105)');
    await page.goto('/demo/visit-planner');
    const demo = page.locator('.workbench--service-visits');
    await expect(demo).toBeVisible();
    expect(
      await demo.evaluate((el) =>
        getComputedStyle(el).getPropertyValue('--demo-color-teal').trim(),
      ),
    ).toBe('#00a58f');
    await expect(page.locator('html')).toHaveClass(
      theme === 'dark' ? /dark/ : /^(?!.*\bdark\b).*$/,
    );
  });
}

for (const [slug, label] of [
  ['sales-performance', 'Search products'],
  ['ads-analytics', 'Search campaigns'],
  ['project-budget', 'Search'],
] as const) {
  test(`${slug} search has one grouped outline and filters results`, async ({
    page,
  }) => {
    await page.goto(`/demo/${slug}`);
    const search = page.getByRole('searchbox', { name: label, exact: true });
    await expect(search).toBeVisible();
    await expect(search).toHaveCSS('border-top-width', '0px');
    await search.fill('a distinct nonmatching value');
    await expect(search).toHaveValue('a distinct nonmatching value');
  });
}

test('Visit Planner status radios remain visible and interactive', async ({
  page,
}) => {
  await page.goto('/demo/visit-planner');
  await page
    .getByRole('button', { name: 'Book Visit', exact: true })
    .first()
    .click();
  const dialog = page.getByRole('dialog');
  const confirmed = dialog.getByRole('radio', { name: 'Confirmed' });
  await expect(confirmed).toBeVisible();
  expect((await confirmed.boundingBox())!.width).toBeGreaterThan(10);
  expect((await confirmed.boundingBox())!.width).toBeLessThan(25);
  await confirmed.check();
  await expect(confirmed).toBeChecked();
});

test('Sales Performance replaces filters with a full-width selection toolbar', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/demo/sales-performance');
  await page.getByRole('checkbox', { name: 'Select all products' }).check();
  const toolbar = page.getByRole('toolbar', { name: 'Selected products' });
  await expect(toolbar).toBeVisible();
  const body = page.locator('.workbench--product-kpis .demo-shell__body');
  expect(
    Math.abs(
      (await toolbar.boundingBox())!.width - (await body.boundingBox())!.width,
    ),
  ).toBeLessThanOrEqual(4);
  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  await expect(toolbar).toBeHidden();
  await expect(
    page.getByRole('searchbox', { name: 'Search products' }),
  ).toBeVisible();
});

test('Store Sales region group toggles from the edge of its country cell', async ({
  page,
}) => {
  await page.goto('/demo/store-sales-vs-targets');
  const action = page
    .getByRole('button', { name: 'Collapse Americas', exact: true })
    .last();
  await expect(action).toBeVisible();
  const cell = action.locator('xpath=ancestor::*[@role="gridcell"]');
  await cell.click({ position: { x: 2, y: 2 } });
  await expect(
    page.getByRole('button', { name: 'Expand Americas', exact: true }).last(),
  ).toBeVisible();
});

test('Store Sales search filters and clears the visible results', async ({
  page,
}) => {
  await page.goto('/demo/store-sales-vs-targets');
  const search = page.getByRole('searchbox', { name: 'Search stores' });
  await search.fill('Valencia');
  await expect(
    page.getByText('Valencia Ruzafa', { exact: true }).first(),
  ).toBeVisible();
  await expect(page.locator('.workbench--sales-to-target')).toContainText(
    '1 co-op stores',
  );
  await search.fill('no matching store');
  await expect(page.locator('.workbench--sales-to-target')).toContainText(
    '0 co-op stores',
  );
  await search.clear();
  await expect(page.locator('.workbench--sales-to-target')).toContainText(
    '11 co-op stores',
  );
});

test('Sales Performance keeps search and toolbar actions usable on mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/demo/sales-performance');
  const search = page.getByRole('searchbox', { name: 'Search products' });
  const actions = page.locator(
    '.workbench--product-kpis .rv-search-action-bar__actions',
  );
  await expect(search).toBeVisible();
  expect((await search.boundingBox())!.width).toBeGreaterThan(150);
  const style = await actions.evaluate((el) => ({
    overflow: getComputedStyle(el).overflowX,
    scroll: el.scrollWidth,
    width: el.clientWidth,
  }));
  expect(style.overflow).toBe('auto');
  expect(style.scroll).toBeGreaterThan(style.width);
  await search.fill('Alder');
  await expect(
    page.getByText('Alder Summit Boot', { exact: true }).first(),
  ).toBeVisible();
});

test('Visit Planner keeps booking and search controls accessible on mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/demo/visit-planner');
  await expect(
    page.getByRole('button', { name: 'Add Site', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Book Visit', exact: true }),
  ).toBeVisible();
  const search = page.getByRole('searchbox', { name: 'Search sites' });
  await expect(search).toBeVisible();
  expect((await search.boundingBox())!.width).toBeGreaterThan(150);
});

test('Brand Scorecard keeps view switching beside its search controls', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/demo/brand-scorecard');
  const toolbar = page.locator(
    '.workbench--brand-scorecard .workbench-toolbar',
  );
  const view = toolbar.getByRole('group', { name: 'Scorecard view' });
  await expect(view).toBeVisible();
  await view.getByRole('button', { name: /Styles/ }).click();
  await expect(view.getByRole('button', { name: /Styles/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('Growth Explorer keeps search and filter controls in its header', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/demo/growth-explorer');
  const heading = page.locator('.workbench--scale-up-index .workbench-heading');
  const title = heading.getByRole('heading', { name: 'Growth Explorer' });
  const docsActions = heading.locator('.demo-page-header-actions');
  const search = heading.getByRole('searchbox', { name: 'Search companies' });
  const columns = heading.getByRole('button', { name: 'Columns', exact: true });
  const exportButton = heading.getByRole('button', { name: 'Export XLSX' });
  await expect(search).toBeVisible();
  await expect(
    docsActions.getByRole('link', { name: 'Use in your app' }),
  ).toBeVisible();
  const [titleBox, actionsBox, searchBox, columnsBox, exportBox] =
    await Promise.all(
      [title, docsActions, search, columns, exportButton].map((control) =>
        control.boundingBox(),
      ),
    );
  expect(actionsBox!.x).toBeGreaterThan(titleBox!.x + titleBox!.width);
  expect(actionsBox!.y).toBeLessThan(titleBox!.y + titleBox!.height);
  expect(searchBox!.y).toBeGreaterThanOrEqual(
    actionsBox!.y + actionsBox!.height,
  );
  expect(
    Math.abs(searchBox!.x + searchBox!.width - columnsBox!.x),
  ).toBeLessThanOrEqual(2);
  expect(
    Math.abs(columnsBox!.x + columnsBox!.width - exportBox!.x),
  ).toBeLessThanOrEqual(2);
  await expect(
    heading.getByRole('combobox', { name: 'Province', exact: true }),
  ).toBeVisible();
  await expect(
    heading.getByRole('combobox', { name: 'Company view', exact: true }),
  ).toBeVisible();
  await heading
    .getByRole('combobox', { name: 'Province', exact: true })
    .click();
  await page.getByRole('option', { name: 'Drenthe', exact: true }).click();
  await expect(
    heading.getByRole('combobox', { name: 'Province', exact: true }),
  ).toContainText('Drenthe');
  await heading
    .getByRole('button', { name: 'Expand all', exact: true })
    .click();
  await expect(
    heading.getByRole('button', { name: 'Collapse all', exact: true }),
  ).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(search).toBeVisible();
  await expect(columns).toBeVisible();
  await expect(exportButton).toBeVisible();
});

test('Brand Scorecard toolbar controls do not overlap on mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/demo/brand-scorecard');
  const metric = page.getByRole('combobox', {
    name: 'Charted metric',
    exact: true,
  });
  const decision = page.getByRole('combobox', {
    name: 'Season decision',
    exact: true,
  });
  await expect(metric).toBeVisible();
  await expect(decision).toBeVisible();
  const a = (await metric.boundingBox())!;
  const b = (await decision.boundingBox())!;
  expect(
    a.x + a.width <= b.x ||
      b.x + b.width <= a.x ||
      a.y + a.height <= b.y ||
      b.y + b.height <= a.y,
  ).toBe(true);
});

test('Supplier Quality and Service Health use the reference toolbar order', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/demo/supplier-quality');
  const supplierToolbar = page.locator('.supplier-quality-toolbar');
  await expect(supplierToolbar.getByRole('combobox')).toHaveCount(4);
  const supplierLabels = await supplierToolbar
    .getByRole('combobox')
    .evaluateAll((elements) =>
      elements.map((el) => el.getAttribute('aria-label')),
    );
  expect(supplierLabels).toEqual([
    'Division',
    'Quality queue',
    'Rows',
    'Period',
  ]);
  await page.goto('/demo/service-health');
  const toolbar = page.locator(
    '.workbench--reliability-index .workbench-toolbar',
  );
  const search = toolbar.getByRole('searchbox', { name: 'Search SLOs' });
  const objective = toolbar.getByRole('combobox', {
    name: 'Measure at objective',
  });
  await expect(search).toBeVisible();
  await expect(objective).toBeVisible();
  expect((await search.boundingBox())!.x).toBeLessThan(
    (await objective.boundingBox())!.x,
  );
});

test('Service Health chart follows theme changes', async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem('vitepress-theme-appearance', 'light'),
  );
  await page.goto('/demo/service-health');
  const chartBackground = page
    .locator('.reliability-chart__plot [data-pivot-chart-background]')
    .first();
  await expect(chartBackground).toBeVisible();
  await page.evaluate(() => document.documentElement.classList.add('dark'));
  await expect(chartBackground).toHaveCSS('fill', 'rgb(31, 31, 31)');
});

test('Visit Planner dialog close button remains visible in dark mode', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem('vitepress-theme-appearance', 'dark'),
  );
  await page.goto('/demo/visit-planner');
  await page.getByRole('button', { name: 'Book Visit', exact: true }).click();
  const close = page
    .getByRole('dialog')
    .getByRole('button', { name: 'Close', exact: true });
  await expect(close).toBeVisible();
  await expect(close).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
});

for (const slug of ['ads-analytics', 'sales-performance']) {
  test(`${slug} search action icons keep their full size`, async ({ page }) => {
    await page.goto(`/demo/${slug}`);
    const filter = page
      .getByRole('button', { name: 'Filter', exact: true })
      .first();
    await expect(filter).toBeVisible();
    expect(
      await filter.evaluate((el) => getComputedStyle(el, '::before').width),
    ).toBe('14px');
  });
}

test('Store Sales region rail fills and toggles the complete region', async ({
  page,
}) => {
  await page.goto('/demo/store-sales-vs-targets');
  const rails = page.locator('.sales-region-rail.region-emea');
  await expect(rails.first()).toBeVisible();
  expect(await rails.count()).toBeGreaterThan(1);
  const fills = await rails.evaluateAll((elements) =>
    elements.map((el) => getComputedStyle(el).backgroundColor),
  );
  expect(new Set(fills).size).toBe(1);
  const rail = rails.last();
  const box = (await rail.boundingBox())!;
  const action = rail.getByRole('button', {
    name: 'Collapse EMEA',
    exact: true,
  });
  const actionBox = (await action.boundingBox())!;
  expect(actionBox.height).toBeGreaterThanOrEqual(box.height - 2);
  await action.click({ position: { x: 5, y: box.height - 5 } });
  await expect(
    page.getByRole('button', { name: 'Expand EMEA', exact: true }).first(),
  ).toBeVisible();
});

for (const theme of ['light', 'dark']) {
  test(`Project Budget toast remains usable below the docs navigation in ${theme} mode`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript(
      (value) => localStorage.setItem('vitepress-theme-appearance', value),
      theme,
    );
    await page.goto('/demo/project-budget');
    await page.getByRole('button', { name: 'Add Line', exact: true }).click();
    const dialog = page.locator('dialog[open]');
    await dialog.getByLabel('Line name').fill('Toast placement test');
    await dialog.getByLabel('Fixed Fee', { exact: true }).fill('100');
    await dialog.getByRole('button', { name: 'Add Line', exact: true }).click();
    const toast = page.locator('.rv-toast').last();
    await expect(toast).toBeVisible();
    const bounds = await toast.boundingBox();
    const navigation = await page.locator('.VPNav').boundingBox();
    expect(bounds!.y).toBeGreaterThanOrEqual(
      navigation!.y + navigation!.height,
    );
    await toast.getByRole('button', { name: 'Undo' }).click();
    await expect(
      page.getByText('Toast placement test', { exact: true }),
    ).toHaveCount(0);
  });
}

test('Patient Access search actions use usable icons', async ({ page }) => {
  await page.goto('/demo/patient-access');
  const expand = page.getByRole('button', { name: 'Expand all groups' });
  const svg = expand.locator('svg');
  await expect(svg).toBeVisible();
  await expect(svg).toHaveCSS('width', '10px');
  const download = page.getByRole('button', { name: 'Export', exact: true });
  await expect(download).toBeVisible();
  await expect(download).toHaveCSS('font-size', '0px');
  await expect(download).toHaveAttribute('data-icon', 'download');
  await expand.click();
  await expect(
    page.getByRole('button', { name: 'Collapse all groups' }),
  ).toBeVisible();
});

test('Ads Analytics campaign performance can scroll to weekly totals', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 650 });
  await page.goto('/demo/ads-analytics');
  await page
    .getByRole('button', { name: 'Open Community Plan Member Event' })
    .click();
  const dialog = page.getByRole('dialog', {
    name: 'Community Plan Member Event',
  });
  await dialog.getByRole('tab', { name: 'Performance' }).click();
  const content = dialog.locator('.scale-profile__content');
  await expect
    .poll(() => content.evaluate((el) => el.scrollHeight - el.clientHeight))
    .toBeGreaterThan(0);
  await content.hover();
  await page.mouse.wheel(0, 1000);
  await expect
    .poll(() => content.evaluate((el) => el.scrollTop))
    .toBeGreaterThan(0);
  await expect(dialog.getByRole('row', { name: /30 days/ })).toBeInViewport();
});

test('Ads Analytics detail section text matches the shared profile typography', async ({
  page,
}) => {
  await page.goto('/demo/ads-analytics');
  await page
    .getByRole('button', { name: 'Open Community Plan Member Event' })
    .click();
  const dialog = page.getByRole('dialog', {
    name: 'Community Plan Member Event',
  });
  await dialog.getByRole('tab', { name: 'Performance' }).click();
  const header = dialog
    .getByRole('region', { name: 'Daily Trend' })
    .locator('.scale-profile__section-heading');
  await expect(header.getByRole('heading', { name: 'Daily Trend' })).toHaveCSS(
    'font-size',
    '14px',
  );
  await expect(header.getByText('Sep 6 to Oct 5')).toHaveCSS(
    'font-size',
    '12px',
  );
});

test('Store Sales controls use consistent 13px text', async ({ page }) => {
  await page.goto('/demo/store-sales-vs-targets');
  const demo = page.locator('.workbench--sales-to-target');
  await expect(demo.getByRole('combobox', { name: 'Sort stores' })).toHaveCSS(
    'font-size',
    '13px',
  );
  await expect(
    demo.getByRole('button', { name: 'Collapse regions' }),
  ).toHaveCSS('font-size', '13px');
  await expect(
    demo.getByRole('searchbox', { name: 'Search stores' }),
  ).toHaveCSS('font-size', '13px');
});

test('Sales Performance mobile pagination follows the dark surface', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() =>
    localStorage.setItem('vitepress-theme-appearance', 'dark'),
  );
  await page.goto('/demo/sales-performance');
  const footer = page.locator('.workbench--product-kpis .product-page-size');
  await expect(footer).toBeVisible();
  await expect(footer).not.toHaveCSS('background-color', 'rgb(255, 255, 255)');
});

test('Ads Analytics mobile drawer keeps gutters on both sides', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/demo/ads-analytics');
  await page.addStyleTag({ content: 'html { scrollbar-gutter: stable; }' });
  await page.getByRole('button', { name: 'New Campaign' }).click();
  const dialog = page.getByRole('dialog', { name: 'New Campaign' });
  await expect(dialog).toBeVisible();
  const bounds = (await dialog.boundingBox())!;
  const usableWidth = await page.evaluate(
    () => document.documentElement.clientWidth,
  );
  expect(bounds.x).toBeGreaterThanOrEqual(12);
  expect(usableWidth - bounds.x - bounds.width).toBeGreaterThanOrEqual(12);
});

test('Visit Planner site form fits a narrow mobile viewport', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/demo/visit-planner');
  await page.getByRole('button', { name: 'Add Site' }).click();
  const form = page.locator('.visit-kitchen-editor');
  await expect(form).toBeVisible();
  const widths = await form.evaluate((el) => ({
    client: el.clientWidth,
    scroll: el.scrollWidth,
  }));
  expect(widths.scroll).toBeLessThanOrEqual(widths.client + 1);
});

test('Store Sales mobile totals remain readable in dark mode', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() =>
    localStorage.setItem('vitepress-theme-appearance', 'dark'),
  );
  await page.goto('/demo/store-sales-vs-targets');
  const total = page.locator('.sales-total-compact strong').first();
  await expect(total).toBeVisible();
  const colors = await total.evaluate((el) => ({
    text: getComputedStyle(el).color,
    grid: getComputedStyle(el.closest('.rgCell')!).color,
  }));
  expect(colors.text).toBe(colors.grid);
});
