import { expect, test, type Page } from '@playwright/test';

const actions = [
  ['excel_hero_workbook', '/demo/excel', 'explore'],
  ['excel_hero_trial', '/trial', 'trial'],
  ['excel_footer_workbook', '/demo/excel', 'explore'],
  ['excel_footer_documentation', '/guide/cell/formula', 'explore'],
] as const;

async function captureInterest(page: Page) {
  const recorded: Record<string, unknown>[] = [];
  await page.exposeFunction(
    'recordExcelInterest',
    (event: Record<string, unknown>) => recorded.push(event),
  );
  await page.addInitScript(() => {
    const analytics = window as Window & {
      dataLayer: Record<string, unknown>[];
      recordExcelInterest: (event: Record<string, unknown>) => Promise<void>;
    };
    const queue: Record<string, unknown>[] = [];
    queue.push = (...items) => {
      for (const item of items) {
        if (
          item.event === 'feature_interest' &&
          item.source_page === '/excel-data-grid'
        )
          void analytics.recordExcelInterest(item);
      }
      return Array.prototype.push.apply(queue, items);
    };
    analytics.dataLayer = queue;
  });
  await page.route('https://www.googletagmanager.com/**', (route) =>
    route.abort(),
  );
  return recorded;
}

async function waitForAnalytics(page: Page) {
  await page.waitForFunction(() =>
    (
      window as Window & { dataLayer?: Record<string, unknown>[] }
    ).dataLayer?.some(
      ({ event, source_page }) =>
        event === 'interest_screen_view' && source_page === '/excel-data-grid',
    ),
  );
}

for (const [action, href, stage] of actions) {
  for (const consent of ['yes', 'no'] as const) {
    test(`${action} records one consented placement (${consent})`, async ({
      page,
      context,
      baseURL,
    }) => {
      const recorded = await captureInterest(page);
      // Establish that the actual analytics listener is mounted before testing
      // consent withdrawal, otherwise an unhydrated page could pass falsely.
      await context.addCookies([
        {
          name: 'cookieyes-consent',
          value: 'consent:yes,analytics:yes',
          url: baseURL!,
        },
      ]);
      await page.goto('/excel-data-grid?source=example');
      await waitForAnalytics(page);
      if (consent === 'no') {
        await context.addCookies([
          {
            name: 'cookieyes-consent',
            value: 'consent:yes,analytics:no',
            url: baseURL!,
          },
        ]);
        await page.evaluate(() =>
          document.dispatchEvent(new Event('cookieyes_consent_update')),
        );
      }
      const link = page.locator(`a[data-excel-cta="${action}"]`);
      await expect(link).toHaveCount(1);
      await expect(link).toHaveAttribute('href', href);
      recorded.length = 0;
      await link.focus();
      await link.press('Enter');
      await expect(page).toHaveURL(new URL(href, baseURL!).href);
      await expect
        .poll(() => recorded)
        .toEqual(
          consent === 'yes'
            ? [
                {
                  event: 'feature_interest',
                  action_status: 'requested',
                  product_id: 'revogrid',
                  feature_id: 'excel-import-export',
                  feature_group: expect.any(String),
                  interest_category: 'grid_feature',
                  interest_stage: stage,
                  screen_id: '/excel-data-grid',
                  screen_type: 'product',
                  action_id: action,
                  source_page: '/excel-data-grid',
                },
              ]
            : [],
        );
    });
  }
}

test('Excel CTA: ignores synthetic activations and rejects unrecognized destinations, then deduplicates genuine clicks per visit', async ({
  page,
  context,
  baseURL,
}) => {
  const recorded = await captureInterest(page);
  await context.addCookies([
    {
      name: 'cookieyes-consent',
      value: 'consent:yes,analytics:yes',
      url: baseURL!,
    },
  ]);
  await page.goto('/excel-data-grid');
  await waitForAnalytics(page);
  const link = page.locator('a[data-excel-cta="excel_hero_workbook"]');
  // Prevent navigation only for this test; the real link remains a native anchor.
  await link.evaluate((element) => {
    // VitePress routes in the window capture phase; target also makes that
    // router leave this test-only anchor to native link handling.
    element.setAttribute('target', '_blank');
    const preventNavigation = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
    };
    element.addEventListener('click', preventNavigation);
    element.addEventListener('auxclick', preventNavigation);
    element.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true }),
    );
    element.setAttribute('href', '/pricing');
  });
  await link.click();
  await expect.poll(() => recorded).toEqual([]);
  await link.evaluate((element) => element.setAttribute('href', '/demo/excel'));
  await link.click({ button: 'middle' });
  await link.click();
  await expect.poll(() => recorded).toHaveLength(1);
  expect(recorded[0].action_id).toBe('excel_hero_workbook');

  const footer = page.locator('a[data-excel-cta="excel_footer_workbook"]');
  await footer.evaluate((element) => {
    element.setAttribute('target', '_blank');
    element.addEventListener('click', (event) => event.preventDefault());
  });
  await footer.click();
  await expect
    .poll(() => recorded.map(({ action_id }) => action_id))
    .toEqual(['excel_hero_workbook', 'excel_footer_workbook']);

  await page.goto('/pricing');
  await page.goto('/excel-data-grid');
  await waitForAnalytics(page);
  await link.click();
  await expect(page).toHaveURL(new URL('/demo/excel', baseURL!).href);
  await expect
    .poll(() => recorded.map(({ action_id }) => action_id))
    .toEqual([
      'excel_hero_workbook',
      'excel_footer_workbook',
      'excel_hero_workbook',
    ]);
});
