import { expect, test } from '@playwright/test';

test('Growth Explorer exposes its separated JavaScript and shared projection', async ({
  page,
}) => {
  await page.goto('/demo/growth-explorer');
  await expect(
    page.getByRole('heading', { name: 'Growth Explorer' }),
  ).toBeVisible();
  await expect(page.locator('revo-grid')).toBeVisible();
  await page.getByRole('button', { name: 'Code', exact: true }).click();
  const source = page.getByRole('dialog', { name: 'Example source code' });
  await source.getByRole('tab', { name: 'Vue', exact: true }).click();
  await expect(source.locator('select')).toContainText('GrowthExplorer.vue');
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectScaleUps',
  );
  await expect(source.locator('.demo-source__code')).not.toContainText(
    'mountAdvancedGrid',
  );
  await source.getByRole('tab', { name: 'React', exact: true }).click();
  await expect(source.locator('select')).toContainText(
    'GrowthExplorer.react.tsx',
  );
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectScaleUps',
  );
  await expect(source.locator('.demo-source__code')).not.toContainText(
    'mountAdvancedGrid',
  );
  await source.getByRole('tab', { name: 'Angular', exact: true }).click();
  await expect(source.locator('select')).toContainText(
    'growth-explorer.angular.ts',
  );
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectScaleUps',
  );
  await expect(source.locator('.demo-source__code')).not.toContainText(
    'mountAdvancedGrid',
  );
  await source.getByRole('tab', { name: 'JavaScript', exact: true }).click();
  await expect(source.locator('select')).toContainText(
    'scale-up-projection.ts',
  );
  await source
    .locator('select')
    .selectOption({ label: 'scale-up-projection.ts' });
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectScaleUps',
  );
});
