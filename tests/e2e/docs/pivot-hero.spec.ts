import { expect, test, type Locator, type Page } from '@playwright/test';

test.beforeEach(({ page }) => {
  page.setDefaultTimeout(40_000);
});

const previewWidths = [1440, 1024, 390];

async function measurePreviews(page: Page, preview: Locator) {
  const widths: number[] = [];
  for (const width of previewWidths) {
    await page.setViewportSize({ width, height: 900 });
    widths.push(await preview.evaluate((element) => element.offsetWidth));
  }
  return widths;
}

async function expectAlignedTracks(tracks: Locator) {
  const bounds = await tracks.evaluateAll((elements) =>
    elements.slice(0, 16).map((element) => {
      const { left, width } = element.getBoundingClientRect();
      return { left, width };
    }),
  );
  expect(bounds.length).toBeGreaterThan(1);
  const [first] = bounds;
  expect(first.width).toBeGreaterThan(0);
  for (const track of bounds) {
    expect(track).toEqual(first);
  }
}

test('matches the homepage preview width on desktop and mobile', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/', { waitUntil: 'commit' });
  const mainPreview = page.locator('.rg-hero-showcase');
  await expect(mainPreview).toBeVisible({ timeout: 35_000 });
  const homepageWidths = await measurePreviews(page, mainPreview);

  await page.goto('/pivot/', { waitUntil: 'commit' });
  const pivotPreview = page.locator('.pivot-workspace');
  await expect(pivotPreview).toBeVisible({ timeout: 35_000 });
  expect(await measurePreviews(page, pivotPreview)).toEqual(homepageWidths);

  await page.setViewportSize({ width: 1440, height: 900 });
  const headline = page.locator('.pivot-hero .hero-title');
  const textBottom = await headline.evaluate((element) => {
    const prefix = [...element.childNodes].find((node) =>
      node.textContent?.includes('Turn raw rows into'),
    );
    const pill = element.querySelector('.hero-title-part');
    const range = document.createRange();
    range.selectNodeContents(prefix!);
    const prefixBottom = range.getBoundingClientRect().bottom;
    range.selectNodeContents(pill!);
    return { prefix: prefixBottom, pill: range.getBoundingClientRect().bottom };
  });
  expect(textBottom.pill).toBe(textBottom.prefix);
});

