import { expect, test, type Page } from '@playwright/test';

async function pausePlaybackClock(page: Page) {
  await page.clock.pauseAt(
    new Date((await page.evaluate(() => Date.now())) + 1200),
  );
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('vitepress-theme-appearance', 'light');
  });
});

test('the hero paints a read-only HTML portfolio with a separate link to the live demo', async ({
  page,
}) => {
  await page.goto('/');
  const hero = page.locator('.rg-hero');
  const showcase = hero.locator('.hero-showcase');
  const artwork = showcase.getByRole('img', { name: /animated portfolio/i });

  await expect(artwork).toBeVisible();
  await expect(
    showcase.getByText('Product Operations', { exact: true }),
  ).toHaveCount(0);
  const rail = showcase.locator('.showcase-view-rail');
  await expect(rail.locator('button')).toHaveCount(0);
  await expect(rail.locator('[data-active]')).toHaveCSS('font-weight', '450');
  const view = artwork.locator('.showcase-scene');
  const assistant = artwork.locator('.showcase-assistant[inert]');
  const workspaceBounds = (await showcase.boundingBox())!;
  const viewBounds = (await view.boundingBox())!;
  const assistantBounds = (await assistant.boundingBox())!;
  expect(viewBounds.height).toBeGreaterThanOrEqual(568);
  expect(viewBounds.width + assistantBounds.width).toBeCloseTo(
    workspaceBounds.width - 2,
    1,
  );
  expect(viewBounds.x).toBeCloseTo(workspaceBounds.x + 1, 1);
  expect(assistantBounds.x).toBeCloseTo(viewBounds.x + viewBounds.width, 1);
  expect(assistantBounds.height).toBeCloseTo(viewBounds.height, 1);
  await expect(artwork.locator('tbody tr')).toHaveCount(12);
  await expect(artwork.getByText('Commerce API')).toBeVisible();
  await expect(artwork.getByText('Audit exports')).toBeVisible();
  await expect(artwork.locator('thead')).toContainText('Workstream');
  await expect(artwork.locator('thead')).toContainText('Due date');
  await expect(
    artwork.getByText('Project portfolio', { exact: true }),
  ).toHaveCount(0);
  await expect(artwork.getByText('$180,000')).toBeVisible();
  await expect(
    view.locator('button, input, select, [contenteditable="true"]'),
  ).toHaveCount(0);
  await expect(assistant.locator('.rv-ai-chat')).toBeVisible();
  await expect(assistant.locator('textarea')).toBeVisible();
  await expect(hero.locator('video, canvas')).toHaveCount(0);
  await expect(
    hero.getByRole('link', { name: 'Try live demo' }),
  ).toHaveAttribute('href', '/demo/');
});

