import { expect, test } from '@playwright/test';

test('Brand Scorecard exposes its separated JavaScript and shared model sources', async ({
  page,
}) => {
  await page.goto('/demo/brand-scorecard');
  await expect(
    page.getByRole('heading', { name: 'Brand Scorecard' }),
  ).toBeVisible();
  await expect(page.locator('revo-grid')).toBeVisible();
  await page.getByRole('button', { name: 'Code', exact: true }).click();
  const source = page.getByRole('dialog', { name: 'Example source code' });
  await source.getByRole('tab', { name: 'Vue', exact: true }).click();
  await expect(source.locator('select')).toContainText('BrandScorecard.vue');
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectBrandGrid',
  );
  await expect(source.locator('.demo-source__code')).not.toContainText(
    'mountAdvancedGrid',
  );
  await source.getByRole('tab', { name: 'React', exact: true }).click();
  await expect(source.locator('select')).toContainText(
    'BrandScorecard.react.tsx',
  );
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectBrandGrid',
  );
  await expect(source.locator('.demo-source__code')).not.toContainText(
    'mountAdvancedGrid',
  );
  await source.getByRole('tab', { name: 'Angular', exact: true }).click();
  await expect(source.locator('select')).toContainText(
    'brand-scorecard.angular.ts',
  );
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectBrandGrid',
  );
  await expect(source.locator('.demo-source__code')).not.toContainText(
    'mountAdvancedGrid',
  );
  await source.getByRole('tab', { name: 'JavaScript', exact: true }).click();
  await expect(source.locator('select')).toContainText('brand-model.ts');
  await source.locator('select').selectOption({ label: 'brand-model.ts' });
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectBrands',
  );
});
