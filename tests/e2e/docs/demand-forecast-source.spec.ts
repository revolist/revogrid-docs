import { expect, test } from '@playwright/test';

test('Demand Forecast exposes its individual framework sources', async ({
  page,
}) => {
  await page.goto('/demo/demand-forecast');
  await expect(page.locator('revo-grid')).toBeVisible();
  await page.getByRole('button', { name: 'Code', exact: true }).click();
  const source = page.getByRole('dialog', { name: 'Example source code' });
  await source.getByRole('tab', { name: 'Vue', exact: true }).click();
  await expect(source.locator('select')).toContainText('Forecast.vue');
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectForecast',
  );
  await expect(source.locator('.demo-source__code')).not.toContainText(
    'mountAdvancedGrid',
  );
  await source.getByRole('tab', { name: 'React', exact: true }).click();
  await expect(source.locator('select')).toContainText('Forecast.tsx');
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectForecast',
  );
  await source.getByRole('tab', { name: 'Angular', exact: true }).click();
  await expect(source.locator('select')).toContainText('forecast.angular.ts');
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectForecast',
  );
  await source.getByRole('tab', { name: 'JavaScript', exact: true }).click();
  await expect(source.locator('select')).toContainText(
    'forecast-projection.ts',
  );
  await source
    .locator('select')
    .selectOption({ label: 'forecast-projection.ts' });
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectForecast',
  );
});
