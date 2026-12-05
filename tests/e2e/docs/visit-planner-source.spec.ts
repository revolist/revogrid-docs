import { expect, test } from '@playwright/test';

test('Visit Planner exposes its separated Vue and JavaScript sources', async ({
  page,
}) => {
  await page.goto('/demo/visit-planner');
  await expect(
    page.getByRole('heading', { name: 'Visit Planner' }),
  ).toBeVisible();
  await expect(page.locator('revo-grid')).toBeVisible();
  await page.getByRole('button', { name: 'Code', exact: true }).click();
  const source = page.getByRole('dialog', { name: 'Example source code' });
  await source.getByRole('tab', { name: 'Vue', exact: true }).click();
  await expect(source.locator('select')).toContainText('VisitPlanner.vue');
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectVisits',
  );
  await expect(source.locator('.demo-source__code')).not.toContainText(
    'mountAdvancedGrid',
  );
  await source.getByRole('tab', { name: 'React', exact: true }).click();
  await expect(source.locator('select')).toContainText(
    'VisitPlanner.react.tsx',
  );
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectVisits',
  );
  await expect(source.locator('.demo-source__code')).not.toContainText(
    'mountAdvancedGrid',
  );
  await source.getByRole('tab', { name: 'Angular', exact: true }).click();
  await expect(source.locator('select')).toContainText(
    'visit-planner.angular.ts',
  );
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectVisits',
  );
  await expect(source.locator('.demo-source__code')).not.toContainText(
    'mountAdvancedGrid',
  );
  await source.getByRole('tab', { name: 'JavaScript', exact: true }).click();
  await expect(source.locator('select')).toContainText('visit-projection.ts');
  await source.locator('select').selectOption({ label: 'visit-projection.ts' });
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectVisits',
  );
});
