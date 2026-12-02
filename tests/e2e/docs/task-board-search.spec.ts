import { test, expect } from '@playwright/test'

test('Task Board search filters project names and restores rows when cleared', async ({ page }) => {
  await page.goto('/demo/task-board')
  const search = page.getByRole('searchbox', { name: 'Search projects' })
  await expect(page.getByText('Enterprise SSO rollout', { exact: false }).first()).toBeVisible()
  await search.fill('Mobile checkout')
  await expect(page.getByText('Mobile checkout launch', { exact: false }).first()).toBeVisible()
  await expect(page.getByText('Enterprise SSO rollout', { exact: false })).toHaveCount(0)
  await search.clear()
  await expect(page.getByText('Enterprise SSO rollout', { exact: false }).first()).toBeVisible()
})
