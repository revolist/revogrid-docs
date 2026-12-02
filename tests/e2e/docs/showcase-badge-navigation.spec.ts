import { expect, test } from '@playwright/test';

test('showcase badges remain inline after navigating between demos', async ({
  page,
}) => {
  await page.goto('/demo/brand-scorecard');
  const brandBadge = page
    .locator('.workbench--brand-scorecard .rv-badge--inline')
    .first();
  await expect(brandBadge).toBeVisible();
  await expect(brandBadge).toHaveCSS('position', 'static');

  await page.locator('a[href="/demo/patient-access"]').first().click();
  const patientBadge = page
    .locator('.workbench--patient-cohorts .rv-badge--inline')
    .first();
  await expect(patientBadge).toBeVisible();
  await expect(patientBadge).toHaveCSS('position', 'static');

  await page.locator('a[href="/demo/brand-scorecard"]').first().click();
  await expect(brandBadge).toBeVisible();
  await expect(brandBadge).toHaveCSS('position', 'static');
});
