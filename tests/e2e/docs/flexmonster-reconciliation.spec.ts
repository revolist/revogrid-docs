import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('invoice mapping catches errors that cancel out in the total', async ({
  page,
}) => {
  await page.goto('/compare/flexmonster-alternative');
  const lab = page.getByRole('region', { name: 'Invoice report migration' });
  await lab.getByRole('button', { name: 'Run comparison' }).click();
  const status = lab.getByRole('status');
  await expect(status).toContainText('2 differences');
  const row = (name: string) => lab.getByRole('row').filter({ hasText: name });
  await expect(row('North').getByRole('cell').nth(1)).toHaveText('$120');
  await expect(row('Total').getByRole('cell').last()).toHaveText('$0');
  await lab.getByRole('combobox').first().selectOption('billing');
  await expect(status).toContainText('All three amounts match');
  await lab.getByRole('combobox').last().selectOption('average');
  await expect(row('North').getByRole('cell').nth(1)).toHaveText('$95');
  await expect(row('Overall').getByRole('cell').nth(1)).toHaveText('$80');
  await lab.getByRole('combobox').first().selectOption('delivery');
  await expect(status).toContainText('2 differences');
  await expect(row('Overall').getByRole('cell').last()).toHaveText('$0');
});

test('unsupported filters clear stale results and allow recovery', async ({
  page,
}) => {
  await page.goto('/compare/flexmonster-alternative');
  const lab = page.getByRole('region', { name: 'Invoice report migration' });
  await lab.getByRole('combobox').first().selectOption('billing');
  await expect(lab.getByRole('status')).toContainText(
    'All three amounts match',
  );
  const filter = lab.getByRole('checkbox', { name: /Try a North-only/ });
  await filter.press('Space');
  await expect(lab.getByRole('status')).toContainText('rows[0].filter');
  await expect(
    lab.getByRole('table', { name: /Approved amounts/ }),
  ).toHaveCount(0);
  await lab
    .getByText('Compare the Flexmonster slice and RevoGrid report')
    .click();
  await expect(lab.locator('pre')).toContainText('region.[north]');
  await expect(lab.locator('pre')).toContainText('"report": null');
  const approval = lab.getByRole('checkbox', {
    name: /Confirm that the North/,
  });
  await approval.press('Space');
  await expect(lab.getByRole('status')).toContainText(
    'filtered total both match',
  );
  await expect(lab.locator('pre')).toContainText('"memberFilters"');
  const results = lab.getByRole('table', { name: /Approved amounts/ });
  await expect(results.getByRole('row')).toHaveCount(3);
  await expect(results.getByRole('row', { name: /Total/ })).toContainText(
    '$190',
  );
  await expect(results).not.toContainText('South');
  await filter.uncheck();
  await expect(lab.getByRole('status')).toContainText(
    'All three amounts match',
  );
  await expect(
    lab.getByRole('table', { name: /Approved amounts/ }),
  ).toContainText('$190');
});

test('downloads the three invoices for the import demo', async ({ page }) => {
  await page.goto('/compare/flexmonster-alternative');
  const lab = page.getByRole('region', { name: 'Invoice report migration' });
  await lab.getByText('Inspect the three invoices').click();
  const pending = page.waitForEvent('download');
  await lab.getByRole('link', { name: /Download the three invoices/ }).click();
  const file = await pending;
  expect(file.suggestedFilename()).toBe('invoices.csv');
  expect((await readFile(await file.path(), 'utf8')).split(/\r?\n/)).toEqual([
    'id,billing,delivery,amount',
    'A,North,North,120',
    'B,North,South,70',
    'C,South,South,50',
  ]);
});
