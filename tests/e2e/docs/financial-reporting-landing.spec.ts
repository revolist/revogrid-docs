import { expect, test } from '@playwright/test';

const landing = '/financial-reporting';

test('product landing links to the financial reports and teaches a reconciled journal workflow', async ({
  page,
}) => {
  await page.route('**/cdn-cookieyes.com/**', (route) => route.abort());
  await page.goto(landing);
  const workflows = page.getByRole('navigation', { name: 'Demo workflows' });
  await expect(
    workflows.getByRole('link', { name: 'Raise advertising by 15%' }),
  ).toHaveAttribute('href', '/demo/financial-reporting?report=budget-forecast');
  await workflows
    .getByRole('link', { name: 'Trace Advertising to its entries' })
    .click();
  await expect(page).toHaveURL(/\/financial-reporting#journal-trace$/);
  const trace = page.getByRole('list', {
    name: 'Q2 2026 Advertising drill-down in USD',
  });
  await expect(trace.getByRole('listitem')).toHaveCount(4);
  await expect(trace.getByText('$966,100.15', { exact: true })).toHaveCount(2);
  await expect(trace).toContainText('JE-015150 · Cobalt Networks');
  await expect(
    page.getByRole('link', { name: 'Open the application' }),
  ).toHaveAttribute('href', '/demo/financial-reporting');
});

test('mobile landing keeps framework trial instructions usable without page overflow', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/cdn-cookieyes.com/**', (route) => route.abort());
  await page.goto(landing);
  await page.getByRole('link', { name: 'Install the trial' }).click();
  await expect(page).toHaveURL(/\/financial-reporting#install$/);
  const install = page.getByRole('region', {
    name: 'Start your own from the same code',
  });
  await expect(install).toBeVisible();
  await install
    .locator('.vp-code-group label')
    .getByText('Vue', { exact: true })
    .click();
  await expect(
    install.getByText(
      'npm install @revolist/vue3-datagrid @revolist/rv-pro-trial',
      { exact: true },
    ),
  ).toBeVisible();
  await expect(
    install.getByRole('link', { name: 'Start free trial' }),
  ).toHaveAttribute('href', '/trial');
  const faq = page.getByRole('region', { name: 'Questions developers ask' });
  await faq
    .getByRole('button', {
      name: 'How can I export a formatted financial report to Excel?',
    })
    .click();
  await expect(
    faq.getByRole('link', { name: 'See the Excel export API' }),
  ).toBeVisible();
  const fits = await page.evaluate(
    () => document.documentElement.scrollWidth <= innerWidth,
  );
  expect(fits).toBe(true);
});

test('live preview switches native report tabs without changing the product URL', async ({
  page,
}) => {
  await page.route('**/cdn-cookieyes.com/**', (route) => route.abort());
  await page.goto(landing);
  const live = page.getByRole('region', {
    name: 'Live financial reporting preview',
  });
  await expect(live).toHaveCount(0);
  await page.getByRole('button', { name: 'Try the live preview' }).click();
  const reports = live.getByRole('navigation', { name: 'Financial reports' });
  await expect(
    reports.getByRole('button', { name: 'Profit & Loss' }),
  ).toHaveAttribute('aria-pressed', 'true');
  await reports.getByRole('button', { name: 'Balance Sheet' }).click();
  await expect(live.getByText('Total Assets', { exact: true })).toBeVisible();
  await expect(page).toHaveURL(/\/financial-reporting$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await page.getByRole('button', { name: 'Close live preview' }).click();
  await expect(live).toHaveCount(0);
  await page.getByRole('link', { name: 'Open the application' }).click();
  await expect(page).toHaveURL(/\/demo\/financial-reporting$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Financial Reporting',
  );
});