test('plays the Pivot story and lets visitors jump to the regional breakdown from the toolbar', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1150 });
  await page.goto('/pivot/', { waitUntil: 'commit' });
  const tour = page.getByRole('region', {
    name: 'Pivot, charts and AI walkthrough',
  });
  const workspace = tour.locator('.pivot-workspace');
  await expect(
    page.getByRole('link', { name: 'Try the Pivot demo' }),
  ).toHaveAttribute('href', '/demo/pivot', { timeout: 35_000 });
  const backdrop = await page.locator('.pivot-hero').evaluate((hero) => ({
    width: Number.parseFloat(getComputedStyle(hero, '::before').width),
    viewport: document.documentElement.clientWidth,
    page: document.documentElement.scrollWidth,
  }));
  expect(backdrop.width).toBe(backdrop.viewport);
  expect(backdrop.page).toBe(backdrop.viewport);
  await expect(workspace.locator('[data-typing="true"]')).toBeVisible();
  await expect(
    workspace.locator('.showcase-cursor[data-visible="true"]'),
  ).toBeVisible();
  const pivotTable = workspace.getByRole('table', {
    name: 'Budget by workstream and region',
  });
  await expect(pivotTable).toBeVisible();
  await expect(
    pivotTable.getByRole('columnheader', { name: /Q1.*Jan.*Mar/ }),
  ).toBeVisible();
  await expect(workspace.getByText('Quarter', { exact: true })).toBeVisible();
  await expect(workspace.locator('.field-chip-active')).not.toHaveCSS(
    'animation-name',
    'none',
  );
  await expect(
    pivotTable.getByRole('row', { name: /Platform 36 rows/ }),
  ).toContainText('$735K');
  await expect(
    workspace.getByText('Budget by workstream and region', { exact: true }),
  ).toHaveCount(0);
  const avatar = workspace
    .locator('.showcase-assistant-heading .showcase-assistant-avatar i')
    .first();
  await expect(avatar).toBeVisible();
  const avatarStyle = await avatar.evaluate((dot) => ({
    color: getComputedStyle(dot).backgroundColor,
    animation: getComputedStyle(dot).animationName,
  }));
  expect(avatarStyle.color).not.toBe('rgba(0, 0, 0, 0)');
  expect(avatarStyle.animation).not.toBe('none');
  const tableWidth = await pivotTable.evaluate((table) => ({
    outer: table.parentElement!.clientWidth,
    rendered: table.clientWidth,
  }));
  expect(tableWidth.rendered).toBeGreaterThanOrEqual(tableWidth.outer - 1);
  await expectAlignedTracks(pivotTable.locator('.total-track'));

  await tour.getByRole('button', { name: 'Charts', exact: true }).click();
  await expect(
    tour.getByText('$1,923,200 spent', { exact: true }),
  ).toBeVisible();
  await expect(workspace.getByRole('listitem')).toHaveCount(4);
  await expect(workspace.locator('.bar').first()).not.toHaveCSS(
    'animation-name',
    'none',
  );
  await expect(
    tour.getByRole('button', { name: /^(Play|Pause)$/ }),
  ).toHaveCount(0);
  await expect(tour.getByText('budget-2026.csv', { exact: false })).toHaveCount(
    0,
  );
  await expect(
    workspace.getByRole('table', { name: 'Variance by workstream and region' }),
  ).toBeVisible();
  await expect(
    tour.getByRole('button', { name: 'Breakdown', exact: true }),
  ).toHaveCount(0);
  await tour.getByRole('button', { name: 'Data Grid' }).click();
  const rawGrid = workspace.getByRole('table', {
    name: 'Monthly project budget and spend',
  });
  await expect(
    rawGrid.getByRole('columnheader', { name: 'Variance' }),
  ).toBeVisible();
  await expect(
    rawGrid
      .getByRole('row', { name: /Commerce API.*Dec 2026/ })
      .getByRole('cell', { name: '+$1,500', exact: true }),
  ).toBeVisible();
  await expect(
    rawGrid
      .getByRole('row', { name: /Data platform.*Dec 2026/ })
      .getByRole('cell', { name: '-$1,100', exact: true }),
  ).toBeVisible();
  await expectAlignedTracks(rawGrid.locator('.spend-track'));
});

