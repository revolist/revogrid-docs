import { expect, test } from '@playwright/test';

test('a smaller ticket report preserves minutes but loses ticket IDs when grouped', async ({
  page,
}) => {
  await page.goto('/compare/webdatarocks-alternative');
  const lab = page.getByRole('region', { name: 'Ticket payload comparison' });
  const shape = lab.getByLabel('Send to Pivot');
  const total = lab
    .getByRole('row')
    .filter({ hasText: 'Grand Total' })
    .getByRole('cell');
  await expect(lab).toContainText('1,448,788 bytes');
  await lab.getByRole('button', { name: 'Run report' }).click();
  await expect(total).toHaveText('99,995');
  await shape.selectOption('trim');
  await expect(lab).toContainText('508,788 bytes');
  await expect(lab).toContainText('Below');
  await expect(total).toHaveText('99,995');
  await lab.getByLabel('Ticket count').selectOption('25000');
  await expect(lab).toContainText('Above');
  await expect(total).toHaveText('249,988');
  await shape.selectOption('summary');
  await expect(lab).toContainText('107 bytes');
  await expect(lab).toContainText('Individual tickets are unavailable');
  await expect(total).toHaveText('249,988');
});
