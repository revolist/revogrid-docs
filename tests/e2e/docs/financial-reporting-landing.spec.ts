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

test('the hero preview switches reports without leaving the landing page', async ({
  page,
}) => {
  await page.route('**/cdn-cookieyes.com/**', (route) => route.abort());
  await page.goto(landing);
  const preview = page.getByRole('region', {
    name: 'Live financial reporting preview',
  });
  const reports = preview.getByRole('navigation', {
    name: 'Financial reports',
  });
  await expect(
    reports.getByRole('button', { name: 'Profit & Loss' }),
  ).toHaveAttribute('aria-pressed', 'true');
  await reports.getByRole('button', { name: 'Balance Sheet' }).click();
  await expect(
    preview.getByText('Total Assets', { exact: true }).first(),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/financial-reporting$/);

  const shortcuts = page.getByRole('group', { name: 'Report workflows' });
  await shortcuts.getByRole('button', { name: 'Trace a number' }).click();
  await expect(
    shortcuts.getByRole('button', { name: 'Trace a number', pressed: true }),
  ).toBeVisible();
  await expect(
    preview.getByRole('complementary', { name: 'Financial value details' }),
  ).toContainText('Advertising');
  await shortcuts
    .getByRole('button', { name: 'See what moved EBITDA' })
    .click();
  await expect(
    preview.getByRole('region', { name: 'Variance bridge' }),
  ).toContainText('EBITDA');
  await shortcuts
    .getByRole('button', { name: 'Raise advertising 15%' })
    .click();
  await expect(
    preview.getByRole('region', { name: 'Budget and forecast workspace' }),
  ).toBeVisible();
  await shortcuts.getByRole('button', { name: 'Explore a pivot' }).click();
  await expect(
    preview.getByRole('region', { name: 'Pivot analysis' }),
  ).toBeVisible();
  await shortcuts.getByRole('button', { name: 'Open the ledger' }).click();
  await expect(shortcuts.getByRole('button', { pressed: true })).toHaveText(
    'Open the ledger',
  );
  await expect(
    preview.getByRole('radio', { name: '1,000,000 postings' }),
  ).toBeChecked();
  const download = page.waitForEvent('download');
  await shortcuts.getByRole('button', { name: 'Export to Excel' }).click();
  expect((await download).suggestedFilename()).toMatch(/\.xlsx$/);
  await expect(page).toHaveURL(/\/financial-reporting$/);
});

