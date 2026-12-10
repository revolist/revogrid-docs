import { expect, test } from '@playwright/test';

test('demo workspace and navigation use the available width on wide screens', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1920, height: 900 });
  await page.goto('/demo/gantt');
  const geometry = await page
    .locator('.demo-page-layout')
    .evaluate((layout) => {
      const shell = layout
        .querySelector('.embedded-shell')!
        .getBoundingClientRect();
      const nav = document
        .querySelector('.VPNavBar > .wrapper > .container')!
        .getBoundingClientRect();
      return {
        shellRight: shell.right,
        navRight: nav.right,
        viewport: document.documentElement.clientWidth,
      };
    });
  expect(geometry.viewport - geometry.shellRight).toBeLessThanOrEqual(32);
  expect(geometry.viewport - geometry.navRight).toBeLessThanOrEqual(32);
});
