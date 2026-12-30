import { expect, test } from '@playwright/test';

const links = [
  [
    'Gantt articles',
    '/blog/best-js-gantt-in-2026',
    '/blog/best-js-gantt-in-2026',
  ],
  [
    'Gantt articles',
    '/gantt/benefits-of-gantt-chart',
    '/gantt/benefits-of-gantt-chart',
  ],
  ['Feature guides', '/gantt/baselines', '/gantt/baselines'],
  [
    'Industry solutions',
    '/gantt/manufacturing-gantt',
    '/gantt/manufacturing-gantt',
  ],
  ['Live demos', '/demo/gantt', '/demo/gantt'],
  ['Performance', '/demo/gantt-big-data', '/demo/gantt-big-data'],
] as const;

for (const consent of ['yes', 'no'] as const) {
  test(`Gantt hub link tracking with analytics consent ${consent}`, async ({
    page,
    context,
    baseURL,
  }) => {
    const recorded: Record<string, unknown>[] = [];
    await page.exposeFunction(
      'recordGanttEvent',
      (event: Record<string, unknown>) => {
        recorded.push(event);
      },
    );
    await page.addInitScript(() => {
      const analytics = window as Window & {
        dataLayer: Record<string, unknown>[];
        recordGanttEvent: (event: Record<string, unknown>) => Promise<void>;
      };
      const queue: Record<string, unknown>[] = [];
      queue.push = (...items) => {
        for (const item of items) {
          if (item.event === 'gantt_hub_link_click')
            void analytics.recordGanttEvent(item);
        }
        return Array.prototype.push.apply(queue, items);
      };
      analytics.dataLayer = queue;
    });
    await page.route('https://www.googletagmanager.com/**', (route) =>
      route.abort(),
    );
    await context.addCookies([
      {
        name: 'cookieyes-consent',
        value: `consent:yes,analytics:${consent}`,
        url: baseURL!,
      },
    ]);
    for (const [section, href, destination] of links) {
      await page.goto('/gantt?source=example');
      if (consent === 'yes') {
        await page.waitForFunction(() =>
          (
            window as Window & { dataLayer?: Record<string, unknown>[] }
          ).dataLayer?.some(({ event }) => event === 'interest_screen_view'),
        );
      }
      recorded.length = 0;
      const link = page
        .locator(`[data-gantt-link-section="${section}"] a[href="${href}"]`)
        .first();
      await link.focus();
      await link.press('Enter');
      await expect(page).toHaveURL(new URL(href, baseURL!).href);
      await expect
        .poll(() => recorded)
        .toEqual(
          consent === 'yes'
            ? [
                {
                  event: 'gantt_hub_link_click',
                  source_page: '/gantt',
                  destination_page: destination,
                  link_section: section,
                },
              ]
            : [],
        );
    }
  });
}
