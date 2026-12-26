/** Run from an installed docs checkout: node tests/fixtures/lead-attribution/smoke.mjs */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, webkit } from '@playwright/test';

const fixture = fileURLToPath(new URL('.', import.meta.url));
const vitepress = join(
  dirname(fileURLToPath(import.meta.resolve('vitepress/package.json'))),
  'bin/vitepress.js',
);
const built = spawnSync(process.execPath, [vitepress, 'build', fixture], {
  env: { ...process.env, VITE_API_URL: '/__inquiry_test__' },
  stdio: 'inherit',
});
assert.equal(built.status, 0, 'isolated production build failed');

const dist = resolve(fixture, '.vitepress/dist');
const docsRoot = resolve(fixture, '../../..');
const mime = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};
const server = createServer(async (req, res) => {
  try {
    assert.equal(req.method, 'GET', 'no real endpoint is served');
    const pathname = new URL(req.url, 'http://localhost').pathname;
    if (pathname === '/spinner-solid.svg') {
      res.setHeader('content-type', 'image/svg+xml');
      res.end(await readFile(join(docsRoot, 'public/spinner-solid.svg')));
      return;
    }
    let file = resolve(dist, '.' + pathname);
    assert(file === dist || file.startsWith(dist + sep));
    try {
      if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    } catch {
      file += '.html';
    }
    res.setHeader(
      'content-type',
      mime[extname(file)] || 'application/octet-stream',
    );
    res.end(await readFile(file));
  } catch {
    res.statusCode = 404;
    res.end('not found');
  }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const origin = `http://127.0.0.1:${server.address().port}`;
const engine = process.env.QA_ENGINE === 'webkit' ? webkit : chromium;
const browser = await engine.launch({
  headless: true,
  ...(process.env.CHROMIUM_PATH && engine === chromium
    ? { executablePath: process.env.CHROMIUM_PATH }
    : {}),
});
const consent = 'consent:yes,analytics:yes,advertisement:no';
const successEvents = (page, name) =>
  page.evaluate(
    (event) => (window.dataLayer || []).filter((item) => item.event === event),
    name,
  );

async function fixturePage(analytics = true, failures = 0, beforeResponse = () => {}) {
  const context = await browser.newContext();
  if (analytics)
    await context.addCookies([
      { name: 'cookieyes-consent', value: consent, url: origin },
    ]);
  const page = await context.newPage();
  const requests = [];
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    // Fail closed on all external URLs. Never send a real inquiry.
    if (url.origin !== origin) return route.abort();
    if (url.pathname !== '/__inquiry_test__') {
      if (route.request().method() !== 'GET') return route.abort();
      return route.continue();
    }
    assert.equal(route.request().method(), 'POST');
    requests.push(route.request().postDataJSON());
    await beforeResponse();
    const status = requests.length <= failures ? 503 : 200;
    return route.fulfill({
      status,
      contentType: 'application/json',
      body: '{}',
    });
  });
  return {
    context,
    page,
    requests,
    async finish() {
      assert.deepEqual(errors, [], 'unexpected browser page errors');
      await context.close();
    },
  };
}

async function fillContact(page) {
  await page.getByRole('button', { name: 'Contact Sales' }).click();
  const dialog = page.getByRole('dialog', {
    name: 'Contact the RevoGrid team',
  });
  await dialog.locator('#trialBusinessEmail').fill('synthetic@example.test');
  await dialog.locator('#trialFullName').fill('Synthetic Buyer');
  await dialog.locator('#trialCompanyName').fill('Example Inc');
  await dialog.locator('#trialApplicationInfo').fill('Need a data grid.');
  await dialog.locator('#trialConsent').check();
  return dialog;
}

function assertNoLeakedAcquisition(payload) {
  assert.doesNotMatch(
    JSON.stringify(payload.leadAttribution),
    /private|person_name|SECRET|example\.test|123\.456/,
  );
}

