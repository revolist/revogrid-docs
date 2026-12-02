import { expect, test } from '@playwright/test';

for (const width of [1280, 390]) {
  test(`nested filter logic has space from group edges at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/demo/ads-analytics');
    await page.getByRole('button', { name: 'Filter', exact: true }).click();
    const panel = page.getByRole('dialog', { name: 'Campaign filters' });
    await panel
      .getByRole('button', { name: 'Add group', exact: true })
      .first()
      .click();
    const group = panel.locator('.grouped-filter-group:not(.root)').first();
    const logic = group.locator(':scope > .grouped-filter-rail > button');
    const handle = group
      .locator(
        ':scope > .grouped-filter-group-content .grouped-filter-reorder-handle',
      )
      .first();
    await expect(logic).toBeVisible();
    for (let i = 0; i < 2; i++) {
      const groupBox = (await group.boundingBox())!;
      const logicBox = (await logic.boundingBox())!;
      const handleBox = (await handle.boundingBox())!;
      expect(logicBox.x - groupBox.x).toBeGreaterThanOrEqual(6);
      expect(
        handleBox.x - (logicBox.x + logicBox.width),
      ).toBeGreaterThanOrEqual(4);
      await logic.click();
    }
  });
}
