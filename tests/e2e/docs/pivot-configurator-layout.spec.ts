import { expect, test } from '@playwright/test';

for (const width of [1440, 980]) {
  test(`opening the financial configurator keeps the report usable at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/demo/pivot-financial');
    const report = page.locator('.financial-pivot-showcase');
    const grid = report.locator('.financial-pivot-grid-view revo-grid');
    await expect(grid.locator('revogr-data .rgCell').first()).toBeVisible();
    const readYearSelection = () =>
      grid.evaluate((element) => {
        const pivotGrid = element as HTMLElement & {
          pivot?: { filterSelections?: { Year?: number[] } };
        };
        return pivotGrid.pivot?.filterSelections?.Year;
      });
    const yearSelection = await readYearSelection();
    expect(yearSelection).toEqual([2024, 2025]);
    // Reproduce navigation that loads the docs flex utility after the report styles.
    await page.addStyleTag({ content: '.flex { display: flex; }' });
    const toggle = report.getByRole('button', { name: 'Configurator' });
    await toggle.click();
    const panel = report.getByRole('complementary', { name: 'Pivot fields' });
    await expect(
      panel.getByRole('searchbox', { name: 'Search fields' }),
    ).toBeVisible();
    await expect(panel.locator('.pivot-member-filter-chips')).toBeHidden();
    expect(await readYearSelection()).toEqual(yearSelection);
    await expect(grid.locator('revogr-data .rgCell').first()).toBeInViewport();

    const [mainBox, panelBox] = await Promise.all([
      report.locator('.financial-pivot-main').boundingBox(),
      panel.boundingBox(),
    ]);
    expect(panelBox!.x).toBeGreaterThanOrEqual(mainBox!.x + mainBox!.width - 1);
    expect(Math.abs(panelBox!.y - mainBox!.y)).toBeLessThanOrEqual(1);

    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(toggle).toBeFocused();
  });
}
