import { expect, test } from '@playwright/test';

test('keeps the existing workflows interactive in the shared carousel', async ({
  page,
}) => {
  await page.goto('/excel-data-grid#grouping', {
    waitUntil: 'domcontentloaded',
  });
  const carousel = page.locator('.excel-workflow-carousel');
  const panel = carousel.getByRole('tabpanel');
  await expect(carousel.getByRole('tab', { name: /Grouping/ })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(panel.locator('.excel-group-actions')).toHaveCount(0);
  await panel.getByRole('button', { name: 'Collapse EMEA' }).click();
  await expect(
    panel.getByRole('button', { name: 'Expand EMEA' }),
  ).toBeVisible();
  await panel.getByRole('button', { name: 'Expand EMEA' }).click();
  await panel.getByRole('button', { name: 'Code', exact: true }).click();
  await expect(panel.locator('.workflow-source')).toContainText(
    'const grouping',
  );
  await panel.getByRole('button', { name: 'Preview', exact: true }).click();
  await expect(panel.locator('revo-grid')).toBeVisible();

  await carousel.getByRole('tab', { name: /Copy and paste/ }).click();
  await panel.getByRole('button', { name: 'Excel → RevoGrid' }).click();
  await expect(panel).toContainText('Forecast planner');

  await carousel.getByRole('tab', { name: /Filtering and sorting/ }).click();
  await expect(panel.locator('.excel-filter-toolbar')).toHaveCount(0);
  await expect(panel.locator('revo-grid')).toBeVisible();
  await expect(
    panel.locator('.excel-live-grid--filter .rgCell[data-rgcol="0"]').first(),
  ).toHaveCSS('font-weight', '500');

  await carousel.getByRole('tab', { name: /Rows and columns/ }).click();
  await expect(
    panel
      .locator('.excel-live-grid--structure .rgCell[data-rgcol="0"]')
      .first(),
  ).toHaveCSS('font-weight', '500');

  await carousel.getByRole('tab', { name: /Remote data/ }).click();
  await expect(panel.locator('.excel-remote-sort')).toHaveCSS(
    'font-size',
    await panel
      .getByRole('searchbox', { name: 'Filter remote orders' })
      .evaluate((input) => getComputedStyle(input).fontSize),
  );
  await expect(
    panel
      .locator('.workflow-preview__bar .rv-segmented-switch')
      .filter({ hasText: 'Infinite scroll' }),
  ).toBeVisible();
  await panel.getByRole('button', { name: 'Paging', exact: true }).click();
  await expect(
    panel.getByRole('button', { name: 'Paging', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(
    panel.getByRole('searchbox', { name: 'Filter remote orders' }),
  ).toBeVisible();

  await page.evaluate(() => {
    location.hash = 'tree';
  });
  await expect(
    carousel.getByRole('tab', { name: /Tree data/ }),
  ).toHaveAttribute('aria-selected', 'true');
  await expect(panel.locator('revo-grid')).toBeVisible();
  await expect(
    panel
      .locator('.excel-live-grid--tree .rgCell')
      .filter({ hasText: 'Atlas platform migration' })
      .first(),
  ).toHaveCSS('font-weight', '500');
});
