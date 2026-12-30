import { expect, test } from '@playwright/test';
import { PRODUCT_CATALOG } from '../../../commercial/productCatalog';

const canonicalDemos = Object.values(PRODUCT_CATALOG.demos);

test('every catalog demo mounts in the shared docs shell', async ({ page }) => {
  for (const demo of canonicalDemos) {
    await page.goto(demo.pageUrl);
    await expect(page.locator('.demo-page-layout')).toHaveAttribute(
      'data-demo-id',
      demo.id,
    );
    await expect(page.locator('.demo-page-workspace')).toBeVisible();
  }
});

test('financial reporting uses the shared GitHub action without code or fullscreen controls', async ({
  page,
}) => {
  await page.route('**/cdn-cookieyes.com/**', (route) => route.abort());
  await page.goto('/demo/financial-reporting');
  const layout = page.locator('.demo-page-layout');
  await expect(layout).toHaveAttribute('data-demo-id', 'financial-reporting');
  const header = layout.locator('header.demo-shell__heading');
  const actions = header.getByLabel('Demo actions');
  const github = actions.getByRole('link', { name: 'GitHub', exact: true });
  await expect(github).toBeVisible();
  await expect(github).toHaveAttribute(
    'href',
    /^https:\/\/github\.com\/revolist\/revogrid-docs\/tree\/7202aa909b7414cf01a25c9af843f0f671015f0e\/\.vitepress\/theme\/components\/financial-reporting(?:\?|$)/,
  );
  await expect(github).toHaveAttribute('target', '_blank');
  await expect(
    header.getByRole('button', { name: /^[0-9]+ to review$/ }),
  ).toBeVisible();
  await expect(
    header.getByRole('button', {
      name: /^(Code|How it’s built|Open fullscreen)$/,
    }),
  ).toHaveCount(0);
  await expect(
    layout.getByRole('region', { name: 'How it’s built' }),
  ).toHaveCount(0);
});

test('compatibility routes resolve to the canonical demo identity', async ({
  page,
}) => {
  for (const [path, demoId] of [
    ['/demo/planning', 'planning'],
    ['/demo/hr', 'grid-at-scale'],
  ] as const) {
    await page.goto(path);
    await expect(page.locator('.demo-page-layout')).toHaveAttribute(
      'data-demo-id',
      demoId,
    );
  }
});

test('navigation search finds demos by category, feature, and alias without changing the route', async ({
  page,
}) => {
  await page.goto('/demo/');
  await expect(page.locator('.demo-nav a[href="/demo/"]')).toHaveClass(
    /active/,
  );
  const search = page.getByRole('searchbox', { name: 'Find a demo' });
  await expect(search).toHaveAttribute('placeholder', 'Find a demo');

  await search.fill('kanban');
  await expect(page).toHaveURL(/\/demo\/$/);
  await expect(page.locator('.demo-nav nav a')).toHaveCount(3);
  await expect(page.locator('.demo-nav nav')).toContainText('Kanban');

  await search.fill('scheduler');
  await expect(
    page
      .locator('.demo-nav nav')
      .getByRole('link', { name: /Shift scheduling/ }),
  ).toBeVisible();
  await expect(
    page.locator('.demo-nav nav').getByRole('link', { name: /Calendar/ }),
  ).toBeVisible();

  await search.fill('WIP limits');
  await expect(page.locator('.demo-nav nav a')).toHaveCount(1);
  await expect(page.locator('.demo-nav nav a')).toContainText('Task board');

  await search.fill('Infinity Scroll');
  await expect(page.locator('.demo-nav nav a')).toHaveCount(1);
  await expect(page.locator('.demo-nav nav a')).toContainText(
    'Server-side scrolling',
  );
});

