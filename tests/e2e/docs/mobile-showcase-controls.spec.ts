import { expect, test } from '@playwright/test'

test.use({ viewport: { width: 390, height: 844 } })

test('Task Board displays its grid on mobile', async ({ page }) => {
  await page.goto('/demo/task-board')
  const grid = page.locator('.task-board revo-grid').first()
  await expect(grid).toBeVisible()
  await expect(grid.locator('revogr-data .rgCell').first()).toBeVisible()
  expect((await grid.boundingBox())!.height).toBeGreaterThan(200)
})

test('Audit History stacks its grid and history panel on mobile', async ({ page }) => {
  await page.goto('/demo/audit-history')
  const grid = page.locator('.audit-grid')
  const panel = page.locator('.rv-audit-history-panel-host')
  await expect(grid.locator('.rgCell').first()).toBeVisible()
  await expect(panel).toBeVisible()
  const [gridBox, panelBox] = await Promise.all([grid.boundingBox(), panel.boundingBox()])
  expect(gridBox!.width).toBeGreaterThan(300)
  expect(panelBox!.y).toBeGreaterThanOrEqual(gridBox!.y + gridBox!.height - 1)
  await panel.scrollIntoViewIfNeeded()
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
})

test('Ads Analytics columns panel covers the grid cleanly', async ({ page }) => {
  await page.goto('/demo/ads-analytics')
  const panel = page.getByRole('region', { name: 'Grid configurator' })
  await panel.getByRole('button', { name: /Columns/ }).click()
  const field = panel.getByRole('checkbox', { name: 'Show Campaign' })
  await expect(field).toBeVisible()
  const geometry = await panel.evaluate(el => {
    const box = el.getBoundingClientRect()
    return { left: box.left, right: box.right }
  })
  expect(geometry.left).toBeGreaterThanOrEqual(0)
  expect(geometry.right).toBeLessThanOrEqual(390)
  await expect(page.locator('.campaign-configurator-host')).toHaveCSS('position', 'absolute')
  await field.uncheck()
  await expect(field).not.toBeChecked()
  await field.check()
})

test('Sales Performance mobile header and toolbar do not overlap', async ({ page }) => {
  await page.goto('/demo/sales-performance')
  const actions = page.locator('.workbench--product-kpis .demo-page-header-actions')
  const toolbar = page.locator('.workbench--product-kpis .workbench-toolbar')
  await expect(page.locator('.workbench--product-kpis revo-grid .rgCell').first()).toBeVisible()
  const boxes = await Promise.all([actions, toolbar].map(el => el.boundingBox()))
  expect(boxes[0]!.y + boxes[0]!.height).toBeLessThanOrEqual(boxes[1]!.y + 1)
})
