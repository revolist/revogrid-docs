import { expect, test } from '@playwright/test'

test.use({ viewport: { width: 390, height: 844 } })

test('Task Board displays its grid on mobile', async ({ page }) => {
  await page.goto('/demo/task-board')
  const grid = page.locator('.task-board revo-grid').first()
  await expect(grid).toBeVisible()
  await expect(grid.locator('revogr-data .rgCell').first()).toBeVisible()
  expect((await grid.boundingBox())!.height).toBeGreaterThan(200)
})

test('Task Board keeps its mobile toolbar compact when selecting a row', async ({ page }) => {
  await page.goto('/demo/task-board')
  const toolbar = page.locator('.project-grid-toolbar')
  await expect(page.locator('.task-board revo-grid .rgCell').first()).toBeVisible()
  expect((await toolbar.boundingBox())!.height).toBeLessThan(110)
  await page.locator('.task-board revo-grid input[type=checkbox]').last().check()
  await expect(page.locator('.project-bulk-action').first()).toBeEnabled()
  expect((await toolbar.boundingBox())!.height).toBeLessThan(160)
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

for (const width of [320, 390]) {
  test(`Sales Performance search actions stay on one row at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/demo/sales-performance')
    const row = page.locator('.workbench--product-kpis .rv-search-action-bar__actions')
    const filters = row.locator('.workbench-quick-filter')
    await expect(filters).toHaveCount(4)
    const positions = await filters.evaluateAll(elements => elements.map(el => {
      const box = el.getBoundingClientRect()
      return { top: box.top, height: box.height }
    }))
    expect(new Set(positions.map(box => box.top)).size).toBe(1)
    expect(positions.every(box => box.height >= 32)).toBe(true)
    const last = filters.last()
    await last.scrollIntoViewIfNeeded()
    await last.click()
    await expect(last).toHaveAttribute('aria-pressed', 'true')
  })
}

test('Visit Planner keeps its mobile search readable', async ({ page }) => {
  await page.goto('/demo/visit-planner')
  const search = page.locator('.workbench--service-visits .workbench-search input')
  await expect(search).toBeVisible()
  const box = await search.boundingBox()
  expect(box!.width).toBeGreaterThan(180)
  expect(parseFloat(await search.evaluate(el => getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(12)
  for (const button of await page.locator('.workbench--service-visits .workbench-toolbar button[data-icon="calendar-add"]').all()) {
    expect(parseFloat(await button.evaluate(el => getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(12)
  }
})

test('Visit Planner shows the selected booking status', async ({ page }) => {
  await page.goto('/demo/visit-planner')
  await page.getByRole('button', { name: 'Book Visit' }).click()
  const awaiting = page.getByRole('radio', { name: 'Awaiting' })
  const confirmed = page.getByRole('radio', { name: 'Confirmed' })
  await expect(awaiting).toBeChecked()
  await expect(page.getByText('Awaiting', { exact: true })).toBeVisible()
  await page.getByText('Confirmed', { exact: true }).click()
  await expect(confirmed).toBeChecked()
})

test('Shift Scheduling gives its title room on mobile', async ({ page }) => {
  await page.goto('/demo/event-scheduler')
  const title = page.locator('.embedded-shell__title')
  await expect(title).toBeVisible()
  await expect(page.getByRole('tab', { name: 'Resource' })).toBeVisible()
  expect((await title.boundingBox())!.width).toBeGreaterThan(250)
  const splitter = page.getByRole('separator', { name: 'Resize resource panel' })
  await expect(splitter).toBeVisible()
  expect((await splitter.boundingBox())!.x).toBeLessThan(210)
})

test('Brand Scorecard portfolio value does not cover its chart axis', async ({ page }) => {
  await page.goto('/demo/brand-scorecard')
  const portfolio = page.locator('.brand-portfolio').first()
  const value = portfolio.locator('strong').first()
  const axis = portfolio.locator('.brand-axis')
  await expect(value).toBeVisible()
  await expect(axis).toBeVisible()
  const [valueBox, axisBox] = await Promise.all([value.boundingBox(), axis.boundingBox()])
  expect(valueBox!.x + valueBox!.width).toBeLessThanOrEqual(axisBox!.x + 1)
})

test('Brand Scorecard search remains readable on mobile', async ({ page }) => {
  await page.goto('/demo/brand-scorecard')
  const search = page.getByRole('searchbox', { name: 'Search brands' })
  await expect(search).toBeVisible()
  expect((await search.boundingBox())!.width).toBeGreaterThan(180)
  await search.fill('Juniper')
  await expect(page.getByRole('button', { name: 'Open Juniper Supply' }).first()).toBeVisible()
})

test('Brand Scorecard summary stays legible in dark mode', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('vitepress-theme-appearance', 'dark'))
  await page.goto('/demo/brand-scorecard')
  const value = page.locator('.brand-portfolio > strong').first()
  await expect(value).toBeVisible()
  const color = await value.evaluate(el => getComputedStyle(el).color)
  const channels = color.match(/\d+/g)!.slice(0, 3).map(Number)
  expect(Math.min(...channels)).toBeGreaterThan(150)
})

test('Growth Explorer uses singular labels for one search result', async ({ page }) => {
  await page.goto('/demo/growth-explorer')
  await page.getByPlaceholder(/search/i).first().fill('Civic')
  await expect(page.locator('.workbench-stats')).toContainText('1 company')
  await expect(page.locator('.workbench-stats')).toContainText('1 province')
})

test('Project Budget uses a square mobile toolbar and a readable line column', async ({ page }) => {
  await page.goto('/demo/project-budget')
  const toolbar = page.locator('.workbench--project-budget .workbench-toolbar')
  const line = page.locator('.workbench--project-budget .budget-line').first()
  await expect(line).toBeVisible()
  await expect(toolbar).toHaveCSS('border-top-left-radius', '0px')
  expect((await line.boundingBox())!.width).toBeGreaterThan(190)
  const search = page.locator('.workbench--project-budget .workbench-search input')
  expect((await search.boundingBox())!.width).toBeGreaterThan(180)
  expect(parseFloat(await search.evaluate(el => getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(12)
})

test('Patient Access shows answer counts beside the signal column on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 300, height: 844 })
  await page.goto('/demo/patient-access')
  const grid = page.locator('.workbench--patient-cohorts revo-grid')
  const answer = grid.locator('.cohort-answers').first()
  await expect(answer).toBeVisible()
  const [gridBox, answerBox] = await Promise.all([grid.boundingBox(), answer.boundingBox()])
  expect(answerBox!.x + answerBox!.width).toBeLessThanOrEqual(gridBox!.x + gridBox!.width - 10)
  const label = grid.locator('.cohort-signal strong').first()
  expect(await label.evaluate(el => el.scrollHeight <= el.clientHeight + 1)).toBe(true)
})

for (const path of ['kanban', 'kanban-performance']) {
  test(`${path} leaves room for cards on mobile`, async ({ page }) => {
    await page.goto(`/demo/${path}`)
    const expand = page.getByRole('button', { name: /Expand swimlane labels/ })
    await expect(expand).toBeVisible()
    const card = page.locator('.kanban-card').first()
    await expect(card).toBeVisible()
    expect((await card.boundingBox())!.width).toBeGreaterThan(200)
    await expand.click()
    await expect(page.getByRole('button', { name: /Collapse swimlane labels/ })).toBeVisible()
  })
}

for (const path of ['gantt', 'gantt-horizontal-big-data']) {
  test(`${path} leaves mobile space for task names and timeline`, async ({ page }) => {
    await page.goto(`/demo/${path}`)
    const splitter = page.getByRole('separator', { name: 'Resize timeline panel' })
    await expect(splitter).toBeVisible()
    await expect.poll(async () => (await splitter.boundingBox())!.x).toBeGreaterThan(185)
    const initialX = (await splitter.boundingBox())!.x
    expect(initialX).toBeLessThan(280)
    await splitter.focus()
    await page.keyboard.press('ArrowLeft')
    await expect.poll(async () => (await splitter.boundingBox())!.x).toBeLessThan(initialX)
  })
}

test('Project Workspace Gantt leaves mobile space for task names', async ({ page }) => {
  await page.goto('/demo/')
  await page.getByRole('tab', { name: 'Gantt' }).click()
  const splitter = page.getByRole('separator', { name: 'Resize timeline panel' })
  await expect(splitter).toBeVisible()
  await expect.poll(async () => (await splitter.boundingBox())!.x).toBeGreaterThan(185)
})

test('Kanban keeps swimlane labels expanded on desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/demo/kanban')
  await expect(page.getByRole('button', { name: /Collapse swimlane labels/ })).toBeVisible()
})

for (const [path, name] of [['ads-analytics', 'Search campaigns'], ['crew-timesheets', 'Event, venue or crew…']] as const) {
  test(`${path} leaves enough room for the search prompt on mobile`, async ({ page }) => {
    await page.goto(`/demo/${path}`)
    const search = page.getByPlaceholder(name)
    await expect(search).toBeVisible()
    expect((await search.boundingBox())!.width).toBeGreaterThan(240)
  })
}

test('Pivot Financial export control is legible in dark mode', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('vitepress-theme-appearance', 'dark'))
  await page.goto('/demo/pivot-financial')
  const exportControl = page.locator('financial-pivot-header summary[data-action="export"]')
  await expect(exportControl).toBeVisible()
  const colors = await exportControl.evaluate(el => ({ background: getComputedStyle(el).backgroundColor, color: getComputedStyle(el).color }))
  expect(colors.background).not.toBe('rgb(255, 255, 255)')
  await exportControl.click()
  await expect(page.getByRole('button', { name: 'Export CSV' })).toBeVisible()
})

for (const path of ['pivot-charts', 'pivot-operations']) {
  test(`${path} keeps its mobile header compact`, async ({ page }) => {
    await page.goto(`/demo/${path}`)
    const header = page.locator('.demo-page-header')
    await expect(header).toBeVisible()
    expect((await header.boundingBox())!.height).toBeLessThan(200)
    const actions = page.locator('.demo-page-header-actions > *')
    for (const action of await actions.all()) {
      const box = await action.boundingBox()
      if (box) expect(box.x + box.width).toBeLessThanOrEqual(390)
    }
  })
}

test('AI assistant welcome title is visible without scrolling its panel', async ({ page }) => {
  await page.goto('/demo/ai-agent')
  const viewport = page.locator('.ai-view-demo__assistant .rv-ai-chat-viewport')
  const title = page.getByText('What would you like to do?', { exact: true })
  await expect(title).toBeVisible()
  const [viewportBox, titleBox] = await Promise.all([viewport.boundingBox(), title.boundingBox()])
  expect(titleBox!.y).toBeGreaterThanOrEqual(viewportBox!.y)
})
