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
  const scale = page.getByRole('tablist', { name: 'Timeline scale' });
  await scale.getByRole('tab', { name: 'Month' }).click();
  await expect(scale.getByRole('tab', { name: 'Month' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  const date = page.getByRole('button', { name: /Choose date/ });
  await date.click();
  await expect(date).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(date).toHaveAttribute('aria-expanded', 'false');
  const person = page.getByRole('button', { name: 'Filter by Maya Chen' });
  await person.hover();
  await expect(
    page.getByRole('tooltip').filter({ hasText: 'Filter by Maya Chen' }),
  ).toBeVisible();
  const button = await person.boundingBox();
  expect(button?.width).toBe(button?.height);
  await expect(person).not.toHaveAttribute('title', /.+/);
  await person.click();
  await expect(person).toHaveAttribute('aria-pressed', 'true');
  await expect
    .poll(() =>
      page.locator('.project-timeline revo-grid').evaluate(
        (element) =>
          (
            element as HTMLElement & {
              eventScheduler?: {
                filters?: { eventMetadata?: { members?: unknown[] } };
              };
            }
          ).eventScheduler?.filters?.eventMetadata?.members,
      ),
    )
    .toHaveLength(1);
  await page.getByRole('button', { name: 'Code', exact: true }).click();
  const source = page.getByRole('dialog', { name: 'Example source code' });
  await expect(source).toBeVisible();
  await expect(source.locator('pre')).toContainText('createProjectTimeline');
});

for (const action of ['assign', 'double click'] as const) {
  test(`Studio Launch Planner dismisses the card menu before ${action}`, async ({
    page,
  }) => {
    await page.goto('/demo/studio-launch-planner');
    const card = page.getByRole('button', { name: /^Edit Animated wordmark/ });
    await page
      .getByRole('button', { name: 'Actions for Interface style guide' })
      .click();
    const menuItem = page.getByText('Edit event', { exact: true });
    await expect(menuItem).toBeVisible();

    if (action === 'assign') {
      await card.hover();
      await page
        .getByRole('button', { name: 'Assign teammates to Animated wordmark' })
        .click();
      await expect(
        page.getByText('Assign teammates', { exact: true }),
      ).toBeVisible();
    } else {
      await card.dblclick();
      await expect(
        page.getByRole('dialog', { name: 'Animated wordmark' }),
      ).toBeVisible();
    }
    await expect(menuItem).toBeHidden();
  });
}