test('product landing links to the financial reports and teaches a reconciled journal workflow', async ({
  page,
}) => {
  await page.route('**/cdn-cookieyes.com/**', (route) => route.abort());
  await page.goto(landing);
  const stepper = page.getByRole('navigation', {
    name: 'Trace the Advertising overrun',
  });
  await expect(stepper.getByRole('button')).toHaveCount(4);
  await stepper
    .getByRole('button', { name: 'Account Advertising' })
    .press('Enter');
  await expect(
    page.getByText('Advertising contributed $81,499.55 to the overrun.'),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Next: Entries' }).click();
  await expect(
    page.getByRole('treegrid', { name: 'Advertising postings' }),
  ).toBeVisible();
  await expect(
    page.getByText(
      'The 48 posting lines reconcile to $966,100.15 with a $0.00 difference.',
    ),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Next: Journal' }).click();
  await expect(
    page.getByRole('treegrid', { name: 'Journal debit and credit' }),
  ).toBeVisible();
  await expect(
    page.getByText(/Cobalt Networks journal.*\$0\.00/),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Replay walkthrough' }).click();
  await expect(
    page.getByRole('button', { name: 'Next: Account' }),
  ).toBeVisible();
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
  await page.getByRole('link', { name: 'See how it is built' }).click();
  await expect(page).toHaveURL(/\/financial-reporting#install$/);
  const install = page.getByRole('region', {
    name: 'Build reports with your own data',
  });
  await expect(install).toBeVisible();
  const trial = page.getByRole('region', {
    name: 'Put your own numbers in it',
  });
  const packages = trial.getByRole('tablist', { name: 'Framework examples' });
  const integrations = install.getByRole('tablist', {
    name: 'Framework examples',
  });
  await expect(
    install.getByRole('navigation', { name: 'Getting started' }),
  ).toContainText('Prepare the reporting data');
  const adapter = install.locator('details#fr-data-adapter');
  const adapterTrigger = adapter.getByText('Data adapter', { exact: true });
  const github = install.getByRole('link', { name: 'View on GitHub' });
  await expect(adapter).not.toHaveAttribute('open');
  const [githubBox, adapterBox] = await Promise.all([
    github.boundingBox(),
    adapterTrigger.boundingBox(),
  ]);
  expect(adapterBox?.y).toBe(githubBox?.y);
  expect(adapterBox?.height).toBe(githubBox?.height);
  await adapterTrigger.press('Enter');
  await expect(adapter).toHaveAttribute('open', '');
  await expect(github).toHaveAttribute(
    'href',
    /github\.com\/revolist\/revogrid-docs\/tree\/.+\/finance$/,
  );
  await expect(
    install.getByText("comparison: 'budget',", { exact: true }),
  ).toBeVisible();
  for (const [tab, statement, packageName] of [
    ['React', 'export function ProfitAndLoss() {', '@revolist/react-datagrid'],
    ['Angular', 'export class ProfitAndLoss {', '@revolist/angular-datagrid'],
    [
      'Vue',
      "import RevoGrid from '@revolist/vue3-datagrid';",
      '@revolist/vue3-datagrid',
    ],
    [
      'Svelte',
      "import { RevoGrid } from '@revolist/svelte-datagrid';",
      '@revolist/svelte-datagrid',
    ],
    [
      'JavaScript',
      "await customElements.whenDefined('revo-grid');",
      '@revolist/revogrid',
    ],
  ]) {
    const framework = integrations.getByRole('tab', { name: tab, exact: true });
    await framework.click();
    await expect(framework).toHaveAttribute('aria-selected', 'true');
    await expect(install.getByLabel(`${tab} code example`)).toContainText(
      statement,
    );
    await expect(install.locator('.integration__install-line')).toContainText(
      packageName,
    );
    const trialTab = packages.getByRole('tab', { name: tab, exact: true });
    await trialTab.click();
    await expect(trialTab).toHaveAttribute('aria-selected', 'true');
    await expect(trial.getByLabel(`${tab} code example`)).toContainText(
      `npm install ${packageName} @revolist/rv-pro-trial`,
    );
  }
  await expect(
    install.getByRole('link', { name: 'Getting started', exact: true }),
  ).toHaveAttribute('href', '/guide/');
  await expect(
    install.getByRole('link', { name: 'Source audit', exact: true }),
  ).toHaveAttribute('href', '/guide/financial-reporting-capabilities');
  await expect(
    trial.getByRole('link', { name: 'Start free trial' }),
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

test('live statement examples and forecast use the same financial model', async ({
  page,
}) => {
  await page.route('**/cdn-cookieyes.com/**', (route) => route.abort());
  await page.goto(landing);
  await page
    .getByText('Explore the Balance Sheet and Cash Flow', { exact: true })
    .click();
  await expect(
    page
      .getByRole('region', { name: 'See what changed on the balance sheet' })
      .getByRole('gridcell', { name: 'Total Assets', exact: true }),
  ).toBeVisible();
  await expect(
    page
      .getByRole('region', { name: 'Explain where cash moved' })
      .getByRole('gridcell', { name: 'Closing Cash Balance', exact: true }),
  ).toBeVisible();
  const forecast = page.getByRole('region', { name: 'Forecast example' });
  const advertising = forecast.getByRole('row', { name: /^Advertising / });
  await expect(advertising).toContainText('$293,911.57');
  const trend = forecast.getByRole('region', {
    name: 'Monthly comparison trend',
  });
  const markSelector = '[data-pivot-chart-combination-mark="column"]';
  const firstBar = trend.locator(markSelector).first();
  await expect(firstBar).toBeVisible();
  await expect(trend.locator('svg.rv-pivot-chart')).not.toHaveAttribute(
    'data-chart-transitioning',
  );
  const barHeight = async () => Number(await firstBar.getAttribute('height'));
  const initialBarHeight = await barHeight();
  await trend.evaluate((region, selector) => {
    const observer = new MutationObserver((changes) => {
      if (
        changes.some(
          ({ attributeName }) => attributeName === 'data-chart-transitioning',
        )
      ) {
        region.setAttribute('data-plot-animated', '');
      }
      if (!region.querySelector(selector)) {
        region.setAttribute('data-plot-disappeared', '');
      }
    });
    observer.observe(region, {
      attributeFilter: ['data-chart-transitioning'],
      childList: true,
      subtree: true,
    });
  }, markSelector);
  const slider = forecast.getByRole('slider', {
    name: 'Advertising adjustment',
  });
  await slider.press('End');
  await expect.poll(barHeight).toBeLessThan(initialBarHeight);
  await expect(trend).toHaveAttribute('data-plot-animated', '');
  await slider.press('Home');
  await expect.poll(barHeight).toBeGreaterThan(initialBarHeight);
  await forecast.getByRole('button', { name: 'Reset scenario' }).click();
  await expect.poll(barHeight).toBeCloseTo(initialBarHeight);
  await expect(trend).not.toHaveAttribute('data-plot-disappeared');
  await page
    .getByRole('button', { name: 'Increase Advertising by 15%' })
    .click();
  await expect(advertising).toContainText('$337,998.31');
  await expect(forecast.getByRole('status')).toHaveText(
    'EBITDA change ($44,086.74)',
  );
  await page.getByRole('button', { name: 'Reset scenario' }).click();
  await expect(advertising).toContainText('$0.00');
  await expect(forecast.getByRole('status')).toHaveText('Base Case forecast');
  const currency = page.getByRole('combobox', { name: 'Revenue currency' });
  await currency.click();
  const options = page.locator(
    `[id="${await currency.getAttribute('aria-controls')}"]`,
  );
  await options.getByRole('option', { name: 'EUR' }).click();
  const revenue = page.getByRole('region', {
    name: 'How does revenue look in another currency?',
  });
  await expect(revenue.getByRole('row', { name: /^Group / })).toContainText(
    '€',
  );
  await expect(page).toHaveURL(/\/financial-reporting$/);
});

test('landing shortcuts launch the EBITDA bridge and the million-posting dataset', async ({
  page,
}) => {
  await page.route('**/cdn-cookieyes.com/**', (route) => route.abort());
  await page.goto(landing);
  await page
    .getByRole('link', { name: 'Investigate an EBITDA variance' })
    .click();
  const bridge = page.getByRole('region', { name: 'Variance bridge' });
  await expect(bridge).toContainText('EBITDA');
  await expect(bridge.locator('svg').first()).toBeVisible();
  await page.goto(landing);
  await page
    .getByRole('link', { name: 'Look up a posting in the General Ledger' })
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
  await page.getByRole('link', { name: 'Open Advertising entries' }).click();
  const details = page.getByRole('complementary', {
    name: 'Financial value details',
  });
  await expect(details).toContainText('Advertising');
  await expect(details).toContainText('Q2 2026');
});