test('showcases appear under their products and keep active navigation', async ({
  page,
}) => {
  await page.goto('/demo/construction-operations');
  const navigation = page.locator('.demo-nav');
  await expect(
    navigation.getByRole('button', { name: 'Spreadsheet' }),
  ).toHaveCount(0);
  await expect(
    navigation.getByRole('button', { name: 'Showcases' }),
  ).toHaveCount(0);
  for (const [group, path] of [
    ['data-grid', '/demo/tree-data'],
    ['data-grid', '/demo/collaboration'],
    ['pivot', '/demo/pivot-financial'],
    ['gantt', '/demo/construction-operations'],
    ['scheduler', '/demo/property-booking'],
  ] as const) {
    await expect(
      navigation.locator(`#demo-nav-group-${group} a[href="${path}"]`),
    ).toHaveCount(1);
  }
  const featured = navigation.locator('.demo-nav__pinned');
  await expect(featured.locator('a > span:not(.fa-svg-icon)')).toHaveText([
    'Project workspace',
    'Excel Workbook',
    'Analytics Dashboard',
    'Financial Reporting',
  ]);
  await expect(featured.locator('a').nth(1)).toHaveAttribute(
    'href',
    '/demo/excel',
  );
  await expect(featured.locator('a').nth(2)).toHaveAttribute(
    'href',
    '/demo/pivot-charts',
  );
  const reporting = featured.getByRole('link', { name: /Financial Reporting/ });
  await expect(reporting).toHaveAttribute('href', '/demo/financial-reporting');
  await expect(reporting.locator('svg')).toHaveAttribute(
    'data-view',
    'financial-reporting',
  );
  await expect(
    navigation.getByRole('link', { name: /Financial Reporting/ }),
  ).toHaveCount(1);
  await expect(navigation.locator('.demo-nav__technical a')).toHaveAttribute(
    'href',
    '/demo/grid-at-scale',
  );
  await expect(
    navigation.getByRole('button', { name: 'Gantt' }),
  ).toHaveAttribute('aria-expanded', 'true');
  await expect(
    navigation.locator('#demo-nav-group-gantt a.active'),
  ).toHaveAttribute('href', '/demo/construction-operations');
  await page.getByRole('searchbox', { name: 'Find a demo' }).fill('showcases');
  await expect(
    navigation.locator(
      '#demo-nav-group-scheduler a[href="/demo/property-booking"]',
    ),
  ).toBeVisible();
  await expect(
    navigation.locator('#demo-nav-group-gantt a[href="/demo/gantt"]'),
  ).toHaveCount(0);
});

test('navigation scrolls onboarding demos with collapsible feature groups', async ({
  page,
}) => {
  await page.goto('/demo/');
  await page.evaluate(() =>
    localStorage.removeItem('revogrid-demo-navigation-expanded-groups'),
  );
  await page.reload();

  const pinned = page.locator('.demo-nav__pinned');
  await expect(
    pinned.getByRole('link', { name: /Project workspace/ }),
  ).toBeVisible();
  await expect(
    page
      .locator('.demo-nav__technical')
      .getByRole('link', { name: /Performance/ }),
  ).toBeVisible();
  expect(
    await page
      .locator('.demo-nav nav')
      .evaluate((navigation) =>
        navigation.contains(document.querySelector('.demo-nav__pinned')),
      ),
  ).toBe(true);

  const dataGrid = page.getByRole('button', { name: 'Data grid' });
  const kanban = page.getByRole('button', { name: 'Kanban' });
  await expect(dataGrid).toHaveAttribute('aria-expanded', 'true');
  await expect(kanban).toHaveAttribute('aria-expanded', 'false');

  await kanban.click();
  await expect(kanban).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#demo-nav-group-kanban')).toContainText(
    'Task board',
  );

  await page.reload();
  await expect(page.getByRole('button', { name: 'Kanban' })).toHaveAttribute(
    'aria-expanded',
    'true',
  );
});

test('navigation expands the active category and keeps its selected demo in view', async ({
  page,
}) => {
  await page.goto('/demo/kanban-server-loading');

  await expect(page.getByRole('button', { name: 'Kanban' })).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  const selected = page.locator('.demo-nav nav a.active');
  await expect(selected).toContainText('Server loading');
  await expect(selected).toBeInViewport();
  const withinFeatureList = await page.evaluate(() => {
    const list = document
      .querySelector('.demo-nav nav')!
      .getBoundingClientRect();
    const active = document
      .querySelector('.demo-nav nav a.active')!
      .getBoundingClientRect();
    return active.top >= list.top && active.bottom <= list.bottom;
  });
  expect(withinFeatureList).toBe(true);
});

