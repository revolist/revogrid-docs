import { test as base } from '@playwright/test';

// Exercise the bundled chart libraries without relying on third-party hosts.
export const test = base.extend({
  page: async ({ page, baseURL }, use) => {
    const origin = new URL(baseURL!).origin;
    await page.route(
      (url) => url.protocol.startsWith('http') && url.origin !== origin,
      (route) => route.abort(),
    );
    await use(page);
  },
});
