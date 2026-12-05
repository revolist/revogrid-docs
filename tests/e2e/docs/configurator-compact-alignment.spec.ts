import { expect, test } from '@playwright/test';

test('configurator heading aligns its count and icons', async ({ page }) => {
  await page.goto('/demo/ads-analytics');
  await page.getByRole('button', { name: 'Columns (10)' }).click();
  const heading = page.locator('.rv-configurator-available-fields > summary');
  const title = await heading
    .locator('.rv-configurator-library-title')
    .boundingBox();
  const count = await heading
    .locator('.rv-configurator-field-count')
    .boundingBox();
  const chevron = await heading
    .locator('.rv-disclosure-summary__icon')
    .boundingBox();
  expect(title && count && chevron).toBeTruthy();
  const center = (box: NonNullable<typeof title>) => box.y + box.height / 2;
  expect(Math.abs(center(title!) - center(count!))).toBeLessThan(1.5);
  expect(Math.abs(center(title!) - center(chevron!))).toBeLessThan(1.5);
});

test('grouped filter uses compact logic and add buttons', async ({ page }) => {
  await page.goto('/demo/ads-analytics');
  await page
    .getByRole('button', { name: 'Filter', exact: true })
    .first()
    .click();
  const panel = page.getByRole('dialog', { name: 'Campaign filters' });
  for (const button of [
    panel.locator('.grouped-filter-rail > button').first(),
    panel.getByRole('button', { name: 'Add condition', exact: true }).first(),
    panel.getByRole('button', { name: 'Add group', exact: true }).first(),
  ]) {
    await expect(button).toBeVisible();
    expect((await button.boundingBox())!.height).toBeLessThanOrEqual(28);
  }
});