test('mobile navigation opens on an opaque full-width surface', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/demo/');
  await page.locator('.VPLocalNav .menu').click();

  const drawer = page.locator('.demo-nav');
  await expect(drawer).toHaveClass(/open/);
  await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
  await expect.poll(async () => (await drawer.boundingBox())?.x).toBe(0);
  expect(
    await drawer.evaluate(
      (element) => getComputedStyle(element).backgroundColor,
    ),
  ).not.toBe('rgba(0, 0, 0, 0)');
  const bounds = await drawer.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds!.y).toBe(0);
  expect(bounds!.width).toBe(390);
  expect(bounds!.height).toBe(844);
  await drawer.getByRole('searchbox', { name: 'Find a demo' }).fill('Excel');
  await expect(
    drawer.getByRole('link', { name: /Excel Workbook/ }),
  ).toBeVisible();
});

test('closed off-canvas navigation does not reserve workspace width at tablet size', async ({
  page,
}) => {
  await page.setViewportSize({ width: 960, height: 800 });
  await page.goto('/demo/');
  await expect(page.locator('.planning-demo__grid')).toBeVisible();

  const closedGeometry = await page.evaluate(() => {
    const layout = document
      .querySelector('.demo-page-layout')!
      .getBoundingClientRect();
    const header = document
      .querySelector('.demo-page-header')!
      .getBoundingClientRect();
    const navigation = document
      .querySelector('.demo-nav')!
      .getBoundingClientRect();
    return { layout, header, navigation };
  });
  expect(closedGeometry.layout.x).toBe(0);
  expect(closedGeometry.layout.width).toBe(960);
  expect(closedGeometry.header.x).toBe(16);
  expect(closedGeometry.navigation.right).toBeLessThanOrEqual(0);

  await page.locator('.VPLocalNav .menu').click();
  await expect(page.locator('.demo-nav')).toHaveClass(/open/);
  const openGeometry = await page.locator('.demo-nav').boundingBox();
  expect(openGeometry).not.toBeNull();
  expect(openGeometry!.x).toBe(0);
  expect(openGeometry!.width).toBe(960);
});

test('mobile demo header starts below the local navigation toolbar', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/demo/');

  const title = page.getByRole('heading', { name: 'Project workspace' });
  await expect(title).toBeVisible();
  expect((await title.boundingBox())!.y).toBeLessThanOrEqual(160);
  await expect(page.getByRole('link', { name: /Try it/ })).toBeVisible();
});

test('Code and GitHub header actions use matching typography', async ({
  page,
}) => {
  await page.goto('/demo/');

  const typography = await page.evaluate(() => {
    const properties = [
      'fontFamily',
      'fontSize',
      'fontStyle',
      'fontVariant',
      'fontWeight',
      'letterSpacing',
      'lineHeight',
    ] as const;
    const read = (selector: string) => {
      const style = getComputedStyle(document.querySelector(selector)!);
      return Object.fromEntries(
        properties.map((property) => [property, style[property]]),
      );
    };
    return {
      code: read('.demo-page-header-link[type="button"]'),
      github: read('.demo-page-github'),
    };
  });

  expect(typography.code).toEqual(typography.github);
});

test('Progress renders a slider in the Grid filter header', async ({
  page,
}) => {
  await page.goto('/demo/');

  const progressSlider = page.locator(
    '.filter-header-slider[data-filter-header-prop="percentDone"]',
  );
  await expect(progressSlider).toBeVisible();
  await expect(progressSlider.locator('input[type="range"]')).toHaveCount(2);
});

test('demo pages do not render guided steps', async ({ page }) => {
  for (const demo of canonicalDemos) {
    await page.goto(demo.pageUrl);
    await expect(page.locator('[class*="demo-page-guide"]')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Show guide' })).toHaveCount(
      0,
    );
  }
});

