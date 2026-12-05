import { expect, test } from '@playwright/test';

test('Sales Performance exposes its own framework sources', async ({
  page,
}) => {
  await page.goto('/demo/sales-performance');
  await page.getByRole('button', { name: 'Open Alder Summit Boot' }).waitFor();
  await page.getByRole('button', { name: 'Code', exact: true }).click();
  const source = page.getByRole('dialog', { name: 'Example source code' });
  await source.getByRole('tab', { name: 'Vue', exact: true }).click();
  await expect(source.locator('select')).toContainText(
    'ProductPerformance.vue',
  );
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectProductCandidates',
  );
  await expect(source.locator('.demo-source__code')).not.toContainText(
    'mountAdvancedGrid',
  );
  await source.getByRole('tab', { name: 'React', exact: true }).click();
  await expect(source.locator('select')).toContainText(
    'ProductPerformance.react.tsx',
  );
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectProductCandidates',
  );
  await expect(source.locator('.demo-source__code')).not.toContainText(
    'mountAdvancedGrid',
  );
  await source.getByRole('tab', { name: 'Angular', exact: true }).click();
  await expect(source.locator('select')).toContainText(
    'product-performance.angular.ts',
  );
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectProductCandidates',
  );
  await expect(source.locator('.demo-source__code')).not.toContainText(
    'mountAdvancedGrid',
  );
  await source.getByRole('tab', { name: 'JavaScript', exact: true }).click();
  await expect(source.locator('.demo-source__code')).toContainText(
    'export function load',
  );
  await source.locator('select').selectOption({ label: 'product-model.ts' });
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectProductCandidates',
  );
  await source.locator('select').selectOption({ label: 'product-columns.ts' });
  await expect(source.locator('.demo-source__code')).toContainText(
    'createProductColumns',
  );
});
