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
  await demo.getByRole('combobox', { name: 'Group by' }).click();
  await page.getByRole('option', { name: 'Channel' }).click();
  await demo.getByRole('combobox', { name: 'Count' }).click();
  await page.getByRole('option', { name: 'All tickets' }).click();
  await demo.getByRole('checkbox').check();
  await expect(grid).toContainText('Chat');
  await expect(demo.getByText('4 tickets', { exact: true })).toBeVisible();

  const run = demo.getByRole('button', { name: 'Run JSON' });
  await run.click();
  await expect(grid.getByRole('row', { name: 'Returns 2' })).toBeVisible();
  await expect(demo.getByText('3 late replies', { exact: true })).toBeVisible();
  await demo.getByRole('button', { name: 'Retired priority' }).click();
  await run.click();
  await expect(demo.getByRole('alert')).toContainText('Unknown priority');
  await expect(demo.getByRole('combobox', { name: 'Priority' })).toHaveText(
    'High',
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
  await priority.click();
  await page.getByRole('option', { name: 'Normal' }).click();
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
  await expect(priority).toHaveText('High');
  await expect(demo.getByText('3 late replies', { exact: true })).toBeVisible();
  await run.click();
  await expect(priority).toHaveText('Normal');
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

test('built-in examples can be loaded and reset on a narrow screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/blog/react-self-service-report-builder#ticket-report');
  const demo = page.getByRole('region', { name: 'Self-service ticket report' });
  const grid = demo.locator('revo-grid');
  await expect(grid.getByRole('row', { name: 'Billing 1' })).toBeVisible();
  await demo.getByRole('button', { name: 'Volume by channel' }).click();
  await expect(grid.getByRole('row', { name: 'Chat 1' })).toBeVisible();
  await expect(grid.getByRole('row', { name: 'Email 2' })).toBeVisible();

  const priority = demo.getByRole('combobox', { name: 'Priority' });
  await priority.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('listbox')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(priority).toBeFocused();
  await priority.click();
  await page.getByRole('option', { name: 'All', exact: true }).click();
  await expect(grid.getByRole('row', { name: 'Chat 2' })).toBeVisible();
  await expect(grid.getByRole('row', { name: 'Email 3' })).toBeVisible();

  await demo.getByRole('button', { name: 'Late replies by team' }).click();
  await expect(grid.getByRole('row', { name: 'Returns 1' })).toBeVisible();
  await demo.getByText('Inspect all 5 source tickets').click();
  await expect(
    demo.getByRole('table').getByRole('rowheader', { name: 'T5' }),
  ).toBeVisible();
  expect(
    await demo.evaluate(
      (element) => element.scrollWidth <= element.clientWidth,
    ),
  ).toBe(true);
});

test('each source tab and download matches the live demo file', async ({
  page,
}) => {
  await page.goto('/blog/react-self-service-report-builder');
  await page.locator('.report-source-code > summary').click();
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