test('source panel uses real files and preserves the live workspace', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/demo/');

  await page.getByRole('button', { name: 'Code' }).click();
  const sourcePanel = page.getByRole('dialog', { name: 'Example source code' });
  await expect(sourcePanel).toBeVisible();
  await expect(sourcePanel.getByText('Use this example')).toHaveCount(0);
  await expect(page.getByText('Live preview uses Vue')).toHaveCount(0);
  await expect(page.locator('.demo-source__code-head')).toHaveCount(0);
  const fullScreenButton = sourcePanel.getByRole('button', {
    name: 'Full screen code',
  });
  await expect(fullScreenButton).toBeVisible();
  const toolbarAlignment = await page.evaluate(() => {
    const tab = document
      .querySelector<HTMLElement>('.demo-source [role="tab"]')!
      .getBoundingClientRect();
    const action = document
      .querySelector<HTMLElement>('.demo-source__fullscreen')!
      .getBoundingClientRect();
    return Math.abs(
      tab.top + tab.height / 2 - (action.top + action.height / 2),
    );
  });
  expect(toolbarAlignment).toBeLessThanOrEqual(1);
  const sourceGeometry = await page.evaluate(() => {
    const stage = document
      .querySelector('.demo-page-stage')!
      .getBoundingClientRect();
    const workspace = document
      .querySelector('.demo-page-workspace')!
      .getBoundingClientRect();
    const source = document
      .querySelector('.demo-source')!
      .getBoundingClientRect();
    return { stage, workspace, source };
  });
  expect(sourceGeometry.source.left).toBeGreaterThan(sourceGeometry.stage.left);
  expect(sourceGeometry.source.right).toBeLessThanOrEqual(
    sourceGeometry.stage.right + 1,
  );
  expect(sourceGeometry.workspace.left).toBe(sourceGeometry.stage.left);
  expect(sourceGeometry.workspace.right).toBeLessThanOrEqual(
    sourceGeometry.source.left,
  );
  await expect(page.getByLabel('File')).toHaveValue('0');
  await expect(page.getByLabel('File')).toContainText('planning.vue');
  await page.getByRole('tab', { name: 'React' }).click();
  await expect(page.getByLabel('File')).toContainText('planning.react.tsx');
  await fullScreenButton.click();
  await expect
    .poll(() =>
      page.evaluate(() =>
        document.fullscreenElement?.classList.contains('demo-source'),
      ),
    )
    .toBe(true);
  await page.getByRole('button', { name: 'Exit full screen code' }).click();
  await expect
    .poll(() => page.evaluate(() => document.fullscreenElement))
    .toBeNull();
  await page.keyboard.press('Escape');

  await expect(page.locator('.planning-demo')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Code' })).toBeFocused();
});

test('clipboard errors are visible and do not close the source panel', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error('denied')) },
    });
  });
  await page.goto('/demo/');
  await page.getByRole('button', { name: 'Code' }).click();
  await page.getByRole('button', { name: 'Copy file' }).click();
  await expect(page.getByRole('button', { name: 'Copy failed' })).toBeVisible();
  await expect(
    page.getByRole('dialog', { name: 'Example source code' }),
  ).toBeVisible();
});

test('grid selection controls show clear unchecked, checked and mixed states', async ({
  page,
}) => {
  await page.goto('/demo/');
  const checkboxes = page.locator('.row-select-checkbox');
  await expect(checkboxes.nth(1)).toBeVisible();

  const unchecked = await checkboxes.nth(1).evaluate((element) => ({
    appearance: getComputedStyle(element).appearance,
    borderWidth: getComputedStyle(element).borderWidth,
    background: getComputedStyle(element).backgroundColor,
    size: element.getBoundingClientRect().width,
    availableWidth:
      element.parentElement?.parentElement?.getBoundingClientRect().width,
  }));
  await checkboxes.nth(1).click();
  const selected = await checkboxes.nth(1).evaluate((element) => ({
    checked: (element as HTMLInputElement).checked,
    background: getComputedStyle(element).backgroundColor,
  }));
  const mixed = await checkboxes.nth(0).evaluate((element) => ({
    indeterminate: (element as HTMLInputElement).indeterminate,
  }));

  expect(selected.checked).toBe(true);
  expect(selected.background).toBe('rgb(19, 138, 91)');
  expect(unchecked.size).toBe(17);
  expect(unchecked.availableWidth).toBeGreaterThanOrEqual(16);
  expect(unchecked.appearance).toBe('none');
  expect(unchecked.borderWidth).toBe('2px');
  expect(unchecked.background).not.toBe(selected.background);
  expect(mixed.indeterminate).toBe(true);

  await expect(
    page.locator('.rgHeaderCell.cell-checkbox .header-controls'),
  ).toBeHidden();
  await checkboxes.nth(0).click();
  await expect(checkboxes.nth(0)).toBeChecked();
  await expect(checkboxes.nth(1)).toBeChecked();
  await expect(page.locator('.planning-demo__footer')).toContainText(
    '60 selected',
  );

  await checkboxes.nth(0).click();
  await expect(checkboxes.nth(0)).not.toBeChecked();
  await expect(checkboxes.nth(1)).not.toBeChecked();
  await expect(page.locator('.planning-demo__footer')).not.toContainText(
    'selected',
  );
});

