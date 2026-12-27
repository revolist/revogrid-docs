import { expect, test } from '@playwright/test';

for (const width of [390, 1440]) {
  test(`benchmark examples work at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/blog/revogrid-ai-agent-benchmark', {
      waitUntil: 'domcontentloaded',
    });
    const link = page.getByRole('link', {
      name: 'live submissions, queries and replay',
    });
    const path = '/blog/revogrid-ai-agent-benchmark-live.json';
    await expect(link).toHaveAttribute('href', path);
    const evidence = await page.request.get(path);
    expect(evidence.ok()).toBeTruthy();
    const data = await evidence.json();
    expect(data.submissions).toHaveLength(32);
    expect(
      data.replay.filter((call: { count: number }) => call.count),
    ).toHaveLength(42);
    const edit = page.locator('[data-task="editing"]');
    const csv = page.locator('[data-task="csv"]');
    const status = edit.locator('output');
    await edit.getByRole('columnheader', { name: 'Quantity' }).click();
    await expect(edit.getByRole('gridcell').first()).toHaveText('A-30');
    const cell = edit.getByRole('gridcell', { name: '11', exact: true });
    await cell.dblclick();
    const editor = edit.locator('revogr-edit input');
    await expect(editor).toHaveValue('11');
    await editor.fill('0');
    await editor.press('Enter');
    await expect(status).toContainText(
      '{"id":"A-30","changes":{"quantity":0}}',
    );
    const zero = edit.getByRole('gridcell', { name: '0', exact: true });
    const paste = async (text: string) => {
      await zero.click();
      await zero.evaluate((target, value) => {
        const clipboardData = new DataTransfer();
        clipboardData.setData('text/plain', value);
        target.dispatchEvent(
          new ClipboardEvent('paste', {
            clipboardData,
            bubbles: true,
            cancelable: true,
            composed: true,
          }),
        );
      }, text);
    };
    await paste('4.5\n-1');
    await expect(status).toContainText('Paste rejected');
    await expect(zero).toBeVisible();
    await paste('4.5\n6.25');
    await expect(status).toContainText(
      '{"id":"B-10","changes":{"quantity":6.25}}',
    );
    await csv.getByRole('columnheader', { name: 'Order ID' }).click();
    await expect(csv.getByRole('gridcell').first()).toHaveText('A-30');
    const preview = csv.getByRole('button', { name: 'Preview CSV' });
    await preview.focus();
    await page.keyboard.press('Enter');
    await expect(csv.locator('output')).toContainText('"comma, inside"');
    await expect(csv.locator('output')).toContainText('""yes""');
    await csv.getByRole('button', { name: 'Cancel export' }).click();
    await expect(csv.locator('output')).toContainText('null');
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  });
}
