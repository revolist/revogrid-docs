import { expect, test } from '@playwright/test';

test('Ads Analytics exposes its own Vue, React, Angular and JavaScript sources', async ({
  page,
}) => {
  await page.goto('/demo/ads-analytics');
  await page
    .getByRole('button', { name: 'Open Community Plan Member Event' })
    .waitFor();
  await page.getByRole('button', { name: 'Code', exact: true }).click();
  const source = page.getByRole('dialog', { name: 'Example source code' });
  await source.getByRole('tab', { name: 'Vue', exact: true }).click();
  await expect(source.locator('select')).toContainText(
    'CampaignPerformance.vue',
  );
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectCampaigns',
  );
  await expect(source.locator('.demo-source__code')).not.toContainText(
    'mountAdvancedGrid',
  );
  await source.locator('select').selectOption({ label: 'campaign-columns.ts' });
  await expect(source.locator('.demo-source__code')).toContainText(
    'createCampaignColumns',
  );
  await source.getByRole('tab', { name: 'React', exact: true }).click();
  await expect(source.locator('select')).toContainText(
    'CampaignPerformance.react.tsx',
  );
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectCampaigns',
  );
  await source.getByRole('tab', { name: 'Angular', exact: true }).click();
  await expect(source.locator('select')).toContainText(
    'campaign-performance.angular.ts',
  );
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectCampaigns',
  );
  await source.getByRole('tab', { name: 'JavaScript', exact: true }).click();
  await expect(source.locator('.demo-source__code')).toContainText(
    'export function load',
  );
  await source.getByRole('button', { name: 'Back to demo' }).click();
  await page
    .getByRole('button', { name: 'Open Community Plan Member Event' })
    .click();
  await expect(
    page.getByRole('dialog', { name: 'Community Plan Member Event' }),
  ).toBeVisible();
});
