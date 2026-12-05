import { expect, test } from '@playwright/test';

test('Patient Access exposes its Vue source and keeps the grid interactive', async ({
  page,
}) => {
  await page.goto('/demo/patient-access');
  await page.getByRole('button', { name: 'Collapse Clinical Fit' }).waitFor();
  await page.getByRole('tab', { name: 'Hold risk' }).click();
  await expect(page.getByRole('tab', { name: 'Hold risk' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await page.getByRole('button', { name: 'Code', exact: true }).click();
  const source = page.getByRole('dialog', { name: 'Example source code' });
  await source.getByRole('tab', { name: 'Vue', exact: true }).click();
  await expect(source.locator('select')).toContainText('PatientAccess.vue');
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectCohorts',
  );
  await expect(source.locator('.demo-source__code')).not.toContainText(
    'mountAdvancedGrid',
  );
  await source.locator('select').selectOption({ label: 'cohort-model.ts' });
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectCohorts',
  );
  await source.getByRole('tab', { name: 'React', exact: true }).click();
  await expect(source.locator('select')).toContainText(
    'PatientAccess.react.tsx',
  );
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectCohorts',
  );
  await expect(source.locator('.demo-source__code')).not.toContainText(
    'mountAdvancedGrid',
  );
  await source.locator('select').selectOption({ label: 'cohort-model.ts' });
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectCohorts',
  );
  await source.getByRole('tab', { name: 'Angular', exact: true }).click();
  await expect(source.locator('select')).toContainText(
    'patient-access.angular.ts',
  );
  await expect(source.locator('.demo-source__code')).toContainText(
    'PatientAccessAngular',
  );
  await expect(source.locator('.demo-source__code')).not.toContainText(
    'mountAdvancedGrid',
  );
  await source.locator('select').selectOption({ label: 'cohort-model.ts' });
  await expect(source.locator('.demo-source__code')).toContainText(
    'projectCohorts',
  );
  await source.getByRole('tab', { name: 'JavaScript', exact: true }).click();
  await expect(source.locator('select')).toContainText('index.ts');
  await expect(source.locator('.demo-source__code')).toContainText(
    'export function load',
  );
  await source.getByRole('button', { name: 'Back to demo' }).click();
  await page.getByRole('tab', { name: 'Intake area' }).click();
  await expect(page.getByRole('tab', { name: 'Intake area' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
});
