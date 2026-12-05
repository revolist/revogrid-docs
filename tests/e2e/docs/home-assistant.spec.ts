import { expect, test } from '@playwright/test';

test('assistant writes briefs, renders artwork, and updates the same campaign grid', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#ai-assistant', { waitUntil: 'domcontentloaded' });
  const section = page.locator('#ai-assistant');
  const widget = section.locator('.campaign-board');
  await expect(widget).toHaveCSS('border-top-width', '1px');
  await expect(widget).toHaveCSS('padding-top', '0px');
  const grid = section.locator('revo-grid');
  await expect(widget.locator('.agent-pointer, .cell-focus')).toHaveCount(0);
  await expect(grid.locator('[data-film-cell="brief-0"]')).toHaveText(
    'Explore the high peaks',
  );
  await expect(grid.locator('[data-film-cell="artwork-0"]')).toHaveText('–');
  await section.getByRole('button', { name: 'Render assets' }).focus();
  await page.keyboard.press('Enter');
  await expect(
    grid.locator('.art-cell[aria-label="Alpine light"]'),
  ).toHaveCount(2);
  await section.getByRole('button', { name: 'Update status' }).click();
  await expect(grid.locator('.is-live')).toHaveCount(6);
  await expect(section.getByRole('status')).toHaveText('6 campaigns live');
  const rows = await grid.evaluate((el: HTMLRevoGridElement) => el.getSource());
  expect(
    rows.every((row) => row.brief && row.artwork && row.status === 'Live'),
  ).toBe(true);
  await section.getByRole('button', { name: 'Fill cells' }).click();
  await expect(grid.locator('.is-live')).toHaveCount(0);
  await expect(grid.locator('[data-film-cell="brief-5"]')).toHaveText(
    'Discover the backroads',
  );
});

test('visitors cannot focus or edit the assistant grid', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#ai-assistant', { waitUntil: 'domcontentloaded' });
  const section = page.locator('#ai-assistant');
  const grid = section.locator('revo-grid');
  const brief = grid.locator('[data-film-cell="brief-0"]');
  await expect(brief).toHaveText('Explore the high peaks');
  await section.locator('.guide').focus();
  await page.keyboard.press('Tab');
  await expect(grid.locator(':focus-within')).toHaveCount(0);
  await expect(grid).not.toBeFocused();

  await brief.scrollIntoViewIfNeeded();
  const cell = await brief.boundingBox();
  await page.mouse.dblclick(
    cell!.x + cell!.width / 2,
    cell!.y + cell!.height / 2,
  );
  await page.keyboard.type('edited');
  await expect(grid).toHaveJSProperty('canFocus', false);
  await expect(grid).toHaveJSProperty('readonly', true);
  expect(await grid.evaluate((el) => el.contains(document.activeElement))).toBe(
    false,
  );
  await expect(
    grid.locator(
      'input:visible, textarea:visible, [contenteditable="true"]:visible',
    ),
  ).toHaveCount(0);
  await expect(brief).toHaveText('Explore the high peaks');
});

