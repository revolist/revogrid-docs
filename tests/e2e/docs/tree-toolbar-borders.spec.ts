import { expect, test } from '@playwright/test';

test('tree toolbar icons have no joined-button separator', async ({ page }) => {
  await page.goto('/demo/tree-data');
  // The shared joined-group rule may load after the demo stylesheet in production.
  await page.addStyleTag({
    content:
      '.rv-btn-group > .rv-btn + .rv-btn { border-inline-start: 1px solid; }',
  });
  const actions = page.locator('.tree-toolbar__actions');
  const buttons = actions.locator('button');
  await expect(buttons).toHaveCount(3);
  for (const button of await buttons.all()) {
    await expect(button).toBeVisible();
    expect(
      await button.evaluate(
        (el) => getComputedStyle(el).borderInlineStartWidth,
      ),
    ).toBe('0px');
  }
  await page.getByRole('button', { name: 'Collapse all' }).click();
  await page.getByRole('button', { name: 'Expand all' }).click();
});
