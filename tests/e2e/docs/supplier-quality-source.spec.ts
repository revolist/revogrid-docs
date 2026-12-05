import { expect, test } from '@playwright/test';

test('Supplier Quality exposes its individual Vue and JavaScript sources', async ({
  page,
}) => {
  await page.goto('/demo/supplier-quality');
  await page
    .getByRole('button', { name: 'Open Aster Circuit Works' })
    .waitFor();
  await page.getByRole('button', { name: 'Code', exact: true }).click();
  const source = page.getByRole('dialog', { name: 'Example source code' });
  await source.getByRole('tab', { name: 'Vue', exact: true }).click();
  await expect(source.locator('select')).toContainText('SupplierQuality.vue');
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectSupplierQuality',
  );
  await expect(source.locator('.demo-source__code')).not.toContainText(
    'mountAdvancedGrid',
  );
  await source
    .locator('select')
    .selectOption({ label: 'supplier-quality-model.ts' });
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectSupplierQuality',
  );
  await source.getByRole('tab', { name: 'React', exact: true }).click();
  await expect(source.locator('select')).toContainText('SupplierQuality.tsx');
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectSupplierQuality',
  );
  await source
    .locator('select')
    .selectOption({ label: 'supplier-quality-detail-charts.ts' });
  await expect(source.locator('.demo-source__code')).toContainText(
    'mountSupplierDetailCharts',
  );
  await source.getByRole('tab', { name: 'Angular', exact: true }).click();
  await expect(source.locator('select')).toContainText(
    'supplier-quality.angular.ts',
  );
  await expect(source.locator('.demo-source__code')).toContainText(
    'SupplierQualityAngular',
  );
  await source
    .locator('select')
    .selectOption({ label: 'supplier-quality-detail-charts.ts' });
  await expect(source.locator('.demo-source__code')).toContainText(
    'mountSupplierDetailCharts',
  );
  await source.getByRole('tab', { name: 'JavaScript', exact: true }).click();
  await expect(source.locator('.demo-source__code')).toContainText(
    'export function load',
  );
  await source.getByRole('button', { name: 'Back to demo' }).click();
  await page.getByRole('button', { name: 'Open Aster Circuit Works' }).click();
  await expect(
    page.getByRole('dialog', { name: 'Aster Circuit Works' }),
  ).toBeVisible();
});