test('cursor arrives before the write and only its active cell enlarges', async ({
  page,
}) => {
  await page.goto('/#ai-assistant', { waitUntil: 'domcontentloaded' });
  const section = page.locator('#ai-assistant');
  await section.locator('[data-film-cell="campaign-0"]').waitFor();
  await section.locator('.campaign-board').scrollIntoViewIfNeeded();
  await expect(
    section.locator('.campaign-board').locator('header, footer, button'),
  ).toHaveCount(0);
  await expect(section.locator('.creative-preview')).toBeVisible({
    timeout: 30_000,
  });
  const sheet = section.locator('.surface');
  await expect(sheet).toHaveCSS('transform', 'none');
  const focus = sheet.locator('.cell-focus');
  await expect(focus).toHaveCount(1);
  await expect(focus.locator('[data-film-cell="artwork-0"]')).toHaveAttribute(
    'role',
    'img',
  );
  expect(
    await focus.evaluate(
      (el) =>
        el.getBoundingClientRect().width /
        el.parentElement!.getBoundingClientRect().width,
    ),
  ).toBeCloseTo(1.16, 2);

  // Observe the next edit at the moment it starts, before the value is rendered.
  const cursorArrived = await sheet.evaluate(
    (el) =>
      new Promise<boolean>((resolve) => {
        const observer = new MutationObserver(() => {
          const next = el.querySelector(
            '.cell-focus [data-film-cell="artwork-1"]',
          );
          if (!next) return;
          observer.disconnect();
          clearTimeout(timeout);
          const cell = next.closest('.rgCell')!.getBoundingClientRect();
          const tip = el
            .querySelector('.agent-pointer')!
            .getBoundingClientRect();
          resolve(
            next.textContent === '–' &&
              tip.left >= cell.left &&
              tip.left < cell.right &&
              tip.top >= cell.top &&
              tip.top < cell.bottom,
          );
        });
        const timeout = setTimeout(() => {
          observer.disconnect();
          resolve(false);
        }, 8000);
        observer.observe(el, {
          attributes: true,
          childList: true,
          subtree: true,
        });
      }),
  );
  expect(cursorArrived).toBe(true);
  await expect(sheet.locator('[data-film-cell="artwork-1"]')).toHaveAttribute(
    'role',
    'img',
  );
  await expect(sheet).toHaveCSS('transform', 'none');
  const filled = section.locator('revo-grid .art-cell');
  await expect(filled).toHaveCount(6);
  await expect(section.locator('revo-grid .is-live')).toHaveCount(6);
  await expect(sheet).toHaveCSS('transform', 'none');
  await expect(section.locator('.cell-focus')).toHaveCount(0);
  const fullyVisible = await sheet.evaluate((el) => {
    const gridViewport = el
      .querySelector('revogr-viewport-scroll')!
      .getBoundingClientRect();
    const lastCell = el
      .querySelector('[data-film-cell="status-5"]')!
      .closest('.rgCell')!
      .getBoundingClientRect();
    return (
      lastCell.right <= gridViewport.right + 1 &&
      lastCell.bottom <= gridViewport.bottom + 1
    );
  });
  expect(fullyVisible).toBe(true);
  await expect(section.locator('revo-grid .is-live')).toHaveCount(0);
});

test('assistant grid follows the homepage appearance switch', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem('vitepress-theme-appearance', 'dark'),
  );
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#ai-assistant', { waitUntil: 'domcontentloaded' });
  const widget = page.locator('#assistant-grid');
  const grid = widget.locator('revo-grid');
  await page.getByRole('button', { name: 'Update status' }).click();
  const appearance = page.getByRole('switch', { name: 'Appearance' });

  for (const [theme, surface] of [
    ['darkCompact', 'rgb(32, 33, 38)'],
    ['compact', 'rgb(255, 255, 255)'],
  ]) {
    await expect(grid).toHaveAttribute('theme', theme);
    await expect(grid).toHaveCSS('height', '336px');
    await expect(widget).toHaveCSS('background-color', surface);
    const textColor = await page
      .locator('.rg-home')
      .evaluate((el) => getComputedStyle(el).color);
    for (const selector of [
      '.header-content',
      '.campaign',
      '.brief',
      '.art-cell span',
    ]) {
      await expect(grid.locator(selector).first()).toHaveCSS(
        'color',
        textColor,
      );
    }
    await expect(grid.locator('.rgHeaderCell').first()).toHaveCSS(
      'background-color',
      'rgba(0, 0, 0, 0)',
    );
    await expect(grid.locator('revogr-header')).toHaveCSS(
      'background-color',
      'rgba(0, 0, 0, 0)',
    );
    await expect(grid.locator('.is-live')).toHaveCount(6);
    const bottomGap = await widget.evaluate((board) => {
      const row = board
        .querySelector('[data-film-cell="status-5"]')!
        .closest('.rgCell')!;
      return (
        board.getBoundingClientRect().bottom -
        row.getBoundingClientRect().bottom
      );
    });
    expect(bottomGap).toBeCloseTo(1, 0);
    if (theme === 'darkCompact') await appearance.click();
  }
});
