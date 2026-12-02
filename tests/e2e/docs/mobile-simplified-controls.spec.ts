import { expect, test } from '@playwright/test'

test.use({ viewport: { width: 390, height: 844 } })

test('Sales Performance shows period switches but hides secondary controls', async ({ page }) => {
  await page.goto('/demo/sales-performance')
  await expect(page.getByRole('group', { name: 'Reporting period' })).toBeVisible()
  await page.getByText('4W', { exact: true }).click()
  await expect(page.getByRole('button', { name: '4W, last 4 weeks' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.workbench--product-kpis .workbench-toolbar')).toBeHidden()
  await expect(page.locator('.workbench--product-kpis revo-grid .rgCell').first()).toBeVisible()
})

test('Desktop retains Sales Performance controls', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/demo/sales-performance')
  await expect(page.locator('.workbench--product-kpis .workbench-toolbar')).toBeVisible()
  await expect(page.getByRole('searchbox', { name: 'Search products' })).toBeVisible()
})

test('Ads Analytics prioritizes the campaign grid', async ({ page }) => {
  await page.goto('/demo/ads-analytics')
  await expect(page.locator('.workbench--campaign-performance .workbench-stats')).toBeHidden()
  await expect(page.locator('.workbench--campaign-performance .workbench-toolbar')).toBeHidden()
  await expect(page.locator('.workbench--campaign-performance revo-grid .rgCell').first()).toBeVisible()
})

test('Grid at Scale keeps the dataset selector on mobile', async ({ page }) => {
  await page.goto('/demo/grid-at-scale')
  await expect(page.getByRole('combobox', { name: 'Data Source' })).toBeVisible()
  await expect(page.getByRole('combobox', { name: 'Theme' })).toBeHidden()
  await expect(page.getByRole('button', { name: 'Save view' })).toBeHidden()
  await expect(page.locator('.hr-scale-grid .rgCell').first()).toBeVisible()
})

test('Project Workspace keeps the view switch and hides task filters', async ({ page }) => {
  await page.goto('/demo/')
  await expect(page.getByRole('group', { name: 'Task filters' })).toBeHidden()
  await page.getByRole('tab', { name: 'Kanban' }).click()
  await expect(page.locator('.kanban-card').first()).toBeVisible()
})