test('deleting selected rows clears Grid selection', async ({ page }) => {
  await page.goto('/demo/');
  const checkboxes = page.locator('.row-select-checkbox');
  await checkboxes.nth(1).click();
  await checkboxes.nth(2).click();
  await expect(page.locator('.planning-demo__footer')).toContainText(
    '2 selected',
  );

  await page.locator('revo-grid').evaluate(async (element) => {
    const grid = element as any;
    const plugins = await grid.getPlugins();
    const contextMenu = plugins.find(
      (plugin: any) => plugin.config?.commandHandlers?.['row.delete'],
    );
    const planning = plugins.find(
      (plugin: any) => typeof plugin.clearRowSelection === 'function',
    );
    contextMenu.config.commandHandlers['row.delete']({
      menu: { providers: planning.providers },
      rows: grid.source.slice(0, 2).map((model: unknown) => ({ model })),
    });
  });

  await expect(page.locator('.planning-demo__footer')).toContainText(
    '98 of 98 tasks',
  );
  await expect(page.locator('.planning-demo__footer')).not.toContainText(
    'selected',
  );
  await expect
    .poll(() =>
      checkboxes.nth(0).evaluate((element) => ({
        checked: (element as HTMLInputElement).checked,
        indeterminate: (element as HTMLInputElement).indeterminate,
      })),
    )
    .toEqual({ checked: false, indeterminate: false });
});

test('grid and Kanban content stays aligned inside its cells', async ({
  page,
}) => {
  await page.goto('/demo/');
  await expect(page.locator('.planning-demo__grid')).toBeVisible();
  await expect(page.locator('.avatar-cell__image').first()).toBeVisible();

  const gridMetrics = await page.evaluate(() => {
    const avatar = document.querySelector('.avatar-cell__image') as HTMLElement;
    const readonlyCells = Array.from(
      document.querySelectorAll('revogr-data .rgCell.disabled'),
    ) as HTMLElement[];
    return {
      avatarSize: avatar?.getBoundingClientRect().height,
      avatarMargin: avatar ? getComputedStyle(avatar).margin : null,
      readonlyBackgrounds: readonlyCells.map(
        (cell) => getComputedStyle(cell).backgroundColor,
      ),
    };
  });
  expect(gridMetrics.avatarSize).toBe(20);
  expect(gridMetrics.avatarMargin).toBe('0px');
  expect(
    gridMetrics.readonlyBackgrounds.every(
      (color) => color === 'rgba(0, 0, 0, 0)',
    ),
  ).toBe(true);

  await page.getByRole('tab', { name: 'Kanban' }).click();
  await expect(page.locator('.kanban-card').first()).toBeVisible();
  const kanbanMetrics = await page.evaluate(() => ({
    columns: Array.from(
      document.querySelectorAll('.kanban-column-header-cell'),
    ).map((column) => column.getBoundingClientRect().width),
    cards: Array.from(document.querySelectorAll('.kanban-card'))
      .slice(0, 4)
      .map((card) => card.getBoundingClientRect().width),
  }));
  expect(kanbanMetrics.columns).toEqual([228, 228, 228, 228]);
  expect(kanbanMetrics.cards.every((width) => width >= 190)).toBe(true);
});

