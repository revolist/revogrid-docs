import { expect, test } from '@playwright/test';

const origin = 'https://demo.rv-grid.com';
const foreignOrigin = 'https://foreign-widget.example';

type ProtocolWindow = Window & {
  __widgetMessages: { height: number; nonce: string; origin: string }[];
  send: (data: Record<string, unknown>) => void;
};
const child = `<!doctype html>
<html><body><h1>Widget protocol fixture</h1>
<button id="split">Open source</button><button id="preview">Close source</button>
<script>
  window.send = overrides => parent.postMessage({
    source: 'revogrid-demos',
    type: 'revogrid-demo-widget:resize',
    demo: 'core-60s',
    framework: 'ts',
    view: 'preview',
    height: 300,
    ...overrides
  }, '*');
  document.querySelector('#split').onclick = () => send({view:'split',height:720});
  document.querySelector('#preview').onclick = () => send({view:'preview',height:300});
</script></body></html>`;

test.beforeEach(async ({ page }) => {
  // Exercise an actual cross-origin WindowProxy; mock only its document.
  // Never send analytics, form submissions, or requests to real external sites.
  await page.route(/https?:\/\/[^/]+\//, async (route) => {
    const url = new URL(route.request().url());
    if (url.origin === origin || url.origin === foreignOrigin) {
      await route.fulfill({ contentType: 'text/html', body: child });
    } else if (['localhost', '127.0.0.1'].includes(url.hostname)) {
      await route.continue();
    } else {
      await route.abort();
    }
  });
});

for (const width of [1440, 390]) {
  test(`cross-origin demo resize and isolation at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/guide/');
    const iframe = page.locator('iframe.demo-widget-frame').first();
    await expect(iframe).toHaveAttribute(
      'title',
      'RevoGrid getting started demo',
    );
    await iframe.scrollIntoViewIfNeeded();
    const frame = page.frameLocator('iframe.demo-widget-frame').first();
    await expect(
      frame.getByRole('heading', { name: 'Widget protocol fixture' }),
    ).toBeVisible();

    const height = () =>
      iframe.evaluate((el: HTMLIFrameElement) => el.style.height);
    // Wait until the specific real message reaches the parent. This avoids
    // accepting a false pass merely because postMessage delivery is asynchronous.
    await page.evaluate(() => {
      (window as unknown as ProtocolWindow).__widgetMessages = [];
      window.addEventListener('message', (event) => {
        if (event.data?.type === 'revogrid-demo-widget:resize') {
          (window as unknown as ProtocolWindow).__widgetMessages.push({
            height: event.data.height,
            nonce: event.data.nonce,
            origin: event.origin,
          });
        }
      });
    });

    await frame.getByRole('button', { name: 'Open source' }).focus();
    await page.keyboard.press('Enter');
    await expect.poll(height).toBe('720px');
    await frame.getByRole('button', { name: 'Close source' }).focus();
    await page.keyboard.press('Enter');
    await expect.poll(height).toBe('300px');

    let messageCount = 0;
    async function send(overrides: Record<string, unknown>, expected: string) {
      const nonce = String(++messageCount);
      await frame
        .locator('body')
        .evaluate(
          (_, data) => (window as unknown as ProtocolWindow).send(data),
          {
            ...overrides,
            nonce,
          },
        );
      await page.waitForFunction(
        (id) =>
          (window as unknown as ProtocolWindow).__widgetMessages.some(
            (message) => message.nonce === id,
          ),
        nonce,
      );
      await page.evaluate(() => new Promise(requestAnimationFrame));
      expect.soft(await height()).toBe(expected);
    }

    await send({ framework: 'react', view: 'split', height: 720 }, '720px');
    await send({ height: 1500 }, '900px');
    await send({ height: 100 }, '240px');
    await send({ height: 300 }, '300px');
    for (const invalid of [
      { demo: 'different-demo', height: 850 },
      { framework: 'invalid-framework', height: 850 },
      { view: { unknown: true }, height: 850 },
      { height: -42 },
      { height: Infinity },
    ]) {
      await send(invalid, '300px');
      // Keep every rejection independently observable even on the old host.
      await send({ height: 300 }, '300px');
    }

    // Same expected origin, wrong source window.
    await page.evaluate((src) => {
      const sibling = document.createElement('iframe');
      sibling.id = 'widget-sibling';
      sibling.src = src;
      document.body.append(sibling);
    }, origin + '/demo.html?sibling=1');
    const sibling = page.frameLocator('#widget-sibling');
    await expect(sibling.getByRole('heading')).toBeVisible();
    await sibling.locator('body').evaluate(() =>
      (window as unknown as ProtocolWindow).send({
        height: 850,
        nonce: 'sibling',
      }),
    );
    await page.waitForFunction(() =>
      (window as unknown as ProtocolWindow).__widgetMessages.some(
        (message) => message.nonce === 'sibling',
      ),
    );
    await expect.poll(height).toBe('300px');

    // Same exact iframe window, now navigated to a foreign origin. The
    // browser creates a real cross-origin MessageEvent (not a synthetic one).
    const foreignUrl = foreignOrigin + '/demo.html';
    const navigation = page.waitForEvent(
      'framenavigated',
      (navigated) => navigated.url() === foreignUrl,
    );
    await iframe.evaluate((el: HTMLIFrameElement, src) => {
      el.src = src;
    }, foreignUrl);
    await navigation;
    await expect(frame.getByRole('heading')).toBeVisible();
    await frame.locator('body').evaluate(() =>
      (window as unknown as ProtocolWindow).send({
        height: 850,
        nonce: 'foreign',
      }),
    );
    await page.waitForFunction(() =>
      (window as unknown as ProtocolWindow).__widgetMessages.some(
        (message) =>
          message.nonce === 'foreign' &&
          message.origin === 'https://foreign-widget.example',
      ),
    );
    await page.evaluate(() => new Promise(requestAnimationFrame));
    expect(await height()).toBe('300px');
  });
}

test('widget initial size respects the declared minimum before any resize message', async ({
  page,
}) => {
  await page.goto('/guide/tree-data');
  const frame = page.locator('iframe.demo-widget-frame').first();
  await expect(frame).toHaveAttribute('title', 'RevoGrid Pro Tree Data demo');
  await frame.scrollIntoViewIfNeeded();
  await expect
    .poll(() => frame.evaluate((el: HTMLIFrameElement) => el.style.height))
    .toBe('620px');
});
