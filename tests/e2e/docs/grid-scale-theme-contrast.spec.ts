import { expect, test } from '@playwright/test';

for (const appearance of ['light', 'dark']) {
  test(`performance metrics remain readable with a saved dark grid on a ${appearance} page`, async ({
    page,
  }) => {
    await page.addInitScript((appearance) => {
      localStorage.setItem('vitepress-theme-appearance', appearance);
      localStorage.setItem(
        'revogrid:grid-at-scale:workspace:v1',
        JSON.stringify({ theme: 'darkCompact' }),
      );
    }, appearance);
    await page.goto('/demo/grid-at-scale');
    const theme = page.getByRole('combobox', { name: 'Theme' });
    await theme.click();
    await page
      .getByRole('option', { name: 'Dark Compact', exact: true })
      .click();
    await expect(page.locator('.hr-scale-grid')).toHaveAttribute(
      'theme',
      'darkCompact',
    );
    const panel = page.getByRole('region', {
      name: 'Browser performance metrics',
    });
    const colors = await panel.evaluate((element) => {
      const background = getComputedStyle(element).backgroundColor;
      const foreground = getComputedStyle(
        element.querySelector('strong')!,
      ).color;
      const luminance = (color: string) => {
        const channels = color
          .match(/[\d.]+/g)!
          .slice(0, 3)
          .map(Number)
          .map((value) => {
            const channel = value / 255;
            return channel <= 0.04045
              ? channel / 12.92
              : ((channel + 0.055) / 1.055) ** 2.4;
          });
        return (
          channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
        );
      };
      const values = [luminance(background), luminance(foreground)].sort(
        (a, b) => a - b,
      );
      return {
        background,
        foreground,
        contrast: (values[1] + 0.05) / (values[0] + 0.05),
      };
    });
    expect(colors.contrast, JSON.stringify(colors)).toBeGreaterThanOrEqual(4.5);
  });
}

test('saved grid theme follows the page appearance on load and change', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem('vitepress-theme-appearance', 'light');
    localStorage.setItem(
      'revogrid:grid-at-scale:workspace:v1',
      JSON.stringify({ theme: 'darkCompact' }),
    );
  });
  await page.goto('/demo/grid-at-scale');
  const grid = page.locator('.hr-scale-grid');
  await expect(grid).toHaveAttribute('theme', 'compact');
  await expect
    .poll(() =>
      grid.evaluate((element) => getComputedStyle(element).backgroundColor),
    )
    .toBe('rgb(255, 255, 255)');
  await page.locator('button.VPSwitchAppearance').first().click();
  await expect(grid).toHaveAttribute('theme', 'darkCompact');
});
