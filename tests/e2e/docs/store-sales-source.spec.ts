import { expect, test } from '@playwright/test';

test('Store Sales vs. Targets has an individual page and JavaScript sources', async ({
  page,
}) => {
  await page.goto('/demo/store-sales-vs-targets');
  await expect(
    page.getByRole('heading', { name: 'Store Sales vs. Targets' }),
  ).toBeVisible();
  await expect(page.locator('revo-grid')).toBeVisible();
  await page.getByRole('button', { name: 'Code', exact: true }).click();
  const source = page.getByRole('dialog', { name: 'Example source code' });
  await source.getByRole('tab', { name: 'Vue', exact: true }).click();
  await expect(source.locator('select')).toContainText('StoreSales.vue');
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectStoreRows',
  );
  await expect(source.locator('.demo-source__code')).not.toContainText(
    'mountAdvancedGrid',
  );
  await source.getByRole('tab', { name: 'React', exact: true }).click();
  await expect(source.locator('select')).toContainText('StoreSales.react.tsx');
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectStoreRows',
  );
  await expect(source.locator('.demo-source__code')).not.toContainText(
    'mountAdvancedGrid',
  );
  await source.getByRole('tab', { name: 'Angular', exact: true }).click();
  await expect(source.locator('select')).toContainText(
    'store-sales.angular.ts',
  );
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectStoreRows',
  );
  await expect(source.locator('.demo-source__code')).not.toContainText(
    'mountAdvancedGrid',
  );
  await source.getByRole('tab', { name: 'JavaScript', exact: true }).click();
  await expect(source.locator('select')).toContainText('sales-model.ts');
  await source.locator('select').selectOption({ label: 'sales-columns.ts' });
  await expect(source.locator('.demo-source__code')).toContainText(
    'createSalesColumns',
  );
});
