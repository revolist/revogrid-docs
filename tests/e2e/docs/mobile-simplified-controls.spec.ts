import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 } });

test('Sales Performance shows period switches but hides secondary controls', async ({
  page,
}) => {
  await page.goto('/demo/sales-performance');
  await expect(
    page.getByRole('group', { name: 'Reporting period' }),
  ).toBeVisible();
  await page.getByText('4W', { exact: true }).click();
  await expect(
    page.getByRole('button', { name: '4W, last 4 weeks' }),
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(
    page.locator('.workbench--product-kpis .workbench-toolbar'),
  ).toBeHidden();
  await expect(
    page.locator('.workbench--product-kpis revo-grid .rgCell').first(),
  ).toBeVisible();
});

test('Desktop retains Sales Performance controls', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/demo/sales-performance');
  await expect(
    page.locator('.workbench--product-kpis .workbench-toolbar'),
  ).toBeVisible();
  await expect(
    page.getByRole('searchbox', { name: 'Search products' }),
  ).toBeVisible();
});

test('Ads Analytics prioritizes the campaign grid', async ({ page }) => {
  await page.goto('/demo/ads-analytics');
  await expect(
    page.locator('.workbench--campaign-performance .workbench-stats'),
  ).toBeHidden();
  await expect(
    page.locator('.workbench--campaign-performance .workbench-toolbar'),
  ).toBeHidden();
  await expect(
    page.locator('.workbench--campaign-performance revo-grid .rgCell').first(),
  ).toBeVisible();
});

test('Grid at Scale keeps the dataset selector on mobile', async ({ page }) => {
  await page.goto('/demo/grid-at-scale');
  await expect(
    page.getByRole('combobox', { name: 'Data Source' }),
  ).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'Theme' })).toBeHidden();
  await expect(page.getByRole('button', { name: 'Save view' })).toBeHidden();
  await expect(page.locator('.hr-scale-grid .rgCell').first()).toBeVisible();
});

test('Project Workspace keeps the view switch and hides task filters', async ({
  page,
}) => {
  await page.goto('/demo/');
  await expect(page.getByRole('group', { name: 'Task filters' })).toBeHidden();
  await page.getByRole('tab', { name: 'Kanban' }).click();
  await expect(page.locator('.kanban-card').first()).toBeVisible();
});

test('Visit Planner keeps week navigation and hides secondary filters', async ({
  page,
}) => {
  await page.goto('/demo/visit-planner');
  await expect(page.getByRole('button', { name: 'Next week' })).toBeVisible();
  await page.getByRole('button', { name: 'Next week' }).click();
  await expect(
    page.locator('.workbench--service-visits .workbench-toolbar'),
  ).toBeHidden();
  await expect(
    page.locator('.workbench--service-visits revo-grid .rgCell').first(),
  ).toBeVisible();
});

test('Crew Timesheets keeps week navigation', async ({ page }) => {
  await page.goto('/demo/crew-timesheets');
  await expect(page.getByRole('button', { name: 'Later week' })).toBeVisible();
  await page.getByRole('button', { name: 'Later week' }).click();
  await expect(page.locator('[aria-label="Job type"]')).toBeHidden();
  await expect(page.locator('[aria-label="Show jobs"]')).toBeHidden();
});

test('Service Health keeps its status and time switches', async ({ page }) => {
  await page.goto('/demo/service-health');
  await expect(page.getByRole('tab', { name: /Exhausted/ })).toBeVisible();
  await expect(
    page.getByRole('button', { name: '7D', exact: true }),
  ).toBeVisible();
  await expect(
    page.locator('[aria-label="Measure at objective"]'),
  ).toBeHidden();
  await expect(page.locator('[aria-label="Team"]')).toBeHidden();
});

test('Supplier Quality keeps the division selector', async ({ page }) => {
  await page.goto('/demo/supplier-quality');
  await expect(page.getByRole('combobox', { name: 'Division' })).toBeVisible();
  await expect(page.locator('[aria-label="Quality queue"]')).toBeHidden();
  await expect(page.locator('[aria-label="Rows"]')).toBeHidden();
  await expect(page.locator('[aria-label="Period"]')).toBeHidden();
  await page.getByRole('combobox', { name: 'Division' }).click();
  await expect(page.getByRole('option').first()).toBeVisible();
});

test('Patient Access keeps cohort and grouping controls', async ({ page }) => {
  await page.goto('/demo/patient-access');
  await expect(page.getByRole('combobox', { name: 'Cohort' })).toBeVisible();
  await expect(page.locator('[aria-label="Filter by hold risk"]')).toBeHidden();
  await expect(
    page.locator('[aria-label="Filter by largest stage drop"]'),
  ).toBeHidden();
  await page.getByRole('tab', { name: 'Booking strength' }).click();
  await expect(
    page.getByRole('tab', { name: 'Booking strength' }),
  ).toHaveAttribute('aria-selected', 'true');
});

test('Demand Forecast keeps its actuals period selector', async ({ page }) => {
  await page.goto('/demo/demand-forecast');
  await expect(
    page.getByRole('combobox', { name: 'Actuals through' }),
  ).toBeVisible();
  await expect(page.locator('.forecast-toolbar > :first-child')).toBeHidden();
  await expect(page.locator('.forecast-legend')).toBeHidden();
});

test('Pivot dashboards keep primary report switches', async ({ page }) => {
  await page.goto('/demo/pivot-charts');
  await expect(page.getByRole('combobox', { name: 'Year' })).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Countries' })).toBeVisible();
  await expect(page.locator('[aria-label="Brand"]')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Reset report' })).toBeHidden();
  await page.goto('/demo/pivot-operations');
  await expect(page.getByRole('combobox', { name: 'Team' })).toBeVisible();
  await expect(page.locator('[aria-label="Priority"]')).toBeHidden();
});

test('Desktop keeps the secondary Visit Planner and Pivot controls', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/demo/visit-planner');
  await expect(page.getByRole('button', { name: 'Book Visit' })).toBeVisible();
  await page.goto('/demo/pivot-charts');
  await expect(page.getByRole('combobox', { name: 'Brand' })).toBeVisible();
});