test('all six HTML scenes follow the headline and return to the opening grid', async ({
  page,
}) => {
  await page.clock.install();
  await page.goto('/');
  const stage = page.locator('.showcase-stage');
  const showcase = page.locator('.hero-showcase');
  const badge = page.locator('.rg-hero-product-label');
  await expect(stage).toHaveAttribute('data-showcase-view', 'grid');
  const height = (await showcase.boundingBox())!.height;
  await pausePlaybackClock(page);

  for (const [view, title, detail, prompt] of [
    ['pivot', 'Pivot', '.pivot-sheet tfoot', 'Sum the budget by status.'],
    [
      'charts',
      'Charts',
      '.chart-bar',
      'How much have we spent across all projects?',
    ],
    [
      'gantt',
      'Gantt',
      '.timeline-bar',
      'What needs to finish before Customer portal starts?',
    ],
    [
      'scheduler',
      'Scheduler',
      '.schedule-card',
      'What is the new time for Customer portal?',
    ],
    ['kanban', 'Kanban', '.board-card', 'How much work is in review?'],
    [
      'grid',
      'Data Grid',
      '.grid-sheet thead',
      'Sum the selected budget cells.',
    ],
  ] as const) {
    await expect
      .poll(
        async () => {
          await page.clock.runFor(250);
          return stage.getAttribute('data-showcase-view');
        },
        { intervals: [20] },
      )
      .toBe(view);
    await expect(stage.locator(detail).first()).toBeVisible();
    await expect(showcase.locator('aside')).toHaveCount(1);
    const assistant = showcase.locator(
      `[data-assistant-view="${view}"][inert]`,
    );
    if (view === 'kanban') {
      await page.clock.runFor(1330);
      await expect(stage.locator('.board')).toHaveClass(/board--holding/);
      await expect(
        showcase.locator('.showcase-cursor .rv-cursor-name'),
      ).toHaveText('Sam Rivera');
      await expect(stage.locator('.board-owner')).toHaveCount(12);
      await page.clock.runFor(4400);
      await expect(stage.locator('.board')).toHaveClass(/board--reordered/);
      await expect(stage.locator('.board')).not.toHaveClass(/board--holding/);
    } else if (view === 'scheduler') {
      const card = stage.locator('.schedule-card--resizable');
      const grip = card.locator('.schedule-resize-grip');
      await page.clock.runFor(850);
      const pickup = showcase.locator(
        '.showcase-click[data-target-view="scheduler"][data-target-kind="focus"]',
      );
      await expect
        .poll(
          async () => {
            await page.clock.runFor(40);
            return pickup.count();
          },
          { intervals: [20] },
        )
        .toBe(1);
      await expect(grip).toBeVisible();
      await expect(card.locator('.schedule-time')).toHaveText('10:00–12:00');
      await expect(stage.locator('.schedule-resize-guide')).toHaveText('09:30');
      const before = (await card.boundingBox())!;
      await page.clock.runFor(4650);
      await expect(card.locator('.schedule-time')).toHaveText('09:30–12:00');
      await expect
        .poll(async () => Math.round((await card.boundingBox())!.y - before.y))
        .toBeLessThan(-25);
      const after = (await card.boundingBox())!;
      expect(after.y + after.height).toBeCloseTo(before.y + before.height, 0);
      await expect(assistant.locator('.rv-ai-result-metrics')).toContainText(
        '10:00',
      );
      await expect(assistant.locator('.rv-ai-result-metrics')).toContainText(
        '09:30',
      );
    } else {
      await page.clock.runFor(view === 'grid' ? 2400 : 4850);
    }
    await expect(assistant.locator('.rv-ai-message--user')).toHaveText(prompt);
    await expect(assistant.locator('.rv-ai-message--assistant')).toBeVisible();
    await expect(
      assistant.locator('.rv-ai-message--assistant'),
    ).not.toContainText('Reading this view');
    if (view === 'charts') {
      const budget = assistant.locator('.rv-ai-result-content');
      await expect(budget.locator('dd')).toHaveText([
        '$1,562,000',
        '$889,000',
        '$673,000',
      ]);
      await expect(stage.locator('.chart-spent')).toHaveCount(12);
      await expect(stage.locator('.chart-remaining')).toHaveCount(12);
      await expect(
        stage.locator('.chart-bar--highlighted .chart-spent'),
      ).toHaveCSS('background-image', /repeating-linear-gradient/);
    }
    if (view === 'gantt') {
      const links = stage.locator('.timeline-links .dependency');
      await expect(links).toHaveCount(5);
      for (const link of await links.all()) {
        await expect(link).toHaveAttribute('d', /[qQ]/);
      }
    }
    if (view === 'kanban') {
      await expect
        .poll(() =>
          stage
            .locator('.board-card img')
            .evaluateAll(
              (avatars) =>
                avatars.filter(
                  (image) => (image as HTMLImageElement).naturalWidth > 0,
                ).length,
            ),
        )
        .toBe(12);
    }
    await expect(
      stage.getByText(
        /^(Portfolio by status|Portfolio budget|Release timeline|Team calendar|Delivery board)$/,
      ),
    ).toHaveCount(0);
    await expect(badge).toHaveText(title);
    await expect(showcase.locator('.showcase-tabs [data-active]')).toHaveText(
      title,
    );
    expect((await showcase.boundingBox())!.height).toBeCloseTo(height, 1);
  }
});

