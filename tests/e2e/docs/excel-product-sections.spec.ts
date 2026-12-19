import { expect, test } from '@playwright/test';

test('spreadsheet framework examples support keyboard selection and Svelte', async ({
  page,
}) => {
  await page.goto('/excel-data-grid#developers');
  const integration = page.locator('#developers');
  const activeTab = integration.getByRole('tab', {
    name: 'React',
    exact: true,
  });
  const sample = integration.getByRole('tabpanel');
  await activeTab.focus();
  await activeTab.press('ArrowRight');
  await expect(
    integration.getByRole('tab', { name: 'Vue', exact: true }),
  ).toBeFocused();
  await expect(sample).toContainText('@revolist/vue3-datagrid');

  await integration.getByRole('tab', { name: 'Svelte', exact: true }).click();
  await expect(sample).toContainText('@revolist/svelte-datagrid');
  await expect(integration.locator('.excel-install-line')).toHaveText(
    'pnpm add @revolist/svelte-datagrid',
  );
});

test('legacy section links activate their existing grid examples', async ({
  page,
}) => {
  await page.goto('/excel-data-grid#tree');
  const preview = page.locator('#xl-workflow-example');
  const tree = page.locator('#tree');
  await expect(tree).toHaveAttribute('aria-pressed', 'true');
  await expect(
    preview.locator('#xl-grid-preview-tree revo-grid'),
  ).toBeVisible();

  await page.locator('#grouping').click();
  await expect(page).toHaveURL(/#grouping$/);
  await expect(
    preview.locator('#xl-grid-preview-grouping revo-grid'),
  ).toBeVisible();
  await expect(
    preview.getByRole('button', { name: 'Collapse all', exact: true }),
  ).toBeVisible();

  await preview.getByRole('button', { name: 'Code', exact: true }).click();
  await expect(preview.getByLabel('Grouping code example')).toContainText(
    'grid.grouping',
  );
  await expect(
    preview.locator('#xl-grid-preview-grouping revo-grid'),
  ).not.toBeVisible();
});

test('virtualization graphic respects reduced motion and can open the real fixture', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/excel-data-grid#performance');
  const performance = page.locator('#performance');
  await expect(performance.locator('.xl-scale-figure__line').first()).toHaveCSS(
    'animation-name',
    'none',
  );
  await expect(
    performance.getByRole('button', { name: 'Pause motion' }),
  ).not.toBeVisible();
  await performance
    .getByRole('button', { name: 'Try the 50,000-row grid' })
    .click();
  await expect(
    performance.locator('#xl-scale-example revo-grid'),
  ).toBeVisible();
  await expect(performance.locator('.excel-grid-card__bar')).toContainText(
    '50,000 rows',
  );
});
