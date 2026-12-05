import { expect, test } from '@playwright/test';

for (const [path, shell] of [
  ['/demo/', '.embedded-shell'],
  ['/demo/project-budget', '.workbench--project-budget'],
  ['/demo/demand-forecast', '.forecast'],
] as const) {
  test(`${path} fills its embedded workspace`, async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 900 });
    await page.goto(path);
    const workspace = page.locator('.demo-page-workspace');
    const demo = workspace.locator(shell).first();
    await expect(demo).toBeVisible();
    const workspaceBox = await workspace.boundingBox();
    const demoBox = await demo.boundingBox();
    expect(workspaceBox).not.toBeNull();
    expect(demoBox).not.toBeNull();
    expect(Math.abs(demoBox!.x - workspaceBox!.x)).toBeLessThan(2);
    expect(Math.abs(demoBox!.width - workspaceBox!.width)).toBeLessThan(2);
  });
}