test('Data Grid summarizes the selection and then types and applies a rename', async ({
  page,
}) => {
  await page.clock.install();
  await page.goto('/');
  const stage = page.locator('.showcase-stage');
  await expect(stage).toHaveAttribute('data-showcase-view', 'grid');
  await pausePlaybackClock(page);
  const assistant = page.locator('.showcase-assistant');
  const composer = assistant.locator('textarea');
  const userMessage = assistant.locator('.rv-ai-message--user');
  const prompt = 'Sum the selected budget cells.';
  const welcome = assistant.locator('.rv-ai-chat-empty');

  await expect(welcome).toContainText('Explore this view');
  await expect(welcome).toContainText(prompt);
  await expect(composer).toHaveValue('');
  await expect(userMessage).toHaveCount(0);
  await expect
    .poll(
      async () => {
        await page.clock.runFor(40);
        return page
          .locator('.showcase-click[data-target-kind="selection"]')
          .count();
      },
      { intervals: [20] },
    )
    .toBe(1);
  await expect(
    stage.getByText('Summarize selection', { exact: true }),
  ).toBeVisible();
  await expect(
    stage.getByText('12 budget cells selected', { exact: true }),
  ).toBeVisible();
  await expect(userMessage).toHaveText(prompt);
  await expect(welcome).toHaveCount(0);
  await expect(assistant).not.toHaveAttribute('data-typing', 'true');
  await expect(composer).toHaveValue('');
  await expect(composer).not.toBeFocused();
  await expect(assistant.locator('.rv-ai-message--assistant')).toContainText(
    'Reading this view',
  );
  await page.clock.runFor(620);
  await expect(
    stage.getByText('12 budget cells selected', { exact: true }),
  ).toBeVisible();
  await expect(stage.getByText('$1,562,000', { exact: true })).toBeVisible();
  const gridResult = page.locator('.showcase-assistant .rv-ai-result-metrics');
  await expect(gridResult.getByText('Sum', { exact: true })).toBeVisible();
  await expect(
    gridResult.getByText('$1,562,000', { exact: true }),
  ).toBeVisible();

  const projectCell = stage.locator('[data-showcase-edit="grid"]');
  const composerClick = page.locator(
    '.showcase-click[data-target-kind="composer"][data-target-view="grid"]',
  );
  await expect
    .poll(
      async () => {
        await page.clock.runFor(40);
        return composerClick.count();
      },
      { intervals: [20] },
    )
    .toBe(1);
  await expect(composer).toHaveValue('');
  await page.clock.runFor(725);
  await expect(composer).toHaveValue(/^Rename Mobile/);
  await expect(userMessage).toHaveText(prompt);
  await expect(projectCell).toContainText('Mobile app');

  const sendClick = page.locator(
    '.showcase-click[data-target-kind="send"][data-target-view="grid"]',
  );
  await expect
    .poll(
      async () => {
        await page.clock.runFor(40);
        return sendClick.count();
      },
      { intervals: [20] },
    )
    .toBe(1);
  await expect(userMessage).toHaveText([
    prompt,
    'Rename Mobile app to Mobile launch.',
  ]);
  const editResponse = assistant.locator('.rv-ai-message--assistant').last();
  await expect(editResponse).toContainText('Updating project name');
  await expect(projectCell).toContainText('Mobile app');
  await page.clock.runFor(600);
  await expect(editResponse).toContainText(
    'Renamed Mobile app to Mobile launch.',
  );
  await expect(projectCell).toContainText('Mobile launch');
  await expect(projectCell).toHaveAttribute('data-grid-edited', 'true');
  await expect(composer).toHaveValue('');
  await expect(gridResult).toHaveCount(1);
  await expect(
    gridResult.getByText('$1,562,000', { exact: true }),
  ).toBeAttached();

  const click = page.locator(
    '.showcase-click[data-target-tab][data-target-view="pivot"]',
  );
  await expect
    .poll(
      async () => {
        await page.clock.runFor(80);
        return click.count();
      },
      { intervals: [20] },
    )
    .toBe(1);
  await expect(stage).toHaveAttribute('data-showcase-view', 'grid');
  await expect(
    page.locator('.showcase-cursor[data-visible="true"] .rv-cursor'),
  ).toBeVisible();
  await page.clock.runFor(400);
  await expect(stage).toHaveAttribute('data-showcase-view', 'pivot');
  const grandTotal = stage.locator('[data-showcase-focus="pivot"]');
  await expect(grandTotal).not.toHaveAttribute('data-cell-focused', 'true');
  await expect
    .poll(
      async () => {
        await page.clock.runFor(40);
        return page
          .locator(
            '.showcase-click[data-target-kind="focus"][data-target-view="pivot"]',
          )
          .count();
      },
      { intervals: [20] },
    )
    .toBe(1);
  await expect(grandTotal).toHaveAttribute('data-cell-focused', 'true');
  await expect
    .poll(
      async () => {
        await page.clock.runFor(40);
        return page
          .locator('.showcase-click[data-target-kind="composer"]')
          .count();
      },
      { intervals: [20] },
    )
    .toBe(1);
  await expect(assistant).toHaveAttribute('data-typing', 'true');
  await expect(composer).toHaveValue('');
  await page.clock.runFor(740);
  await expect(composer).toHaveValue(/^Sum the/);
  await expect(userMessage).toHaveCount(0);
  await page.clock.runFor(2250);
  await expect(userMessage).toHaveText('Sum the budget by status.');
  await expect(composer).toHaveValue('');
  const pivotResult = page.locator('.showcase-assistant .rv-ai-result-table');
  await expect(grandTotal).toHaveAttribute('data-cell-focused', 'true');
  await expect(
    pivotResult.getByText('Budget by status', { exact: true }),
  ).toBeVisible();
  await expect(
    pivotResult.getByText('$450,000', { exact: true }),
  ).toBeVisible();
  await expect(
    pivotResult.getByText('$1,562,000', { exact: true }),
  ).toBeVisible();
});

