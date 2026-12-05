import { expect, test } from '@playwright/test';

test('task board dark controls use readable dark surfaces', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem('vitepress-theme-appearance', 'dark'),
  );
  await page.goto('/demo/task-board');
  const grid = page.locator('revo-grid.project-tracker-grid');
  await expect(grid.locator('.rgCell').first()).toBeVisible();
  await grid.evaluate((element: any) => element.scrollToColumnProp('skills'));
  const badge = grid.locator('.project-skill').first();
  await expect(badge).toBeVisible();
  const brightness = (value: string) => {
    const channels = value
      .match(/[\d.]+/g)!
      .slice(0, 3)
      .map(Number);
    return (
      (channels.reduce((a, b) => a + b, 0) / 3) *
      (value.startsWith('color(') ? 255 : 1)
    );
  };
  expect(
    brightness(
      await badge.evaluate(
        (element) => getComputedStyle(element).backgroundColor,
      ),
    ),
  ).toBeLessThan(130);
  await badge.click();
  const optionBadge = page
    .locator('.revo-dropdown-menu:visible .project-skill')
    .first();
  await expect(optionBadge).toBeVisible();
  expect(
    brightness(
      await optionBadge.evaluate(
        (element) => getComputedStyle(element).backgroundColor,
      ),
    ),
  ).toBeLessThan(130);
  await page.keyboard.press('Escape');
  await grid.evaluate((element: any) => element.scrollToColumnProp('progress'));
  const slider = grid
    .locator('.project-progress-editor .revo-slider-input')
    .first();
  await expect(slider).toBeVisible();
  const thumb = await slider.evaluate((element) => {
    const style = getComputedStyle(element, '::-webkit-slider-thumb');
    return {
      opacity: style.opacity,
      background:
        getComputedStyle(element).getPropertyValue('--slider-thumb-bg'),
      border: style.borderColor,
    };
  });
  expect(Number(thumb.opacity)).toBe(1);
  expect(thumb.background.trim()).toBe('#f5f5f5');
  await grid.evaluate((element: any) =>
    element.scrollToColumnProp('department'),
  );
  await grid
    .getByRole('button', { name: 'Filter Department. All', exact: true })
    .click();
  const list = page.locator('.filter-list-grid:visible');
  await expect(list).toBeVisible();
  await expect(list).toHaveCSS('color-scheme', 'dark');
});

for (const theme of ['light', 'dark']) {
  test(`Task Board grid headers stay transparent in ${theme} mode`, async ({
    page,
  }) => {
    await page.addInitScript(
      (value) => localStorage.setItem('vitepress-theme-appearance', value),
      theme,
    );
    await page.goto('/demo/task-board');
    const headers = page.locator(
      'revo-grid.project-tracker-grid revogr-header .rgHeaderCell',
    );
    await expect(headers.first()).toBeVisible();
    const backgrounds = await headers.evaluateAll((elements) =>
      elements
        .filter((element) => element.getClientRects().length)
        .map((element) => getComputedStyle(element).backgroundColor),
    );
    expect(backgrounds.length).toBeGreaterThan(0);
    expect(backgrounds.every((color) => color === 'rgba(0, 0, 0, 0)')).toBe(
      true,
    );
  });
}
