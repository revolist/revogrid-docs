import { readFile } from 'node:fs/promises';
import { expect } from '@playwright/test';
import { test } from './gantt-example.fixture';

test('propagates a changeover delay to delivery and exports the effective dates', async ({
  page,
}) => {
  await page.goto('/gantt/manufacturing-gantt');
  const demo = page.getByRole('region', { name: 'Valve order WO-1042' });
  const result = demo.locator('[aria-live="polite"]');
  await expect(result).toHaveText(/2026-10-02.*On schedule/);
  await demo.getByRole('button', { name: 'Delay changeover' }).click();
  await expect(result).toHaveText(/2026-10-06.*Late/);

  const downloadPromise = page.waitForEvent('download');
  await demo.getByRole('button', { name: 'Download CSV' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('WO-1042-schedule.csv');
  const csv = await readFile(await download.path(), 'utf8');
  expect(csv).toContain('"WO-1042","Line changeover","2026-09-30"');
  expect(csv).toContain('"WO-1042","Customer delivery","2026-10-06"');

  await demo.getByRole('button', { name: 'Reset' }).click();
  await expect(result).toHaveText(/2026-10-02.*On schedule/);
});