test('mobile playback keeps the data and AI conversation at the top', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.install();
  await page.goto('/');

  const stage = page.locator('.showcase-stage');
  const assistant = page.locator('.showcase-assistant');
  const chat = assistant.locator('.rv-ai-chat-viewport');
  const grid = stage.locator('[data-scene="grid"]');
  await expect(grid.getByText('Commerce API')).toBeVisible();
  await pausePlaybackClock(page);
  await page.clock.runFor(2800);

  await expect(assistant.locator('.rv-ai-result-metrics')).toBeVisible();
  await expect(grid).toHaveJSProperty('scrollTop', 0);
  await expect(chat).toHaveJSProperty('scrollTop', 0);

  await page.clock.runFor(5450);
  await expect(stage).toHaveAttribute('data-showcase-view', 'pivot');
  await page.clock.runFor(4850);

  const pivot = stage.locator('[data-scene="pivot"]');
  await expect(
    assistant.getByText('Budget by status', { exact: true }),
  ).toBeVisible();
  await expect(pivot).toHaveJSProperty('scrollTop', 0);
  await expect(chat).toHaveJSProperty('scrollTop', 0);
  expect(
    await chat.evaluate(
      ({ clientHeight, scrollHeight }) => scrollHeight - clientHeight,
    ),
  ).toBeLessThanOrEqual(1);
});

test('switching themes preserves the current scene and its playback position', async ({
  page,
}) => {
  await page.clock.install();
  await page.goto('/');
  const stage = page.locator('.showcase-stage');
  const themeToggle = page.getByRole('switch', { name: 'Appearance' }).first();
  await expect(stage).toHaveAttribute('data-showcase-view', 'grid');
  await pausePlaybackClock(page);
  await page.clock.runFor(8250);
  await expect(stage).toHaveAttribute('data-showcase-view', 'pivot');

  await themeToggle.click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(stage).toHaveAttribute('data-showcase-view', 'pivot');
  await page.clock.runFor(6100);
  await expect(stage).toHaveAttribute('data-showcase-view', 'charts');
});

test('reduced motion presents the opening scene without automatic playback', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install();
  await page.goto('/');
  const scene = page.locator('.showcase-stage');
  await expect(scene).toHaveAttribute('data-showcase-view', 'grid');
  await expect(scene.locator('.grid-sheet tbody tr').first()).toHaveCSS(
    'animation-name',
    'none',
  );
  await page.clock.runFor(36000);
  await expect(scene).toHaveAttribute('data-showcase-view', 'grid');
  await expect(page.locator('.showcase-cursor')).toHaveCount(0);
  await expect(
    page.locator('.showcase-assistant .rv-ai-result-metrics'),
  ).toBeVisible();
  await expect(page.locator('.showcase-assistant textarea')).toHaveValue('');
});