test('planning Kanban editor reuses the portrait shown on its card', async ({
  page,
}) => {
  await page.goto('/demo/');
  await page.getByRole('tab', { name: 'Kanban' }).click();

  const card = page
    .locator('.kanban-card')
    .filter({ hasText: 'API integration' });
  await expect(card).toBeVisible();
  const cardPortrait = card.locator('.planning-card__avatar img');
  await expect(cardPortrait).toBeVisible();

  await card.dblclick();
  const dialog = page.getByRole('dialog');
  const editorPortrait = dialog.locator(
    '[data-kanban-card-editor-row="assignees"] .rv-resource-picker__chip img',
  );
  await expect(editorPortrait).toBeVisible();
  await expect(editorPortrait).toHaveAttribute(
    'src',
    await cardPortrait.getAttribute('src'),
  );
});

test('planning Kanban assignee picker keeps the full people catalog', async ({
  page,
}) => {
  await page.goto('/demo/');
  await page.getByRole('tab', { name: 'Kanban' }).click();

  const card = page
    .locator('.kanban-card')
    .filter({ hasText: 'Define requirements' });
  await expect(card).toBeVisible();
  await card.dblclick();

  const dialog = page.getByRole('dialog');
  await dialog
    .locator(
      '[data-kanban-card-editor-row="assignees"] .rv-resource-picker__control',
    )
    .click();
  const options = page
    .locator('.rv-resource-picker__portal')
    .getByRole('option');
  await expect(options).toHaveCount(5);
  for (const person of ['Ava', 'Noah', 'Leo', 'Maya', 'Nina']) {
    await expect(
      page
        .locator('.rv-resource-picker__portal')
        .getByRole('option', { name: person }),
    ).toBeVisible();
  }
});

test('planning Kanban editor portrait follows a mapped Grid owner edit', async ({
  page,
}) => {
  await page.goto('/demo/');
  await page.locator('.planning-demo revo-grid').evaluate((element) => {
    const grid = element as any;
    const model = grid.source[0];
    grid.dispatchEvent(
      new CustomEvent('gridedit', {
        bubbles: true,
        composed: true,
        detail: {
          data: { 0: { owner: 'Noah' } },
          models: { 0: model },
        },
      }),
    );
  });
  await page.getByRole('tab', { name: 'Kanban' }).click();

  const card = page
    .locator('.kanban-card')
    .filter({ hasText: 'Define requirements' });
  await expect(card).toContainText('Noah');
  const cardPortrait = card.locator('.planning-card__avatar img');
  await expect(cardPortrait).toBeVisible();
  await card.dblclick();

  const editorPortrait = page
    .getByRole('dialog')
    .locator(
      '[data-kanban-card-editor-row="assignees"] .rv-resource-picker__chip img',
    );
  await expect(editorPortrait).toBeVisible();
  await expect(editorPortrait).toHaveAttribute('alt', 'Noah');
  await expect(editorPortrait).toHaveAttribute(
    'src',
    await cardPortrait.getAttribute('src'),
  );
});

test('planning Kanban refreshes its portrait after a mapped owner edit', async ({
  page,
}) => {
  await page.goto('/demo/');
  await page.getByRole('tab', { name: 'Kanban' }).click();

  const card = page
    .locator('.kanban-card')
    .filter({ hasText: 'Define requirements' });
  const portrait = card.locator('.planning-card__avatar img');
  await expect(portrait).toBeVisible();
  const initialPortrait = await portrait.getAttribute('src');

  await card.dblclick();
  const dialog = page.getByRole('dialog');
  await dialog
    .locator(
      '[data-kanban-card-editor-row="assignees"] .rv-resource-picker__control',
    )
    .click();
  await page
    .locator('.rv-resource-picker__portal')
    .getByRole('option', { name: /Noah/ })
    .click();
  await dialog.getByRole('button', { name: 'Save', exact: true }).click();

  await expect(card).toContainText('Noah');
  await expect
    .poll(() => portrait.getAttribute('src'))
    .not.toBe(initialPortrait);
});

