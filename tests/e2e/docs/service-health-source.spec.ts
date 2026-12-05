import { expect, test } from '@playwright/test';

test('Service Health exposes its own Vue, React, Angular and JavaScript sources', async ({
  page,
}) => {
  await page.goto('/demo/service-health');
  await page
    .getByRole('button', { name: 'Open Order journal durability' })
    .waitFor();
  await page.getByRole('button', { name: 'Code', exact: true }).click();
  const source = page.getByRole('dialog', { name: 'Example source code' });
  await source.getByRole('tab', { name: 'Vue', exact: true }).click();
  await expect(source.locator('select')).toContainText('ReliabilityIndex.vue');
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectReliability',
  );
  await expect(source.locator('.demo-source__code')).not.toContainText(
    'mountAdvancedGrid',
  );
  await source
    .locator('select')
    .selectOption({ label: 'reliability-chart.ts' });
  await expect(source.locator('.demo-source__code')).toContainText(
    'createReliabilityComparison',
  );
  await source.getByRole('tab', { name: 'React', exact: true }).click();
  await expect(source.locator('select')).toContainText(
    'ReliabilityIndex.react.tsx',
  );
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectReliability',
  );
  await source.getByRole('tab', { name: 'Angular', exact: true }).click();
  await expect(source.locator('select')).toContainText(
    'reliability-index.angular.ts',
  );
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectReliability',
  );
  await source.getByRole('tab', { name: 'JavaScript', exact: true }).click();
  await expect(source.locator('.demo-source__code')).toContainText(
    'export function load',
  );
  await source.getByRole('button', { name: 'Back to demo' }).click();
  await page
    .getByRole('button', { name: 'Open Order journal durability' })
    .click();
  await expect(
    page.getByRole('dialog', { name: 'Order journal durability' }),
  ).toBeVisible();
});
