import { expect, test } from '@playwright/test';

for (const theme of ['light', 'dark'] as const) {
  test(`ads analytics configurator filter follows ${theme} appearance`, async ({
    page,
  }) => {
    await page.addInitScript(
      (value) => localStorage.setItem('vitepress-theme-appearance', value),
      theme,
    );
    await page.goto('/demo/ads-analytics');
    const panel = page.getByRole('region', { name: 'Grid configurator' });
    await panel.getByRole('button', { name: /Columns/ }).click();
    await panel.getByRole('button', { name: 'Add Status to' }).click();
    await page
      .locator('.pivot-field-action-popover')
      .getByRole('button', { name: 'Filters' })
      .click();
    const popup = page.locator('.filter-panel-dialog:visible');
    await expect(popup).toBeVisible();
    const colors = await popup.evaluate((element) => {
      const style = getComputedStyle(element);
      return { background: style.backgroundColor, color: style.color };
    });
    const rgb = (value: string) => value.match(/\d+/g)!.slice(0, 3).map(Number);
    const brightness = (value: string) =>
      rgb(value).reduce((sum, channel) => sum + channel, 0) / 3;
    if (theme === 'dark') {
      expect(brightness(colors.background)).toBeLessThan(100);
      expect(brightness(colors.color)).toBeGreaterThan(160);
    } else {
      expect(brightness(colors.background)).toBeGreaterThan(180);
      expect(brightness(colors.color)).toBeLessThan(120);
    }
  });
}
