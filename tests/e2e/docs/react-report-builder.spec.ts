import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('a saved ticket report uses fresh rows and rejects a retired filter', async ({
  page,
}) => {
  await page.goto('/blog/react-self-service-report-builder');
  const demo = page.getByRole('region', { name: 'Self-service ticket report' });
  const grid = demo.locator('revo-grid');
  await expect(grid).toContainText('Billing');
  await demo.getByRole('button', { name: 'Save to JSON' }).click();
  await demo.getByLabel('Group by').selectOption('channel');
  await demo.getByLabel('Count').selectOption('tickets');
  await demo.getByRole('checkbox').check();
  await expect(grid).toContainText('Chat');
  await expect(demo.getByText('4 tickets', { exact: true })).toBeVisible();

  const run = demo.getByRole('button', { name: 'Run JSON' });
  await run.click();
  await expect(grid).toContainText('Returns');
  await expect(demo.getByText('3 late replies', { exact: true })).toBeVisible();
  await demo.getByRole('button', { name: 'Load old example' }).click();
  await run.click();
  await expect(demo.getByRole('alert')).toContainText('Unknown priority');
  await expect(demo.getByRole('combobox', { name: 'Priority' })).toHaveValue(
    'high',
  );
  const draft = demo.getByRole('textbox');
  await draft.fill((await draft.inputValue()).replace('"vip"', '"all"'));
  await run.click();
  await expect(demo.getByText('5 late replies', { exact: true })).toBeVisible();
  await expect(demo.getByRole('alert')).toHaveCount(0);
});

test('download uses active settings and opening a file only replaces the draft', async ({
  page,
}) => {
  await page.goto('/blog/react-self-service-report-builder');
  const demo = page.getByRole('region', { name: 'Self-service ticket report' });
  const priority = demo.getByRole('combobox', { name: 'Priority' });
  const draft = demo.getByRole('textbox');
  const run = demo.getByRole('button', { name: 'Run JSON' });
  await priority.selectOption('normal');
  await draft.fill('{');
  await run.click();
  await expect(demo.getByRole('alert')).toContainText('Invalid JSON');
  const pending = page.waitForEvent('download');
  await demo.getByText('Download active report').click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe('first-reply-report.json');
  const path = await download.path();
  const saved = await readFile(path, 'utf8');
  expect(JSON.parse(saved)).toEqual({
    version: 1,
    group: 'team',
    metric: 'late',
    priority: 'normal',
  });

  await page.reload();
  await demo.getByRole('checkbox').check();
  const chooser = page.waitForEvent('filechooser');
  await demo.getByRole('button', { name: 'Open JSON file' }).click();
  await (await chooser).setFiles(path);
  await expect(draft).toHaveValue(saved);
  await expect(priority).toHaveValue('high');
  await expect(demo.getByText('3 late replies', { exact: true })).toBeVisible();
  await run.click();
  await expect(priority).toHaveValue('normal');
  await expect(demo.getByText('2 late replies', { exact: true })).toBeVisible();
  const input = demo.locator('input[type=file]');
  await input.setInputFiles({
    name: 'large.json',
    mimeType: 'application/json',
    buffer: Buffer.alloc(16385),
  });
  await expect(demo.getByRole('alert')).toContainText('16 KiB');
  await expect(draft).toHaveValue(saved);
  await input.setInputFiles({
    name: 'extra.json',
    mimeType: 'application/json',
    buffer: Buffer.from(
      JSON.stringify({ ...JSON.parse(saved), team: 'Returns' }),
    ),
  });
  await expect(draft).toHaveValue(/Returns/);
  await run.click();
  await expect(demo.getByRole('alert')).toContainText('Unexpected field');
  await expect(demo.getByText('2 late replies', { exact: true })).toBeVisible();
  await demo.getByRole('button', { name: 'Save to JSON' }).click();
  await expect(draft).toHaveValue(saved);
  await expect(demo.getByRole('alert')).toHaveCount(0);
  expect(await demo.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
});

test('each source tab and download matches the live demo file', async ({
  page,
}) => {
  await page.goto('/blog/react-self-service-report-builder');
  const group = page.locator('.vp-code-group');
  for (const name of ['report.ts', 'ReportBuilder.tsx', 'builder.css']) {
    const source = await readFile(
      new URL(
        '../../../blog/react-self-service-report-builder/' + name,
        import.meta.url,
      ),
      'utf8',
    );
    await group.getByText(name, { exact: true }).first().click();
    await expect
      .poll(async () =>
        (await group.locator('pre:visible code').textContent())?.trim(),
      )
      .toBe(source.trim());
    const pending = page.waitForEvent('download');
    await page.locator('a[download="' + name + '"]').click();
    const download = await pending;
    expect(download.suggestedFilename()).toBe(name);
    expect(await readFile(await download.path(), 'utf8')).toBe(source);
  }
});
