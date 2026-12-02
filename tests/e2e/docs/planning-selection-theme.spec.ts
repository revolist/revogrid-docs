import { expect, test } from '@playwright/test';

for (const theme of ['light', 'dark'] as const) {
  test(`project selection filter uses ${theme} theme`, async ({ page }) => {
    await page.addInitScript(
      (value) => localStorage.setItem('vitepress-theme-appearance', value),
      theme,
    );
    await page.goto('/demo/');
    const grid = page
      .locator('revo-grid')
      .filter({ has: page.locator('revogr-header') })
      .first();
    await expect(grid.locator('.rgCell').first()).toBeVisible();
    const filter = grid.locator('revogr-header .rv-filter:visible').first();
    await expect(filter).toBeVisible();
    await filter.click();
    const popup = grid.locator('revogr-filter-panel');
    const list = popup.locator('.filter-list-grid');
    await expect(list).toBeVisible();
    await expect(list).toHaveCSS('color-scheme', theme);
    if (theme === 'dark') await expect(list).toHaveAttribute('theme', /dark/i);
    const all = popup.locator('.search-input input[type=checkbox]');
    const option = list.locator('input[type=checkbox]').first();
    await expect(all).toBeChecked();
    await expect(option).toBeChecked();
    const colors = await all.evaluate(
      (el, optionEl) => {
        const swatch = document.createElement('span');
        swatch.style.color = 'var(--rv-ui-accent)';
        el.parentElement!.append(swatch);
        const result = {
          all: getComputedStyle(el).backgroundColor,
          option: getComputedStyle(optionEl as Element).backgroundColor,
          accent: getComputedStyle(swatch).color,
        };
        swatch.remove();
        return result;
      },
      await option.elementHandle(),
    );
    expect(colors.all).toBe(colors.accent);
    expect(colors.option).toBe(colors.accent);
  });
}
