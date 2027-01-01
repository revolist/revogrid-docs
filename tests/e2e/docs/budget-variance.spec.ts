import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('changing periods updates the budget summary and account grid together', async ({
  page,
}) => {
  await page.goto('/blog/budget-vs-actual-javascript');
  const demo = page.getByRole('region', { name: 'Budget variance' });
  const period = demo.getByRole('combobox');
  const grid = demo.locator('revo-grid');
  const summary = demo.getByRole('status');
  await expect(summary).toHaveText('Profit $600 below budget');
  await expect(grid).toContainText('-$1,600');
  await expect(grid).toContainText('—');
  await period.selectOption('ytd');
  await expect(summary).toHaveText('Profit $2,200 above budget');
  await expect(grid).toContainText('$60,200');
  await expect(grid).toContainText('+3.8%');
  await period.selectOption('jan');
  await expect(summary).toHaveText('Profit $2,800 above budget');
  await expect(grid).not.toContainText('-$1,600');
  await period.selectOption('feb');
  await expect(grid).toContainText('-2.4%');
});

test('try a fee, reject invalid edits and reset the original report', async ({
  page,
}) => {
  await page.goto('/blog/budget-vs-actual-javascript');
  const lab = page.getByRole('region', { name: 'Budget variance' });
  const amount = lab.getByRole('textbox', { name: 'February rush fees ($)' });
  const apply = lab.getByRole('button', { name: 'Apply' });
  const grid = lab.locator('revo-grid');
  await amount.fill('1000');
  await amount.press('Enter');
  await expect(lab.getByRole('status')).toHaveText('Profit on budget');
  await expect(grid).toContainText('-$1,000');
  await lab.getByRole('combobox').selectOption('ytd');
  await expect(lab.getByRole('status')).toHaveText(
    'Profit $2,800 above budget',
  );
  await expect(grid).toContainText('$60,800');
  for (const invalid of ['', '-1', '1.5', '1000000']) {
    await amount.fill(invalid);
    await apply.click();
    await expect(lab.getByRole('alert')).toContainText('Report unchanged');
    await expect(grid).toContainText('$60,800');
  }
  await amount.fill('0');
  await apply.click();
  await expect(lab.getByRole('status')).toHaveText(
    'Profit $3,800 above budget',
  );
  await lab.getByRole('button', { name: 'Reset' }).click();
  await expect(amount).toHaveValue('1600');
  await expect(lab.getByRole('status')).toHaveText(
    'Profit $2,200 above budget',
  );
  await expect(grid).toContainText('$60,200');
  expect(await lab.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
});

test('downloaded calculation, view and styles match the running example', async ({
  page,
}) => {
  await page.goto('/blog/budget-vs-actual-javascript');
  await expect(
    page.getByRole('region', { name: 'Budget variance' }).getByRole('combobox'),
  ).toBeVisible();
  for (const name of ['variance.mjs', 'view.mjs', 'budget.css', 'ledger.mjs']) {
    const source = await readFile(
      new URL(
        '../../../blog/budget-vs-actual-javascript/' + name,
        import.meta.url,
      ),
      'utf8',
    );
    const pending = page.waitForEvent('download');
    await page.locator('a[download="' + name + '"]').click();
    const file = await pending;
    expect(file.suggestedFilename()).toBe(name);
    expect(await readFile(await file.path(), 'utf8')).toBe(source);
  }
});
