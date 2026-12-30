import { expect, test } from '@playwright/test';

test('trial attribution captures each consented activation before navigation', async ({
  page,
}) => {
  await page.goto('/demo/excel?campaign=private');
  const link = page.locator('a[data-trial-demo="excel-workbook"]');
  await expect(link).toBeVisible();
  const clicks = () =>
    page.evaluate(() => {
      const target = window as Window & {
        dataLayer?: Record<string, unknown>[];
      };
      return (
        target.dataLayer?.filter((row) => row.event === 'demo_trial_click') ??
        []
      );
    });
  for (const consent of ['no', 'yes', 'yes']) {
    await page.evaluate((value) => {
      document.cookie = 'cookieyes-consent=analytics:' + value + '; path=/';
    }, consent);
    // Keep the production CTA on the local origin to exercise the real router.
    await link.evaluate((anchor: HTMLAnchorElement) => {
      anchor.href = anchor.pathname + anchor.search;
    });
    await link.click();
    await expect(page).toHaveURL(/\/trial\?/);
    await page.goBack();
    await expect(link).toBeVisible();
    if (consent === 'no') expect(await clicks()).toHaveLength(0);
  }
  const events = await clicks();
  expect(events).toHaveLength(2);
  for (const event of events) {
    expect(event).toMatchObject({
      demo_id: 'excel-workbook',
      source_page: '/demo/excel',
      action_id: 'try_in_project',
    });
  }
});
