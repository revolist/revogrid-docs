import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('reclassifying packing changes gross margin and clearing it hides every result', async ({
  page,
}) => {
  await page.goto('/blog/react-profit-and-loss-statement', {
    waitUntil: 'domcontentloaded',
  });
  const demo = page.getByRole('region', { name: 'April profit and loss' });
  const select = demo.getByRole('combobox');
  const grid = demo.locator('revo-grid');
  await expect(demo.getByRole('status')).toContainText('Gross margin 50%');
  await select.selectOption('direct');
  await expect(demo.getByRole('status')).toContainText('Gross margin 42%');
  await expect(grid).toContainText('$42,000.00');
  await expect(grid).toContainText('$18,000.00');

  await select.selectOption('missing');
  await expect(demo.getByRole('alert')).toContainText('Map account 5100');
  await expect(grid).toHaveCount(0);
  await expect(demo.getByRole('status')).toHaveCount(0);
  await select.selectOption('overhead');
  await expect(grid).toContainText('-$28,000.00');
  await expect(demo.getByRole('status')).toContainText('Gross margin 50%');
});

test('restoring the feed retains the chosen mapping and revalidates it', async ({
  page,
}) => {
  await page.goto('/blog/react-profit-and-loss-statement', {
    waitUntil: 'domcontentloaded',
  });
  const demo = page.getByRole('region', { name: 'April profit and loss' });
  const grid = demo.locator('revo-grid');
  const select = demo.getByRole('combobox');
  await select.selectOption('direct');
  await expect(grid).toContainText('-$58,000.00');
  await expect(grid).toContainText('$22,000.00');
  const omit = demo.getByRole('checkbox');
  await omit.press('Space');
  await expect(demo.getByRole('alert')).toContainText(
    'Missing balance for account 5100',
  );
  await expect(grid).toHaveCount(0);
  await expect(demo.getByRole('status')).toHaveCount(0);
  await demo.getByRole('button', { name: 'Restore balance' }).press('Enter');
  await expect(omit).toBeFocused();
  await expect(select).toHaveValue('direct');
  await expect(grid).toContainText('$42,000.00');
  await expect(grid).toContainText('$18,000.00');
  await omit.check();
  await select.selectOption('missing');
  await omit.uncheck();
  await expect(demo.getByRole('alert')).toContainText('Map account 5100');
  await expect(grid).toHaveCount(0);
  await select.selectOption('overhead');
  await expect(grid).toContainText('$50,000.00');
});

test('the standalone downloads preserve the docs layout and match the live source', async ({
  page,
}) => {
  await page.goto('/blog/react-profit-and-loss-statement', {
    waitUntil: 'domcontentloaded',
  });
  await expect(
    page.getByRole('region', { name: 'April profit and loss' }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  const expenses = page.getByRole('gridcell', {
    name: 'Operating expenses',
    exact: true,
  });
  await expect(expenses).toBeVisible();
  expect(
    await expenses.evaluate((cell) => cell.scrollWidth <= cell.clientWidth),
  ).toBe(true);
  const pictures = page.locator('figure.pnl-example img');
  await expect(pictures).toHaveCount(4);
  for (const picture of await pictures.all()) {
    await picture.scrollIntoViewIfNeeded();
    await picture.evaluate((img) => (img as HTMLImageElement).decode());
    expect(
      await picture.evaluate(
        (img) => img.clientWidth <= img.parentElement!.clientWidth,
      ),
    ).toBe(true);
  }
  for (const name of ['App.tsx', 'statement.ts', 'App.css']) {
    const pending = page.waitForEvent('download');
    await page.locator(`a[download="${name}"]`).click();
    const file = await pending;
    expect(file.suggestedFilename()).toBe(name);
    expect(await readFile(await file.path(), 'utf8')).toBe(
      await readFile(
        new URL(
          `../../../blog/react-profit-and-loss-statement/${name}`,
          import.meta.url,
        ),
        'utf8',
      ),
    );
  }
});

test('at 320px both operating labels fit before the pinned amount', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.goto('/blog/react-profit-and-loss-statement');
  const grid = page
    .getByRole('region', { name: 'April profit and loss' })
    .locator('revo-grid');
  for (const [label, value] of [
    ['Operating expenses', '-$28,000.00'],
    ['Operating profit', '$22,000.00'],
  ]) {
    const cell = grid.getByText(label, { exact: true });
    const amount = grid.getByText(value, { exact: true });
    await expect(cell).toBeVisible();
    await expect(amount).toBeVisible();
    const left = await amount.evaluate((el) => el.getBoundingClientRect().left);
    const right = await cell.evaluate((el) => {
      const text = document.createRange();
      text.selectNodeContents(el);
      return text.getBoundingClientRect().right;
    });
    expect(right).toBeLessThanOrEqual(left);
  }
});
