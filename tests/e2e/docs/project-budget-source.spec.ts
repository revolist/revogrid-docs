import { expect, test } from '@playwright/test';

test('Project Budget Tracker exposes separate framework sources and shared code', async ({
  page,
}) => {
  await page.goto('/demo/project-budget');
  await expect(page.locator('revo-grid')).toBeVisible();
  await page.getByRole('button', { name: 'Code', exact: true }).click();
  const source = page.getByRole('dialog', { name: 'Example source code' });
  for (const [tab, file] of [
    ['Vue', 'ProjectBudget.vue'],
    ['React', 'ProjectBudget.react.tsx'],
    ['Angular', 'project-budget.angular.ts'],
  ] as const) {
    await source.getByRole('tab', { name: tab, exact: true }).click();
    await expect(source.locator('select')).toContainText(file);
    await expect(source.locator('.demo-source__code')).toContainText(
      'createBudgetController',
    );
    await expect(source.locator('.demo-source__code')).not.toContainText(
      'mountAdvancedGrid',
    );
  }
  await source.getByRole('tab', { name: 'JavaScript', exact: true }).click();
  await source
    .locator('select')
    .selectOption({ label: 'budget-projection.ts' });
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectBudgetRows',
  );
});
