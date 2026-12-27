import { expect, test } from '@playwright/test';

test('trial attribution captures each consented activation before navigation', async ({
  page,
}) => {
  await page.goto('/demo/excel');
  const link = page.locator('a[data-trial-demo="excel-workbook"]');
  await expect(link).toBeVisible();
  await page.evaluate(() => {
    // Simulate the SPA router changing the URL before target click handlers run.
    document.addEventListener(
      'click',
      (event) => {
        event.preventDefault();
        history.pushState({}, '', '/trial');
      },
      true,
    );
  });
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
      history.replaceState({}, '', '/demo/excel?campaign=private#install');
      document.cookie = 'cookieyes-consent=analytics:' + value + '; path=/';
    }, consent);
    await link.click();
    await expect(page).toHaveURL(/\/trial$/);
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
