import { expect, test, type Locator, type Page } from '@playwright/test';

function readableSurface(surface: Locator, text: Locator, dark: boolean) {
  return expect
    .poll(async () => {
      const background = await surface.evaluate(
        (el) => getComputedStyle(el).backgroundColor,
      );
      const foreground = await text.evaluate((el) => getComputedStyle(el).color);
      const luminance = (color: string) => {
        const [r, g, b] = color.match(/[\d.]+/g)!.slice(0, 3).map((value) => {
          const s = Number(value) / 255;
          return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const bg = luminance(background);
      const fg = luminance(foreground);
      return {
        themeMatches: dark ? bg < 0.2 : bg > 0.75,
        readable: (Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05) >= 4.5,
      };
    })
    .toEqual({ themeMatches: true, readable: true });
}

async function checkPlanning(page: Page, dark: boolean) {
  const workspace = page.locator('.planning-demo');
  await expect(workspace.locator('revo-grid .rgCell').first()).toBeVisible();

  const tabs = workspace.getByRole('tablist');
  await readableSurface(tabs, tabs.getByRole('tab', { name: 'Kanban' }), dark);
  await readableSurface(
    page.locator('.embedded-shell__body'),
    workspace.locator('revo-grid revogr-data .planning-demo__task-cell').first(),
    dark,
  );
  await readableSurface(
    page.locator('body'),
    page.getByRole('heading', { name: 'Project workspace', exact: true }),
    dark,
  );
}

test('planning opens with readable dark surfaces at iPhone width', async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 852 });
  await page.addInitScript(() =>
    localStorage.setItem('vitepress-theme-appearance', 'dark'),
  );
  await page.goto('/demo/');
  await checkPlanning(page, true);
});

test('the appearance switch updates shared surfaces without reloading', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem('vitepress-theme-appearance', 'light'),
  );
  await page.goto('/demo/');
  await checkPlanning(page, false);

  const appearance = page.locator('button.VPSwitchAppearance').first();
  await appearance.click();
  await checkPlanning(page, true);

  await appearance.click();
  await checkPlanning(page, false);
});