test('planning layout stays usable at the target viewports', async ({
  page,
}) => {
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 1280, height: 720 },
    { width: 960, height: 800 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto('/demo/');
    await expect(page.locator('body')).toBeVisible();
    await expect(page.locator('.planning-demo__grid')).toBeVisible();
    const pageOverflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(pageOverflow).toBeLessThanOrEqual(1);
    const edgeAlignment = await page.evaluate(() => {
      const header = document
        .querySelector('.demo-page-header')!
        .getBoundingClientRect();
      const grid = document
        .querySelector('.planning-demo__grid')!
        .getBoundingClientRect();
      return {
        left: Math.abs(grid.left - header.left),
        right: Math.abs(grid.right - header.right),
      };
    });
    expect(edgeAlignment.left).toBeLessThanOrEqual(1);
    expect(edgeAlignment.right).toBeLessThanOrEqual(1);
    if (viewport.width < 1100) {
      await expect(page.locator('.VPLocalNav .menu')).toBeVisible();
    } else {
      await expect(page.locator('.demo-nav')).toBeVisible();
      const shellGeometry = await page.evaluate(() => {
        const sidebar = document
          .querySelector('.demo-nav')!
          .getBoundingClientRect();
        const scrollArea = document
          .querySelector('.demo-nav nav')!
          .getBoundingClientRect();
        const layout = document
          .querySelector('.demo-page-layout')!
          .getBoundingClientRect();
        const divider = document
          .querySelector('.VPNavBar .divider-line')!
          .getBoundingClientRect();
        const title = document.querySelector('.VPNavBarTitle .title')!;
        const primaryAction = document
          .querySelector('.demo-page-button--primary')!
          .getBoundingClientRect();
        const githubAction = document
          .querySelector('.demo-page-github')!
          .getBoundingClientRect();
        const stage = document.querySelector('.demo-page-stage')!;
        const grid = document.querySelector('.planning-demo__grid')!;
        return {
          sidebarWidth: sidebar.width,
          scrollbarEdge: sidebar.right - scrollArea.right,
          layoutLeft: layout.left,
          dividerLeft: divider.left,
          dividerWidth: divider.width,
          titleBorderWidth: getComputedStyle(title).borderBottomWidth,
          actionOffset: Math.abs(primaryAction.top - githubAction.top),
          stageBorderWidth: getComputedStyle(stage).borderWidth,
          gridBorderWidth: getComputedStyle(grid).borderWidth,
          sidebarTitleCount: document.querySelectorAll(
            '.demo-nav header strong',
          ).length,
        };
      });
      expect(shellGeometry.sidebarWidth).toBe(276);
      expect(shellGeometry.scrollbarEdge).toBeLessThanOrEqual(1);
      expect(shellGeometry.layoutLeft).toBe(256);
      expect(shellGeometry.dividerLeft).toBe(0);
      expect(shellGeometry.dividerWidth).toBe(viewport.width);
      expect(shellGeometry.titleBorderWidth).toBe('0px');
      expect(shellGeometry.actionOffset).toBeLessThanOrEqual(1);
      expect(shellGeometry.stageBorderWidth).toBe('0px');
      expect(shellGeometry.gridBorderWidth).toBe('1px');
      expect(shellGeometry.sidebarTitleCount).toBe(0);
    }

    if (viewport.width === 1280) {
      const gridMetrics = await page.evaluate(() => {
        const grid = document.querySelector('.planning-demo__grid');
        if (!grid) return null;

        const bounds = grid.getBoundingClientRect();
        const completeRows = Array.from(grid.querySelectorAll('.rgRow')).filter(
          (row) => {
            const rowBounds = row.getBoundingClientRect();
            return (
              rowBounds.top >= bounds.top && rowBounds.bottom <= bounds.bottom
            );
          },
        ).length;

        return { top: bounds.top, completeRows };
      });

      expect(gridMetrics).not.toBeNull();
      expect(gridMetrics!.top).toBeLessThanOrEqual(280);
      expect(gridMetrics!.completeRows).toBeGreaterThanOrEqual(9);
    }
  }
});