try {
  // Consented acquisition survives a later navigation, while a failed POST
  // never counts as success. Retry succeeds once; reopening is a new inquiry.
  {
    const { context, page, requests, finish } = await fixturePage(true, 1);
    await page.goto(
      origin +
        '/?utm_source=react_status&utm_medium=newsletter&utm_campaign=person_name&email=private',
    );
    await page.waitForFunction(() => sessionStorage.getItem('rg_acquisition'));
    await page.goto(
      origin + '/pricing?utm_source=google&utm_medium=cpc&token=SECRET#private',
    );
    let dialog = await fillContact(page);
    await dialog.getByRole('button', { name: 'Submit' }).click();
    await dialog.getByRole('alert').waitFor();
    assert.equal(requests.length, 1);
    assert.equal(
      (await successEvents(page, 'contact_request_form_submitted')).length,
      0,
    );
    await dialog.getByRole('button', { name: 'Submit' }).click();
    await dialog.getByRole('status').waitFor();
    assert.equal(requests.length, 2);
    assert.equal(
      (await successEvents(page, 'contact_request_form_submitted')).length,
      1,
    );
    for (const payload of requests) {
      assert.deepEqual(payload.leadAttribution, {
        inquiry_origin: 'contact-form',
        inquiry_page: '/pricing',
        attribution_status: 'captured',
        landing_page_group: 'home',
        acquisition_source: 'react-status',
        acquisition_medium: 'newsletter',
      });
      assertNoLeakedAcquisition(payload);
      assert.equal(payload.requestMessage, 'Need a data grid.');
      assert.equal(payload.message, payload.applicationInfo);
      assert.match(payload.message, /First recorded source: react-status/);
    }
    await dialog.getByRole('button', { name: 'Close contact form' }).click();
    dialog = await fillContact(page);
    await dialog.getByRole('button', { name: 'Submit' }).click();
    await dialog.getByRole('status').waitFor();
    assert.equal(requests.length, 3);
    const events = await successEvents(page, 'contact_request_form_submitted');
    assert.equal(
      events.length,
      2,
      'distinct accepted inquiries must not be deduped together',
    );
    assert.doesNotMatch(
      JSON.stringify(events),
      /Synthetic|example\.test|Need a data grid|react-status/,
    );
    await finish();
  }

  // A previously stored first-touch record may not be read after revocation.
  {
    const { context, page, requests, finish } = await fixturePage();
    await page.goto(origin + '/?utm_source=github&utm_medium=referral');
    await page.waitForFunction(() => sessionStorage.getItem('rg_acquisition'));
    await context.clearCookies();
    // Discarded consent must not touch the previous acquisition record.
    await page.addInitScript(() => {
      const original = Storage.prototype.getItem;
      window.leadReads = 0;
      Storage.prototype.getItem = function (key) {
        if (key === 'rg_acquisition') window.leadReads++;
        return original.call(this, key);
      };
    });
    await page.goto(origin + '/pricing?email=private');
    const dialog = await fillContact(page);
    await dialog.getByRole('button', { name: 'Submit' }).click();
    await dialog.getByRole('status').waitFor();
    assert.equal(requests.length, 1);
    assert.deepEqual(requests[0].leadAttribution, {
      inquiry_origin: 'contact-form',
      inquiry_page: '/pricing',
      attribution_status: 'not_consented',
    });
    assert.equal(
      (await successEvents(page, 'contact_request_form_submitted')).length,
      0,
    );
    assert.equal(await page.evaluate(() => window.leadReads), 0);
    await finish();
  }

  // Dormant but reusable tailored-package form: no current URL or raw
  // acquisition values in the email or structured context.
  {
    const { context, page, requests, finish } = await fixturePage();
    await page.goto(
      origin +
        '/pricing?utm_source=person_name&utm_medium=cpc&utm_campaign=SECRET&email=private#SECRET',
    );
    await page.getByRole('button', { name: 'Tell us what you need' }).click();
    let dialog = page.getByRole('dialog');
    await dialog.locator('#tailored-capability-advanced-editing').check();
    await dialog.getByRole('button', { name: /Continue/ }).click();
    await dialog
      .locator('#tailored-request-message')
      .fill('Need advanced editing for planning.');
    await dialog
      .locator('#tailored-request-email')
      .fill('synthetic@example.test');
    await dialog.getByRole('button', { name: 'Send request' }).click();
    await dialog.getByRole('status').waitFor();
    assert.equal(requests.length, 1);
    const payload = requests[0];
    assert.equal(payload.pageUrl, 'https://rv-grid.com/pricing');
    assert.deepEqual(payload.selectedCapabilities, ['advanced-editing']);
    assert.equal(payload.requestMessage, 'Need advanced editing for planning.');
    assert.equal(payload.leadAttribution.acquisition_source, 'other-tagged');
    assert.equal(payload.leadAttribution.acquisition_medium, 'paid-search');
    assertNoLeakedAcquisition(payload);
    assert.doesNotMatch(payload.message, /SECRET|private|person_name|\?utm/);
    const events = await successEvents(page, 'tailored_package_submitted');
    assert.equal(events.length, 1);
    assert.doesNotMatch(JSON.stringify(events), /example\.test|Need advanced/);
    await finish();
  }

  // Optional trial help still works without analytics consent or a name/company.
  {
    const { context, page, requests, finish } = await fixturePage(false);
    await page.goto(origin + '/trial?utm_source=github');
    await page.locator('#trialBusinessEmail').fill('synthetic@example.test');
    await page.locator('#trialConsent').check();
    await page.getByRole('button', { name: 'Contact Us' }).click();
    await page.locator('.form-success').waitFor();
    assert.equal(requests.length, 1);
    assert.equal(requests[0].requestType, 'trial');
    assert.deepEqual(requests[0].leadAttribution, {
      inquiry_origin: 'trial-contact-form',
      inquiry_page: '/trial',
      attribution_status: 'not_consented',
    });
    assert.equal((await successEvents(page, 'trial_contact_submit')).length, 0);
    await finish();
  }
  // Storage disabled is not a contact-form failure: current consented
  // acquisition remains a coarse category and no tracking ID is needed.
  {
    const { page, requests, finish } = await fixturePage(true);
    await page.addInitScript(() => {
      const get = Storage.prototype.getItem;
      const set = Storage.prototype.setItem;
      Storage.prototype.getItem = function (key) {
        if (key === 'rg_acquisition') throw new Error('disabled');
        return get.call(this, key);
      };
      Storage.prototype.setItem = function (key, value) {
        if (key === 'rg_acquisition') throw new Error('disabled');
        return set.call(this, key, value);
      };
    });
    await page.goto(
      origin + '/pricing?utm_source=github&utm_medium=referral&token=SECRET',
    );
    const dialog = await fillContact(page);
    await dialog.getByRole('button', { name: 'Submit' }).click();
    await dialog.getByRole('status').waitFor();
    assert.equal(requests.length, 1);
    assert.equal(requests[0].leadAttribution.acquisition_source, 'github');
    assert.equal(requests[0].leadAttribution.landing_page_group, 'pricing');
    assertNoLeakedAcquisition(requests[0]);
    await finish();
  }
  // A denied cookie getter must fail closed, not block a customer inquiry.
  {
    const { page, requests, finish } = await fixturePage(true);
    await page.addInitScript(() => {
      Object.defineProperty(document, 'cookie', {
        get() { throw new DOMException('Cookie access denied', 'SecurityError'); },
      });
    });
    await page.goto(origin + '/pricing?utm_source=github');
    const dialog = await fillContact(page);
    await dialog.getByRole('button', { name: 'Submit' }).click();
    await dialog.getByRole('status').waitFor();
    assert.equal(requests.length, 1);
    assert.deepEqual(requests[0].leadAttribution, {
      inquiry_origin: 'contact-form',
      inquiry_page: '/pricing',
      attribution_status: 'not_consented',
    });
    assert.equal((await successEvents(page, 'contact_request_form_submitted')).length, 0);
    await finish();
  }
  // Pending inquiries cannot be reopened as a second submission until the
  // first response settles. Escape/backdrop/close must obey the same guard.
  for (const tailored of [false, true]) {
    let releaseResponse;
    const pending = new Promise((resolve) => { releaseResponse = resolve; });
    const { page, requests, finish } = await fixturePage(true, 0, () => pending);
    try {
      await page.goto(origin + '/pricing');
      let dialog;
      if (tailored) {
        await page.getByRole('button', { name: 'Tell us what you need' }).click();
        dialog = page.getByRole('dialog');
        await dialog.locator('#tailored-capability-advanced-editing').check();
        await dialog.getByRole('button', { name: /Continue/ }).click();
        await dialog.locator('#tailored-request-message').fill('Need advanced editing.');
        await dialog.locator('#tailored-request-email').fill('synthetic@example.test');
        await dialog.getByRole('button', { name: 'Send request' }).click();
      } else {
        dialog = await fillContact(page);
        await dialog.getByRole('button', { name: 'Submit' }).click();
      }
      await page.waitForFunction(() => document.querySelector('.modal-dialog-content button[type=submit]:disabled'));
      await page.keyboard.press('Escape');
      assert.equal(await dialog.count(), 1, 'pending inquiry must not disappear on Escape');
      assert.equal(await dialog.locator('.modal-dialog-close').isDisabled(), true);
      await page.locator('.modal-dialog-backdrop').click({ position: { x: 1, y: 1 } });
      assert.equal(await dialog.count(), 1, 'pending inquiry must not disappear on backdrop');
      releaseResponse();
      await dialog.getByRole('status').waitFor();
      assert.equal(requests.length, 1);
      await page.keyboard.press('Tab');
      assert.equal(
        await dialog.evaluate((element) => element.contains(document.activeElement)),
        true,
        'keyboard focus remains trapped after submission',
      );
      assert.equal(await dialog.locator('.modal-dialog-close').isEnabled(), true);
    } finally {
      releaseResponse();
      await finish();
    }
  }
  // Simulate the real 30s abort timer without waiting 30s or sending a lead.
  // The held POST may have reached the endpoint: report ambiguity, do not
  // count a late response as success, reenable close and restore trigger focus.
  for (const tailored of [false, true]) {
    let releaseResponse;
    const pending = new Promise((resolve) => { releaseResponse = resolve; });
    const { page, requests, finish } = await fixturePage(true, 0, () => pending);
    try {
      await page.addInitScript(() => {
        const original = window.setTimeout;
        window.setTimeout = (handler, delay, ...args) =>
          original(handler, delay === 30000 ? 600 : delay, ...args);
      });
      await page.goto(origin + '/pricing');
      const trigger = page.getByRole('button', {
        name: tailored ? 'Tell us what you need' : 'Contact Sales',
      });
      await trigger.focus();
      let dialog;
      if (tailored) {
        await trigger.click();
        dialog = page.getByRole('dialog');
        await dialog.locator('#tailored-capability-advanced-editing').check();
        await dialog.getByRole('button', { name: /Continue/ }).click();
        await dialog.locator('#tailored-request-message').fill('Need advanced editing.');
        await dialog.locator('#tailored-request-email').fill('synthetic@example.test');
        await dialog.getByRole('button', { name: 'Send request' }).click();
      } else {
        dialog = await fillContact(page);
        await dialog.getByRole('button', { name: 'Submit' }).click();
      }
      await dialog.getByRole('alert').waitFor();
      assert.match(await dialog.getByRole('alert').textContent(), /Retrying may send it twice/);
      assert.equal(requests.length, 1);
      const event = tailored ? 'tailored_package_submitted' : 'contact_request_form_submitted';
      assert.equal((await successEvents(page, event)).length, 0);
      assert.equal(await dialog.locator('.modal-dialog-close').isEnabled(), true);
      await page.keyboard.press('Escape');
      assert.equal(await dialog.count(), 0);
      assert.equal(await trigger.evaluate((element) => element === document.activeElement), true);
      releaseResponse();
      assert.equal((await successEvents(page, event)).length, 0);
    } finally {
      releaseResponse();
      await finish();
    }
  }
  console.log(
    `10/10 synthetic form workflows passed in ${engine.name()} ${browser.version()}`,
  );
} finally {
  await browser.close();
  await new Promise((ok) => server.close(ok));
}
