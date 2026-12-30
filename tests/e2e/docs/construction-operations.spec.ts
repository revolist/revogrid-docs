import { expect, test } from '@playwright/test';

const demoUrl = '/demo/construction-operations';
const demoTitle = 'Construction Operations';
const regionName = 'Construction and Fabrication Operations';

test('opens the Construction Operations showcase and retains its filters when changing scale', async ({
  page,
}) => {
  await page.goto('/demo/gantt');
  const nav = page.getByRole('complementary', { name: 'Demo examples' });
  const ganttDemos = nav.locator('#demo-nav-group-gantt');
  await expect(
    nav.getByRole('button', { name: 'Gantt', exact: true }),
  ).toHaveAttribute('aria-expanded', 'true');
  await expect(
    ganttDemos.getByRole('heading', { name: 'Showcases', level: 3 }),
  ).toBeVisible();
  await ganttDemos
    .getByRole('link', { name: 'Construction Operations Advanced' })
    .click();
  await expect(
    page.getByRole('heading', { name: demoTitle, level: 1 }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Use in your app', exact: true }),
  ).toBeVisible();

  const workspace = page.getByRole('region', { name: regionName });
  const search = workspace.getByRole('searchbox', { name: 'Search schedules' });
  const project = workspace.getByTitle('Open Riverbank Apartments schedule', {
    exact: true,
  });
  await search.fill('Civic Health');
  await expect(project).toBeHidden();
  await expect(
    workspace.getByTitle('Open Civic Health Precinct schedule', {
      exact: true,
    }),
  ).toBeVisible();
  await search.clear();
  await project.click();

  const filter = workspace.getByRole('button', { name: 'Filter', exact: true });
  const panel = workspace.getByRole('dialog', { name: 'Schedule filters' });
  const contract = workspace
    .locator('.gantt-task-name-cell')
    .getByText('Contract Award', { exact: true });
  await expect(contract).toBeVisible();
  await filter.click();
  await panel
    .getByRole('button', { name: 'Add condition', exact: true })
    .click();
  await panel
    .getByRole('combobox', { name: 'Activity filter operator' })
    .click();
  await panel.getByRole('option', { name: 'contains', exact: true }).click();
  await panel.getByRole('textbox').last().fill('Design');
  await panel.getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(contract).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();

  const timeline = workspace.getByRole('tablist', { name: 'Timeline scale' });
  await search.fill('Design');
  await timeline.getByRole('tab', { name: 'Weeks' }).click();
  await timeline
    .getByRole('tab', { name: 'Weeks', selected: true })
    .press('ArrowRight');
  await expect(
    timeline.getByRole('tab', { name: 'Months', selected: true }),
  ).toBeFocused();
  await expect(search).toHaveValue('Design');
  await search.clear();
  await filter.click();
  await expect(panel.getByRole('textbox').last()).toHaveValue('Design');
  await page.keyboard.press('Escape');

  await workspace
    .getByRole('tab', { name: 'Look-Ahead', exact: true })
    .click();
  await filter.click();
  await expect(
    panel.getByRole('combobox', { name: 'Work area' }),
  ).toBeVisible();
  await page.keyboard.press('Escape');
  await workspace
    .getByRole('tab', { name: 'Resources', exact: true })
    .click();
  await expect(workspace.locator('revo-grid[theme]')).toBeVisible();
  const breadcrumbs = workspace.getByRole('navigation', {
    name: 'Schedule location',
  });
  await expect(breadcrumbs.locator('[aria-current="location"]')).toHaveText(
    'Riverbank Apartments',
  );
  await expect(
    breadcrumbs.getByRole('button', { name: 'Riverbank Apartments' }),
  ).toHaveCount(0);
  await workspace.getByRole('tab', { name: 'Schedule', exact: true }).click();
  await expect(
    timeline.getByRole('tab', { name: 'Months', selected: true }),
  ).toBeVisible();
});

test('keeps the showcase search and filter within the mobile viewport', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(demoUrl);
  const workspace = page.getByRole('region', { name: regionName });
  await workspace
    .getByTitle('Open Riverbank Apartments schedule', { exact: true })
    .click();
  await expect(
    workspace.getByRole('searchbox', { name: 'Search schedules' }),
  ).toBeVisible();
  await workspace.getByRole('button', { name: 'Filter', exact: true }).click();
  const panel = workspace.getByRole('dialog', { name: 'Schedule filters' });
  await expect(
    panel.getByRole('button', { name: 'Apply', exact: true }),
  ).toBeVisible();
  await expect
    .poll(async () => {
      const box = await panel.boundingBox();
      return box !== null && box.x >= 0 && box.x + box.width <= 391;
    })
    .toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
});
