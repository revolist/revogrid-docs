import { expect, test } from '@playwright/test';

for (const theme of ['light', 'dark'] as const) {
  test(`grouped filter Apply uses the primary color in ${theme} mode`, async ({
    page,
  }) => {
    await page.addInitScript(
      (value) => localStorage.setItem('vitepress-theme-appearance', value),
      theme,
    );
    await page.goto('/demo/ads-analytics');
    await page
      .getByRole('button', { name: 'Filter', exact: true })
      .first()
      .click();
    const dialog = page.getByRole('dialog', { name: 'Campaign filters' });
    const apply = dialog.getByRole('button', { name: 'Apply', exact: true });
    await expect(apply).toBeEnabled();
    const colors = await apply.evaluate((element) => {
      const style = getComputedStyle(element);
      const probe = document.createElement('span');
      probe.style.backgroundColor = 'var(--rv-ui-accent)';
      element.append(probe);
      const primary = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return { actual: style.backgroundColor, primary };
    });
    expect(colors.actual).toBe(colors.primary);
    await apply.click();
    await expect(dialog).toBeHidden();
  });
}
