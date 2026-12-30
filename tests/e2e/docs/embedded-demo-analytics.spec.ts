import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const docs = 'https://rv-grid.com';
const portal = 'https://demo.rv-grid.com';
// The normal docs test uses a protocol peer, not the live portal. A release
// integration may optionally supply the compiled child helper for the same test.
const childHelper = process.env.QA_WIDGET_CHILD_SCRIPT;
type WidgetTestWindow = Window & {
  testConsent(): boolean | undefined;
  testSend(action: string): void;
  widgetMessageCount: number;
};

test('consent-gated embedded interactions and follow-on link intents are bounded and deduplicated', async ({
  page,
  context,
  baseURL,
}) => {
  // Block every destination except the local docs replay and two synthetic peers.
  await context.route('**/*', (route) => route.abort());
  await context.route(`${docs}/**`, async (route) => {
    const url = new URL(route.request().url());
    const response = await route.fetch({
      url: new URL(url.pathname + url.search, baseURL).href,
    });
    await route.fulfill({ response });
  });
  await context.route(`${portal}/**`, async (route) => {
    if (
      new URL(route.request().url()).pathname === '/__widget-helper.js' &&
      childHelper
    ) {
      return route.fulfill({
        contentType: 'application/javascript',
        body: await readFile(childHelper, 'utf8'),
      });
    }
    const handshake = childHelper
      ? `import { installWidgetAnalytics, isPreviewInteraction } from '/__widget-helper.js';
          const bridge=installWidgetAnalytics(window,()=>demo);
          document.querySelector('#grid').addEventListener('pointerdown', e => {
            if(isPreviewInteraction(e)) bridge.track('widget_preview_interaction',e);
          });
          document.querySelector('#source').addEventListener('click', e => bridge.track('widget_source_request',e));`
      : `let enabled=false;
          addEventListener('message',e=>{
            if(e.origin===DOCS && e.source===parent &&
              e.data?.type==='revogrid-demo-widget:analytics-consent' &&
              e.data?.demo===demo) enabled=e.data.enabled===true;
          });
          document.querySelector('#grid').addEventListener('pointerdown',e=>{
            if(enabled && e.isTrusted) send('widget_preview_interaction');
          });
          document.querySelector('#source').addEventListener('click',e=>{
            if(enabled && e.isTrusted) send('widget_source_request');
          });`;
    await route.fulfill({
      contentType: 'text/html',
      body: `<!doctype html><button id="grid">Interact with demo</button><button id="source">Open source</button>
<script type="module">
const DOCS='${docs}';
const demo=new URLSearchParams(location.search).get('demo') || 'core-60s';
const send=action=>parent.postMessage({source:'revogrid-demos',type:'revogrid-demo-widget:analytics-action',demo,action},DOCS);
window.testSend=send;
let observedConsent;
addEventListener('message',e=>{
 if(e.origin===DOCS && e.source===parent && e.data?.type==='revogrid-demo-widget:analytics-consent')
   observedConsent=e.data.enabled;
});
window.testConsent=()=>observedConsent;
${handshake}
parent.postMessage({source:'revogrid-demos',type:'revogrid-demo-widget:resize',demo,framework:'ts',view:'preview',height:300},'*');
</script>`,
    });
  });
  await context.route('https://other.invalid/**', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: `<!doctype html><button id="spoof">Spoof</button><script>document.getElementById('spoof').addEventListener('click',()=>parent.postMessage({source:'revogrid-demos',type:'revogrid-demo-widget:analytics-action',demo:'core-60s',action:'widget_preview_interaction'},'https://rv-grid.com'))</script>`,
    }),
  );
  await page.goto(`${docs}/guide/`);
  const embedded = page.locator('iframe.demo-widget-frame').first();
  const widget = page.frameLocator('iframe.demo-widget-frame').first();
  await embedded.scrollIntoViewIfNeeded();
  await expect(widget.getByText('Interact with demo')).toBeVisible();
  const child = () =>
    embedded.elementHandle().then((handle) => handle!.contentFrame());
  await page.evaluate(() => {
    const host = window as WidgetTestWindow;
    host.widgetMessageCount = 0;
    window.addEventListener('message', (event) => {
      if (event.data?.type === 'revogrid-demo-widget:analytics-action')
        host.widgetMessageCount++;
    });
  });
  const messageCount = () =>
    page.evaluate(() => (window as WidgetTestWindow).widgetMessageCount);
  const actions = () =>
    page.evaluate(() =>
      (
        (window as Window & { dataLayer?: Record<string, unknown>[] })
          .dataLayer ?? []
      ).filter(
        (event) =>
          event.event === 'demo_action' &&
          event.placement === 'embedded_widget',
      ),
    );

  // Resize, hydration, and denied-consent actions are not analytics events.
  await widget.getByText('Interact with demo').click();
  expect(await actions()).toEqual([]);
  await page.evaluate(() => {
    for (const [label, href] of [
      ['Widget test docs', '/guide/tree-data'],
      ['Widget test trial', '/trial'],
      ['Widget test pricing', '/pricing'],
    ]) {
      const link = document.createElement('a');
      link.textContent = label;
      link.href = href;
      link.target = '_blank';
      document.querySelector('main')?.prepend(link);
    }
    const blocked = document.createElement('a');
    blocked.href = '/trial';
    blocked.target = '_blank';
    blocked.textContent = 'Blocked trial';
    blocked.setAttribute('aria-disabled', 'true');
    blocked.addEventListener('click', (e) => e.preventDefault());
    document.querySelector('main')?.prepend(blocked);
  });
  const clickLink = async (label: string) => {
    const popupPromise = page.waitForEvent('popup');
    await page.getByRole('link', { name: label, exact: true }).click();
    const popup = await popupPromise;
    await popup.waitForLoadState('domcontentloaded');
    await popup.close();
  };
  await context.addCookies([
    {
      name: 'cookieyes-consent',
      value: 'analytics:yes',
      domain: 'rv-grid.com',
      path: '/',
    },
  ]);
  await page.evaluate(() =>
    document.dispatchEvent(new Event('cookieyes_consent_update')),
  );
  await expect
    .poll(async () =>
      (await child())!.evaluate(() =>
        (window as WidgetTestWindow).testConsent(),
      ),
    )
    .toBe(true);
  await clickLink('Widget test docs');
  expect(await actions()).toEqual([]); // no preceding accepted engagement

  // A same WindowProxy after the child navigates is not enough: origin changes.
  const originalSrc = await embedded.getAttribute('src');
  await (await child())!.evaluate(() => {
    location.href = 'https://other.invalid/';
  });
  const beforeWrongOrigin = await messageCount();
  await widget.getByText('Spoof', { exact: true }).click();
  await expect.poll(messageCount).toBe(beforeWrongOrigin + 1);
  expect(await actions()).toEqual([]);
  await (await child())!.evaluate((src) => {
    location.href = src!;
  }, originalSrc);
  await expect(widget.getByText('Interact with demo')).toBeVisible();
  await expect
    .poll(async () =>
      (await child())!.evaluate(() =>
        (window as WidgetTestWindow).testConsent(),
      ),
    )
    .toBe(true);

  // A sibling of the same portal origin must not spoof the registered iframe.
  await page.evaluate((origin) => {
    const frame = document.createElement('iframe');
    frame.id = 'other-widget';
    frame.src = origin + '/?demo=core-60s';
    document.body.append(frame);
  }, portal);
  const sibling = page.frameLocator('#other-widget');
  await expect(sibling.getByText('Interact with demo')).toBeVisible();
  const siblingFrame = await (await page
    .locator('#other-widget')
    .elementHandle())!.contentFrame();
  const beforeSibling = await messageCount();
  await siblingFrame!.evaluate(() =>
    (window as WidgetTestWindow).testSend('widget_preview_interaction'),
  );
  await expect.poll(messageCount).toBe(beforeSibling + 1);
  expect(await actions()).toEqual([]);
  const beforeInvalid = await messageCount();
  await (await child())!.evaluate(() => {
    for (const data of [
      {
        source: 'revogrid-demos',
        type: 'revogrid-demo-widget:analytics-action',
        demo: 'other',
        action: 'widget_preview_interaction',
      },
      {
        source: 'revogrid-demos',
        type: 'revogrid-demo-widget:analytics-action',
        demo: 'core-60s',
        action: 'private-input',
      },
      {
        source: 'revogrid-demos',
        type: 'revogrid-demo-widget:analytics-action',
        demo: 'core-60s',
        action: 'widget_preview_interaction',
        row: 'private-value',
      },
    ])
      parent.postMessage(data, 'https://rv-grid.com');
  });
  await expect.poll(messageCount).toBe(beforeInvalid + 3);
  expect(await actions()).toEqual([]);

  await widget.getByText('Interact with demo').click();
  await expect
    .poll(async () => (await actions()).map((e) => e.action_id))
    .toEqual(['widget_preview_interaction']);
  await widget.getByText('Interact with demo').click();
  await (await child())!.evaluate(() =>
    (window as WidgetTestWindow).testSend('widget_preview_interaction'),
  );
  await widget.getByText('Open source').click();
  await widget.getByText('Open source').click();
  await expect
    .poll(async () => (await actions()).map((e) => e.action_id))
    .toEqual(['widget_preview_interaction', 'widget_source_request']);
  await page.getByText('Blocked trial', { exact: true }).click({ force: true });
  await clickLink('Widget test docs');
  await clickLink('Widget test docs');
  await clickLink('Widget test trial');
  await clickLink('Widget test pricing');

  const expected = [
    'widget_preview_interaction',
    'widget_source_request',
    'widget_docs_click',
    'widget_trial_click',
    'widget_pricing_click',
  ];
  await expect
    .poll(async () => (await actions()).map((e) => e.action_id))
    .toEqual(expected);
  for (const event of await actions()) {
    expect(event).toEqual({
      event: 'demo_action',
      demo_id: 'core-60s',
      placement: 'embedded_widget',
      action_id: event.action_id,
    });
  }
  await context.addCookies([
    {
      name: 'cookieyes-consent',
      value: 'analytics:no',
      domain: 'rv-grid.com',
      path: '/',
    },
  ]);
  // The shared cookie can also be withdrawn in another tab, without an
  // event in this document. A received action must fail closed *and* revoke
  // the grant in the child rather than leaving its bridge enabled.
  const beforeSilentRevocation = await messageCount();
  await (await child())!.evaluate(() =>
    (window as WidgetTestWindow).testSend('widget_source_request'),
  );
  await expect.poll(messageCount).toBe(beforeSilentRevocation + 1);
  await expect
    .poll(async () =>
      (await child())!.evaluate(() =>
        (window as WidgetTestWindow).testConsent(),
      ),
    )
    .toBe(false);
  expect((await actions()).map((e) => e.action_id)).toEqual(expected);

  // A normal consent change must still reach a mounted child, regardless of
  // whether the last grant was rescinded by an observed cookie change.
  await context.addCookies([
    {
      name: 'cookieyes-consent',
      value: 'analytics:yes',
      domain: 'rv-grid.com',
      path: '/',
    },
  ]);
  await page.evaluate(() =>
    document.dispatchEvent(new Event('cookieyes_consent_update')),
  );
  await expect
    .poll(async () =>
      (await child())!.evaluate(() =>
        (window as WidgetTestWindow).testConsent(),
      ),
    )
    .toBe(true);
  await context.addCookies([
    {
      name: 'cookieyes-consent',
      value: 'analytics:no',
      domain: 'rv-grid.com',
      path: '/',
    },
  ]);
  await page.evaluate(() =>
    document.dispatchEvent(new Event('cookieyes_consent_update')),
  );
  await expect
    .poll(async () =>
      (await child())!.evaluate(() =>
        (window as WidgetTestWindow).testConsent(),
      ),
    )
    .toBe(false);
  const beforeRevoked = await messageCount();
  await (await child())!.evaluate(() =>
    (window as WidgetTestWindow).testSend('widget_source_request'),
  );
  await expect.poll(messageCount).toBe(beforeRevoked + 1);
  await clickLink('Widget test trial');
  expect((await actions()).map((e) => e.action_id)).toEqual(expected);

  // Ordinary VitePress SPA links use preventDefault at window capture.
  // The trusted activation must still count before the route unmounts the frame.
  await context.addCookies([
    {
      name: 'cookieyes-consent',
      value: 'analytics:yes',
      domain: 'rv-grid.com',
      path: '/',
    },
  ]);
  await page.goto(`${docs}/guide/`);
  await embedded.scrollIntoViewIfNeeded();
  await expect(widget.getByText('Interact with demo')).toBeVisible();
  await expect
    .poll(async () =>
      (await child())!.evaluate(() =>
        (window as WidgetTestWindow).testConsent(),
      ),
    )
    .toBe(true);
  await widget.getByText('Interact with demo').click();
  await expect
    .poll(async () => (await actions()).map((e) => e.action_id))
    .toEqual(['widget_preview_interaction']);
  await page.evaluate(() => {
    const link = document.createElement('a');
    link.href = '/pricing';
    link.textContent = 'Widget same-tab pricing';
    document.querySelector('main')?.prepend(link);
  });
  await page.getByText('Widget same-tab pricing', { exact: true }).click();
  await expect(page).toHaveURL(`${docs}/pricing`);
  await expect
    .poll(async () => (await actions()).map((e) => e.action_id))
    .toEqual(['widget_preview_interaction', 'widget_pricing_click']);

  await page.goto(`${docs}/guide/`);
  await embedded.scrollIntoViewIfNeeded();
  await expect(widget.getByText('Interact with demo')).toBeVisible();
  await expect
    .poll(async () =>
      (await child())!.evaluate(() =>
        (window as WidgetTestWindow).testConsent(),
      ),
    )
    .toBe(true);
  await widget.getByText('Interact with demo').click();
  await expect
    .poll(async () => (await actions()).map((e) => e.action_id))
    .toEqual(['widget_preview_interaction']);
  await page.evaluate(() => {
    const link = document.createElement('a');
    link.href = '/trial';
    link.textContent = 'Widget keyboard trial';
    document.querySelector('main')?.prepend(link);
  });
  await page.getByText('Widget keyboard trial', { exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(`${docs}/trial`);
  await expect
    .poll(async () => (await actions()).map((e) => e.action_id))
    .toEqual(['widget_preview_interaction', 'widget_trial_click']);
});
