import { expect, test } from '@playwright/test';

test('Crew Timesheets exposes its own framework sources and keeps the grid interactive', async ({
  page,
}) => {
  await page.goto('/demo/crew-timesheets');
  await page
    .getByRole('button', { name: 'Open Lantern Festival Setup' })
    .waitFor();
  await page.getByRole('button', { name: 'Later week' }).click();
  await expect(page.locator('.workbench-heading')).toContainText(
    'Oct 26 to Nov 20',
  );
  await page.getByRole('button', { name: 'Code', exact: true }).click();
  const source = page.getByRole('dialog', { name: 'Example source code' });
  await source.getByRole('tab', { name: 'Vue', exact: true }).click();
  await expect(source.locator('select')).toContainText('JobSchedule.vue');
  await expect(source.locator('.demo-source__code')).toContainText(
    'JobScheduleEditForm',
  );
  await expect(source.locator('.demo-source__code')).not.toContainText(
    'mountAdvancedGrid',
  );
  await source
    .locator('select')
    .selectOption({ label: 'job-schedule-model.ts' });
  await expect(source.locator('.demo-source__code')).toContainText(
    'calculateScheduleChanges',
  );
  await source.locator('select').selectOption({ label: 'demo-palette.scss' });
  await expect(source.locator('.demo-source__code')).toContainText(
    '--demo-palette-',
  );
  await source.getByRole('tab', { name: 'React', exact: true }).click();
  await expect(source.locator('select')).toContainText('JobSchedule.react.tsx');
  await expect(source.locator('.demo-source__code')).toContainText(
    'JobScheduleReactEditForm',
  );
  await expect(source.locator('.demo-source__code')).not.toContainText(
    'mountAdvancedGrid',
  );
  await source
    .locator('select')
    .selectOption({ label: 'job-schedule-model.ts' });
  await expect(source.locator('.demo-source__code')).toContainText(
    'calculateScheduleChanges',
  );
  await source.getByRole('tab', { name: 'Angular', exact: true }).click();
  await expect(source.locator('select')).toContainText(
    'job-schedule.angular.ts',
  );
  await expect(source.locator('.demo-source__code')).toContainText(
    'JobScheduleAngular',
  );
  await expect(source.locator('.demo-source__code')).not.toContainText(
    'mountAdvancedGrid',
  );
  await source
    .locator('select')
    .selectOption({ label: 'job-schedule-model.ts' });
  await expect(source.locator('.demo-source__code')).toContainText(
    'calculateScheduleChanges',
  );
  await source.getByRole('tab', { name: 'JavaScript', exact: true }).click();
  await expect(source.locator('select')).toContainText('index.ts');
  await expect(source.locator('.demo-source__code')).toContainText(
    'export function load',
  );
  await source.getByRole('button', { name: 'Back to demo' }).click();
  await page.getByRole('button', { name: 'Today', exact: true }).click();
  await expect(page.locator('.workbench-heading')).toContainText(
    'Oct 19 to Nov 13',
  );
});
