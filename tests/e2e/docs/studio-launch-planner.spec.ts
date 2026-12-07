import { expect, test } from '@playwright/test';

test('Studio Launch Planner is available as a Scheduler showcase', async ({
  page,
}) => {
  await page.goto('/demo/studio-launch-planner');
  await expect(
    page.getByRole('heading', { name: 'Studio Launch Planner', exact: true }),
  ).toBeVisible();
  await expect(page.locator('.project-timeline revo-grid')).toBeVisible();
  await expect(page.locator('.project-timeline__toolbar')).toBeVisible();
  await page.getByRole('button', { name: 'Code', exact: true }).click();
  const source = page.getByRole('dialog', { name: 'Example source code' });
  await expect(source).toBeVisible();
  await expect(source.locator('pre')).toContainText('createProjectTimeline');
});
