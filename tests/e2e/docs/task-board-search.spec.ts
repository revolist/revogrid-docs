import { test, expect } from '@playwright/test';

test('Task Board search filters project names and restores rows when cleared', async ({
  page,
}) => {
  await page.goto('/demo/task-board');
  const search = page.getByRole('searchbox', { name: 'Search projects' });
  await expect(
    page.getByText('Enterprise SSO rollout', { exact: false }).first(),
  ).toBeVisible();
  await search.fill('Mobile checkout');
  await expect(
    page.getByText('Mobile checkout launch', { exact: false }).first(),
  ).toBeVisible();
  await expect(
    page.getByText('Enterprise SSO rollout', { exact: false }),
  ).toHaveCount(0);
  await search.clear();
  await expect(
    page.getByText('Enterprise SSO rollout', { exact: false }).first(),
  ).toBeVisible();
});

test('Task Board uses compact shared search and a selection toolbar with update feedback', async ({
  page,
}) => {
  await page.goto('/demo/task-board');
  const bar = page.locator('.project-grid-toolbar .rv-search-action-bar');
  await expect(bar).toBeVisible();
  expect((await bar.boundingBox())!.height).toBeLessThanOrEqual(42);
  const icons = bar.locator(
    '.rv-search-action-bar__actions .project-toolbar-icon',
  );
  for (const icon of await icons.all()) {
    const [iconBox, barBox] = await Promise.all([
      icon.boundingBox(),
      bar.boundingBox(),
    ]);
    expect(
      Math.abs(
        iconBox!.y + iconBox!.height / 2 - (barBox!.y + barBox!.height / 2),
      ),
    ).toBeLessThan(2);
    const colors = await icon.evaluate((el) => [
      getComputedStyle(el).color,
      getComputedStyle(el.parentElement!).color,
    ]);
    expect(colors[0]).toBe(colors[1]);
  }
  await page
    .locator('.task-board revo-grid input[type=checkbox]')
    .last()
    .check();
  await expect(bar).toHaveCount(0);
  await expect(page.getByText('1 project selected')).toBeVisible();
  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  await expect(bar).toBeVisible();
  await page
    .locator('.task-board revo-grid input[type=checkbox]')
    .last()
    .check();
  await page.getByRole('button', { name: 'Mark ready' }).click();
  await expect(page.locator('.rv-toaster')).toContainText('ready');
  await expect(bar).toBeVisible();
});
