import { readFile } from 'node:fs/promises';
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

test('download matches the measured input and queue inspection never invents detail', async ({
  page,
}) => {
  await page.goto('/compare/webdatarocks-alternative');
  const lab = page.getByRole('region', { name: 'Ticket payload comparison' });
  await lab.getByRole('button', { name: 'Run report' }).click();
  await expect(lab).toContainText('T100011');
  await expect(lab).toContainText('Customer requested');
  const detailDownload = page.waitForEvent('download');
  await lab
    .getByRole('button', { name: 'Download Billing tickets (CSV)' })
    .click();
  const detailFile = await detailDownload;
  expect(detailFile.suggestedFilename()).toBe('tickets-10000-billing.csv');
  const csvRows = (await readFile(await detailFile.path(), 'utf8'))
    .trimEnd()
    .split('\r\n');
  expect(csvRows.shift()).toBe('Ticket,Queue,Minutes');
  expect(csvRows).toHaveLength(3333);
  expect(csvRows).toContain('T100011,Billing,15');
  expect(csvRows.every((row) => row.split(',')[1] === 'Billing')).toBe(true);
  for (const [shape, size] of [
    ['trim', 508788],
    ['summary', 107],
  ] as const) {
    await lab.getByLabel('Send to Pivot').selectOption(shape);
    await expect(lab).not.toContainText('Customer requested');
    const pending = page.waitForEvent('download');
    await lab.getByText('Download input JSON').click();
    const file = await pending;
    const raw = await readFile(await file.path());
    expect(raw.length).toBe(size);
    const rows = JSON.parse(raw.toString());
    const billing = rows.filter(
      (row: { Queue: string }) => row.Queue === 'Billing',
    );
    expect(
      billing.reduce(
        (sum: number, row: { Minutes: number }) => sum + row.Minutes,
        0,
      ),
    ).toBe(33330);
    if (shape === 'trim') {
      expect(billing).toHaveLength(3333);
      expect(billing).toContainEqual({
        Ticket: 'T100011',
        Queue: 'Billing',
        Minutes: 15,
      });
      await expect(lab).toContainText('3,333 tickets');
      await lab.getByLabel('Inspect queue').selectOption('Access');
      await expect(lab).toContainText('3,334 tickets');
      await expect(
        lab.getByRole('button', { name: 'Download Access tickets (CSV)' }),
      ).toBeVisible();
    } else {
      expect(billing).toEqual([{ Queue: 'Billing', Minutes: 33330 }]);
      await expect(lab.getByLabel('Inspect queue')).toHaveCount(0);
      await expect(
        lab.getByRole('button', { name: /Download .* tickets/ }),
      ).toHaveCount(0);
      await expect(lab).not.toContainText('T100011');
    }
  }
});

test('CSV keeps the same 25,000 detailed records below the reference size', async ({
  page,
}) => {
  await page.goto('/compare/webdatarocks-alternative');
  const lab = page.getByRole('region', { name: 'Ticket payload comparison' });
  await lab.getByLabel('Ticket count').selectOption('25000');
  await lab.getByLabel('Send to Pivot').selectOption('trim');
  async function download(name: string) {
    const pending = page.waitForEvent('download');
    await lab.getByRole('button', { name }).click();
    return readFile(await (await pending).path());
  }
  const json = await download('Download input JSON');
  const csv = await download('Download CSV · 471,990 bytes');
  expect(json.length).toBe(1271969);
  expect(csv.length).toBe(471990);
  const records = csv.toString().split('\r\n');
  expect(records.shift()).toBe('Ticket,Queue,Minutes');
  expect(records.pop()).toBe('');
  expect(records).toEqual(
    JSON.parse(json.toString()).map((row: Record<string, unknown>) =>
      Object.values(row).join(','),
    ),
  );
  await lab.getByLabel('Send to Pivot').selectOption('summary');
  await expect(lab.getByText('Download CSV', { exact: false })).toHaveCount(0);
});
