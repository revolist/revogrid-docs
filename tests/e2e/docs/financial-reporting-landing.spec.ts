import { expect, test } from '@playwright/test';

const landing = '/financial-reporting';

test('implementation drawer shows the trial setup without a demo CTA rail', async ({
  page,
}) => {
  await page.route('**/cdn-cookieyes.com/**', (route) => route.abort());
  await page.goto('/demo/financial-reporting');
  const trial = page.getByRole('link', {
    name: 'Start free trial',
    exact: true,
  });
  await expect(trial).toHaveCount(0);
  const trigger = page.getByRole('button', { name: 'How it’s built' });
  await trigger.click();
  const drawer = page.getByRole('region', { name: 'How it’s built' });
  await expect(drawer).toBeFocused();
  await expect(
    drawer.getByText('Install the trial', { exact: true }),
  ).toBeVisible();
  await expect(drawer).toContainText(
    'npm config set "@revolist:registry=https://trial.rv-grid.com" --location=project',
  );
  await expect(drawer).toContainText(
    'npm install @revolist/vue3-datagrid @revolist/rv-pro-trial',
  );
  await expect(trial).toHaveAttribute('href', '/trial');
  await drawer.press('Escape');
  await expect(drawer).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.press('Enter');
  await drawer
    .getByRole('button', { name: 'Close implementation details' })
    .press('Enter');
  await expect(drawer).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(trial).toHaveCount(0);
});

test('product landing links to the financial reports and teaches a reconciled journal workflow', async ({
  page,
}) => {
  await page.route('**/cdn-cookieyes.com/**', (route) => route.abort());
  await page.goto(landing);
  const workflows = page.getByRole('navigation', { name: 'Demo workflows' });
  await expect(
    workflows.getByRole('link', { name: 'Open the advertising forecast' }),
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
  const [packages, integrations] = await install
    .locator('.vp-code-group')
    .all();
  await packages.locator('label').getByText('Vue', { exact: true }).click();
  await expect(
    install.getByText(
      'npm install @revolist/vue3-datagrid @revolist/rv-pro-trial',
      { exact: true },
    ),
  ).toBeVisible();
  await install
    .getByText('Shared data adapter · profit-loss.ts', { exact: true })
    .click();
  await expect(
    install.getByText("comparison: 'budget',", { exact: true }),
  ).toBeVisible();
  for (const [tab, statement] of [
    ['React', 'export function ProfitAndLoss() {'],
    ['Angular', 'export class ProfitAndLoss {'],
    ['Vue', "import RevoGrid from '@revolist/vue3-datagrid';"],
    ['Svelte', "import { RevoGrid } from '@revolist/svelte-datagrid';"],
    ['JavaScript', "await customElements.whenDefined('revo-grid');"],
  ]) {
    await integrations.locator('label').getByText(tab, { exact: true }).click();
    await expect(
      integrations.getByText(statement, { exact: true }),
    ).toBeVisible();
  }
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

test('landing shortcuts launch the EBITDA bridge and the million-posting dataset', async ({
  page,
}) => {
  await page.route('**/cdn-cookieyes.com/**', (route) => route.abort());
  await page.goto(landing);
  await page.getByRole('link', { name: 'Investigate EBITDA variance' }).click();
  const bridge = page.getByRole('region', { name: 'Variance bridge' });
  await expect(bridge).toContainText('EBITDA');
  await expect(bridge.locator('svg').first()).toBeVisible();
  await page.goto(landing);
  await page
    .getByRole('link', { name: 'Explore the million-posting ledger' })
    .click();
  await expect(
    page.getByRole('radio', { name: '1,000,000 postings' }),
  ).toBeChecked();
  const ledger = page.getByRole('region', { name: 'General ledger' });
  await expect(ledger.locator('.ledger-status')).toContainText(
    '1,000,000 postings',
  );
  await page
    .getByRole('button', { name: 'Profit & Loss', exact: true })
    .click();
  await expect(page).not.toHaveURL(/workflow=/);
  await page.goBack();
  await expect(
    page.getByRole('radio', { name: '1,000,000 postings' }),
  ).toBeChecked();
  await page.goto(landing);
  await page
    .getByRole('link', { name: 'Open Advertising entries in the demo' })
    .click();
  const details = page.getByRole('complementary', {
    name: 'Financial value details',
  });
  await expect(details).toContainText('Advertising');
  await expect(details).toContainText('Q2 2026');
});
