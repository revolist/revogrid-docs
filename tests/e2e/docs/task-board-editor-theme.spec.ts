import { expect, test } from '@playwright/test';

for (const theme of ['light', 'dark'] as const) {
  test(`task board editors are readable in ${theme} appearance`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 4000, height: 1000 });
    await page.addInitScript(
      (value) => localStorage.setItem('vitepress-theme-appearance', value),
      theme,
    );
    await page.goto('/demo/task-board');
    const grid = page.locator('revo-grid.project-tracker-grid');
    await expect(grid).toBeVisible();
    const brightness = (value: string) =>
      value
        .match(/\d+/g)!
        .slice(0, 3)
        .map(Number)
        .reduce((a, b) => a + b, 0) / 3;
    await grid.evaluate((element: any) => element.scrollToColumnProp('budget'));
    for (const cell of [grid.locator('.project-money').first()]) {
      await cell.dblclick();
      const editor = grid.locator('revogr-edit input:visible');
      await expect(editor).toBeVisible();
      const colors = await editor.evaluate((element) => {
        const style = getComputedStyle(element);
        return { background: style.backgroundColor, color: style.color };
      });
      if (theme === 'dark') {
        expect(brightness(colors.background)).toBeLessThan(100);
        expect(brightness(colors.color)).toBeGreaterThan(160);
      } else {
        expect(brightness(colors.background)).toBeGreaterThan(180);
        expect(brightness(colors.color)).toBeLessThan(120);
      }
      await editor.fill('76000');
      await editor.press('Enter');
      await expect(grid.locator('.project-money').first()).toContainText(
        '76,000',
      );
      await expect(editor).toBeHidden();
    }
  });
}