for (const width of [1440, 390]) {
  test(`keeps the preview height fixed and scrolls the assistant at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1150 });
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/pivot/', { waitUntil: 'commit' });
    const tour = page.getByRole('region', {
      name: 'Pivot, charts and AI walkthrough',
    });
    const workspace = tour.locator('.pivot-workspace');
    await expect(
      tour.getByRole('button', { name: 'Charts', exact: true }),
    ).toBeVisible({ timeout: 35_000 });

    await page.clock.install();
    await tour.getByRole('button', { name: 'Charts', exact: true }).click();
    const initialHeight = await workspace.evaluate(
      (element) => element.offsetHeight,
    );
    await page.clock.runFor(15_000);
    const answerScene = workspace.locator('[data-table-scene="answers"]');
    const answer = answerScene.getByRole('cell', {
      name: '+$22.7K',
      exact: true,
    });
    await expect(answer).toBeVisible();
    await expect(answer).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(answer).not.toHaveCSS('box-shadow', 'none');
    await expectAlignedTracks(answerScene.locator('.variance-track'));
    await expect(workspace.locator('.rv-ai-result-content')).toContainText(
      '+$22,700',
    );
    expect(await workspace.evaluate((element) => element.offsetHeight)).toBe(
      initialHeight,
    );

    const messages = workspace.getByRole('log', {
      name: 'Conversation messages',
    });
    const scroll = () =>
      messages.evaluate((element) => ({
        top: element.scrollTop,
        end: element.scrollHeight - element.clientHeight,
      }));
    const end = await scroll();
    expect(end.end).toBeGreaterThan(0);
    expect(end.top).toBeCloseTo(end.end, 0);
    await messages.press('Home');
    await page.clock.runFor(250);
    await expect.poll(async () => (await scroll()).top).toBe(0);
    await workspace.getByRole('button', { name: 'Jump to latest' }).click();
    expect((await scroll()).top).toBeCloseTo(end.end, 0);

    const widths = await workspace.evaluate((element) => {
      const result = element.querySelector('.rv-ai-result-content');
      return {
        pageFits: document.documentElement.scrollWidth <= innerWidth,
        resultFits: !!result && result.scrollWidth <= result.clientWidth,
      };
    });
    expect(widths).toEqual({ pageFits: true, resultFits: true });
  });
}

test('uses a still Pivot preview when reduced motion is requested', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/pivot/', { waitUntil: 'commit' });
  const tour = page.getByRole('region', {
    name: 'Pivot, charts and AI walkthrough',
  });
  await expect(
    tour.getByRole('table', { name: 'Budget by workstream and region' }),
  ).toBeVisible({ timeout: 35_000 });
  const operations = tour.getByRole('button', { name: 'Operations 36 rows' });
  await expect(tour.locator('.heat-cell').first()).toHaveCSS(
    'animation-name',
    'none',
  );
  await expect(operations).toHaveAttribute('aria-expanded', 'false');
  await operations.press('Enter');
  await expect(operations).toHaveAttribute('aria-expanded', 'true');
  await expect(
    tour.getByRole('cell', { name: '$150K', exact: true }),
  ).toBeVisible();
  await operations.press('Enter');
  await expect(
    tour.getByRole('cell', { name: '$150K', exact: true }),
  ).toHaveCount(0);
  await page.clock.install();
  await tour.getByRole('button', { name: 'Charts', exact: true }).click();
  await page.clock.runFor(15_000);
  await expect(
    tour.getByText('$1,923,200 spent', { exact: true }),
  ).toBeVisible();
  await expect(
    tour.locator('.showcase-cursor[data-visible="true"]'),
  ).toHaveCount(0);
});

async function expectReadableText(locator: Locator, pseudo?: string) {
  await expect(locator).toBeVisible();
  const contrast = await locator.evaluate((element, pseudo) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const context = canvas.getContext('2d')!;

    function luminance() {
      const channels = [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
      const [red, green, blue] = channels.map((channel) => {
        const value = channel / 255;
        return value <= 0.04045
          ? value / 12.92
          : ((value + 0.055) / 1.055) ** 2.4;
      });
      return red * 0.2126 + green * 0.7152 + blue * 0.0722;
    }

    const backgrounds = [];
    for (let node: Element | null = element; node; node = node.parentElement) {
      backgrounds.unshift(getComputedStyle(node).backgroundColor);
    }
    for (const background of backgrounds) {
      context.fillStyle = background;
      context.fillRect(0, 0, 1, 1);
    }
    const surface = luminance();
    const style = getComputedStyle(element, pseudo);
    context.fillStyle = style.color;
    if (pseudo) context.globalAlpha = Number(style.opacity);
    context.fillRect(0, 0, 1, 1);
    const text = luminance();
    return (Math.max(text, surface) + 0.05) / (Math.min(text, surface) + 0.05);
  }, pseudo);
  expect(contrast).toBeGreaterThanOrEqual(4.5);
}

test('keeps the Pivot hero readable when switching themes', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/pivot/', { waitUntil: 'commit' });
  const workspace = page.getByRole('region', {
    name: 'Pivot, charts and AI walkthrough',
  });
  const pivotTable = workspace.getByRole('table', {
    name: 'Budget by workstream and region',
  });
  await expect(pivotTable).toBeVisible({ timeout: 35_000 });
  await expect(page.locator('html')).toHaveClass(/\bdark\b/);
  await expectReadableText(
    workspace.getByRole('button', { name: 'Data Grid' }),
  );
  await expectReadableText(
    pivotTable.getByRole('cell', { name: '$162K', exact: true }),
  );
  await expectReadableText(workspace.locator('.showcase-assistant-heading'));
  await expectReadableText(workspace.getByText(/^Grouped 144 monthly rows/));
  await expectReadableText(workspace.locator('textarea'), '::placeholder');

  await workspace.getByRole('button', { name: 'Charts', exact: true }).click();
  await expectReadableText(
    workspace.getByText('$1,923,200 spent', { exact: true }),
  );
  await workspace.getByRole('button', { name: 'Data Grid' }).click();
  const header = workspace.getByRole('columnheader', { name: 'Project' });
  await expectReadableText(header);
  await page.getByRole('switch', { name: 'Appearance' }).click();
  await expect(page.locator('html')).not.toHaveClass(/\bdark\b/);
  await expectReadableText(header);
});
