import { expect, test } from '@playwright/test';

for (const theme of ['light', 'dark'] as const) {
  test(`configurator filter condition divider follows ${theme} theme`, async ({
    page,
  }) => {
    await page.addInitScript(
      (value) => localStorage.setItem('vitepress-theme-appearance', value),
      theme,
    );
    await page.goto('/demo/ads-analytics');
    const panel = page.getByRole('region', { name: 'Grid configurator' });
    await panel.getByRole('button', { name: /Columns/ }).click();
    await panel.getByRole('button', { name: 'Add ROAS to' }).click();
    await page
      .locator('.pivot-field-action-popover')
      .getByRole('button', { name: 'Filters' })
      .click();
    const popup = page.locator('.filter-panel-dialog:visible');
    await expect(popup).toBeVisible();
    const add = popup.getByRole('button', { name: 'Add condition' });
    const divider = popup.locator('.add-filter-divider');
    if (!(await divider.count())) await add.click();
    await expect(divider).toBeVisible();
    const colors = await divider.evaluate((el) => ({
      divider: getComputedStyle(el).borderBottomColor,
      header: getComputedStyle(
        el
          .closest('.filter-panel-dialog')!
          .querySelector('.filter-popup-header')!,
      ).borderBottomColor,
    }));

    expect(colors.divider).toBe(colors.header);
  });
}