test('demo uses the docs sidebar surface while controls and grid borders retain contrast', async ({
  page,
}) => {
  const readSurfaces = () =>
    page.evaluate(() => {
      const color = (
        selector: string,
        property: 'backgroundColor' | 'borderColor' = 'backgroundColor',
      ) =>
        getComputedStyle(document.querySelector(selector) as Element)[property];
      return {
        canvas: color('.demo-page-layout'),
        sidebar: color('.demo-nav'),
        stage: color('.demo-page-stage'),
        grid: color('.planning-demo__grid'),
        gridHeader: color('.planning-demo__grid revogr-header .rgHeaderCell'),
        controlBorder: color('.planning-demo__search', 'borderColor'),
        gridBorder: color('.planning-demo__grid', 'borderColor'),
      };
    });

  await page.goto('/demo/');
  await page.evaluate(() =>
    localStorage.setItem('vitepress-theme-appearance', 'light'),
  );
  await page.reload();
  await expect(page.locator('.planning-demo__grid')).toBeVisible();
  expect(await readSurfaces()).toEqual({
    canvas: 'rgba(0, 0, 0, 0)',
    sidebar: 'rgb(246, 246, 252)',
    stage: 'rgba(0, 0, 0, 0)',
    grid: 'rgba(0, 0, 0, 0)',
    gridHeader: 'rgba(0, 0, 0, 0)',
    controlBorder: 'rgb(184, 194, 190)',
    gridBorder: 'rgb(184, 194, 190)',
  });

  await page.evaluate(() =>
    localStorage.setItem('vitepress-theme-appearance', 'dark'),
  );
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(page.locator('.planning-demo__grid')).toBeVisible();
  expect(await readSurfaces()).toEqual({
    canvas: 'rgba(0, 0, 0, 0)',
    sidebar: 'rgb(32, 33, 39)',
    stage: 'rgba(0, 0, 0, 0)',
    grid: 'rgba(0, 0, 0, 0)',
    gridHeader: 'rgba(0, 0, 0, 0)',
    controlBorder: 'rgb(80, 91, 86)',
    gridBorder: 'rgb(80, 91, 86)',
  });
});

test('planning Gantt uses varied schedules and aligns the Today marker', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/demo/');
  const ganttTab = page
    .locator('.planning-demo__switch button')
    .filter({ hasText: 'gantt' });
  await expect(ganttTab).toBeVisible();
  await ganttTab.click();
  await expect(page.locator('.gantt-header-flag-cap--today')).toBeVisible();
  await expect(page.locator('.gantt-bar--task').first()).toBeVisible();

  const timeline = await page.evaluate(() => {
    const grid = document.querySelector<
      HTMLElement & {
        gantt?: { zoom?: { defaultLevelId?: string } };
      }
    >('.planning-demo revo-grid.gantt-plugin')!;
    const cap = document
      .querySelector('.gantt-header-flag-cap--today')!
      .getBoundingClientRect();
    const line = document
      .querySelector('.gantt-background__flag-line--today')!
      .getBoundingClientRect();
    const leafWidths = Array.from(
      document.querySelectorAll('.gantt-header-cell--leaf'),
    )
      .map((cell) => cell.getBoundingClientRect().width)
      .filter((width) => width > 0);
    const widths = Array.from(document.querySelectorAll('.gantt-bar--task'))
      .map((bar) => bar.getBoundingClientRect().width)
      .filter((width) => width > 0);
    return {
      defaultLevelId: grid.gantt?.zoom?.defaultLevelId,
      leafWidths,
      markerOffset: Math.abs(cap.left - line.left),
      widths,
    };
  });

  expect(timeline.defaultLevelId).toBe('day-week-medium');
  expect(timeline.leafWidths.length).toBeGreaterThanOrEqual(2);
  expect(timeline.leafWidths.every((width) => Math.abs(width - 100) <= 1)).toBe(
    true,
  );
  expect(timeline.markerOffset).toBeLessThanOrEqual(1);
  expect(timeline.widths.length).toBeGreaterThanOrEqual(9);
  expect(
    Math.max(...timeline.widths) - Math.min(...timeline.widths),
  ).toBeGreaterThan(30);
});

test('planning Gantt keeps its mapped scalar assignee read-only', async ({
  page,
}) => {
  await page.goto('/demo/');
  await page.getByRole('tab', { name: 'gantt', exact: true }).click();

  const grid = page.locator('.planning-demo revo-grid.gantt-plugin');
  const assigneeCell = grid.getByRole('gridcell', { name: /Maya/ }).first();
  await expect(assigneeCell).toBeVisible();
  await expect(assigneeCell.locator('.avatar-cell__image')).toBeVisible();
  await assigneeCell.dblclick();
  await expect(
    page.locator('.revo-dropdown-menu.gantt-assignee-dropdown'),
  ).toHaveCount(0);
});
