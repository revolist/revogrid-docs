import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { chromium, webkit } from 'playwright';
import { build, preview } from 'vite';

// Synthetic Auth and PostgREST HTTP responses only; all other origins are blocked.
// schema.test.mjs independently executes the real PostgreSQL policy/constraint SQL.
const api = 'https://demo-test.supabase.invalid';
const ownerA = '00000000-0000-4000-8000-000000000001';
const ownerB = '00000000-0000-4000-8000-000000000002';
const id = (n) => `10000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const emailA = 'first@example.invalid';
const emailB = 'second@example.invalid';
const user = (owner) => ({
  id: owner,
  email: owner === ownerA ? emailA : emailB,
  aud: 'authenticated',
  role: 'authenticated',
  app_metadata: {},
  user_metadata: {},
  created_at: '2026-01-01T00:00:00Z',
});
function token(owner) {
  const encode = (value) =>
    Buffer.from(JSON.stringify(value)).toString('base64url');
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({
    sub: owner,
    role: 'authenticated',
    aud: 'authenticated',
    exp: Math.floor(Date.now() / 1000) + 3600,
  })}.mock`;
}
const headers = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET,POST,PATCH,DELETE,OPTIONS',
  'access-control-allow-headers': '*',
  'access-control-expose-headers': 'Content-Range',
};
function seed(owner, n, prefix, start) {
  return Array.from({ length: n }, (_, i) => ({
    id: id(start + i),
    owner_id: owner,
    title: `${prefix} ${String(i + 1).padStart(2, '0')}`,
    status: i % 3 === 0 ? 'done' : 'todo',
    priority: (i % 3) + 1,
    due_date: `2027-01-${String((i % 28) + 1).padStart(2, '0')}`,
  }));
}
async function installMock(page, origin) {
  let rows = [
    ...seed(ownerA, 26, 'Task', 100),
    ...seed(ownerB, 3, 'Private second', 200),
  ];
  let next = 1000;
  let failWrite = '';
  let failLookup = false;
  const logs = [];
  const outsiders = [];
  const unexpected = [];
  const respond = (route, status, body, more = {}) =>
    route.fulfill({
      status,
      headers: { ...headers, 'content-type': 'application/json', ...more },
      body: body === undefined ? '' : JSON.stringify(body),
    });
  await page.route('**/*', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const method = req.method();
    if (url.origin === origin) return route.continue();
    if (url.origin !== api) {
      outsiders.push(url.origin);
      return route.abort();
    }
    if (method === 'OPTIONS') return respond(route, 204);
    const body = req.postDataJSON();
    let owner;
    try {
      owner = JSON.parse(
        Buffer.from(req.headers().authorization.split('.')[1], 'base64url'),
      ).sub;
    } catch {
      /* missing/malformed credentials intentionally have no owner */
    }
    if (url.pathname === '/auth/v1/token' && method === 'POST') {
      const authenticated =
        body.email === emailA ? ownerA : body.email === emailB ? ownerB : null;
      if (!authenticated)
        return respond(route, 400, { message: 'Unknown test account' });
      return respond(route, 200, {
        access_token: token(authenticated),
        refresh_token: `mock-refresh-${authenticated}`,
        expires_in: 3600,
        token_type: 'bearer',
        user: user(authenticated),
      });
    }
    if (url.pathname === '/auth/v1/logout') return respond(route, 204);
    if (url.pathname === '/auth/v1/user' && owner)
      return respond(route, 200, user(owner));
    if (url.pathname !== '/rest/v1/tasks') {
      unexpected.push(`${method} ${url.pathname}`);
      return respond(route, 404, { message: 'Unexpected mock route' });
    }
    const query = Object.fromEntries(url.searchParams);
    logs.push({ method, owner, query, body });
    if (![ownerA, ownerB].includes(owner))
      return respond(route, 401, { message: 'Not signed in' });
    let selected = rows.filter((row) => row.owner_id === owner);
    const filters = [...url.searchParams].filter(([key]) =>
      ['id', 'status', 'priority', 'title', 'due_date'].includes(key),
    );
    if (query.and) {
      const match = /^\((id|priority|status|title)\.(eq|neq)\.([^,()]+)\)$/.exec(
        query.and,
      );
      if (!match) unexpected.push(`unsupported AND filter ${query.and}`);
      else filters.push([match[1], `${match[2]}.${match[3]}`]);
    }
    for (const [key, value] of filters) {
      const [op, ...rest] = value.split('.');
      const raw = rest.join('.');
      const comparable = raw.startsWith('"') ? JSON.parse(raw) : raw;
      if (op === 'eq')
        selected = selected.filter((r) => String(r[key]) === comparable);
      else if (op === 'neq')
        selected = selected.filter((r) => String(r[key]) !== comparable);
      else unexpected.push(`unsupported filter ${key}.${op}`);
    }
    if (method === 'GET') {
      if (failLookup && query.and?.startsWith('(title.eq.')) {
        failLookup = false;
        return respond(route, 503, { message: 'Lookup unavailable' });
      }
      for (const order of (query.order ?? '')
        .split(',')
        .filter(Boolean)
        .reverse()) {
        const [key, direction] = order.split('.');
        selected.sort(
          (a, b) =>
            (a[key] > b[key] ? 1 : a[key] < b[key] ? -1 : 0) *
            (direction === 'desc' ? -1 : 1),
        );
      }
      const total = selected.length;
      const offset = Number(query.offset ?? 0),
        limit = Number(query.limit ?? 100);
      selected = selected.slice(offset, offset + limit);
      return respond(route, 200, selected, {
        'content-range': `${selected.length ? `${offset}-${offset + selected.length - 1}` : '*'}/${total}`,
      });
    }
    if (method !== 'POST' && !query.id && !query.and?.includes('id.eq.'))
      return respond(route, 400, { message: 'Mock refuses unscoped mutation' });
    if (failWrite === 'reject') {
      failWrite = '';
      return respond(route, 400, { message: 'Invalid input', code: '23514' });
    }
    if (failWrite === 'before') {
      failWrite = '';
      return respond(route, 503, { message: 'Write response unavailable' });
    }
    const mutation =
      method === 'POST'
        ? [
            {
              id: id(next++),
              owner_id: owner,
              status: 'todo',
              priority: 2,
              due_date: null,
              ...body,
            },
          ]
        : selected.map((r) => ({ ...r, ...body }));
    if (method === 'POST') rows.push(...mutation);
    else if (method === 'PATCH')
      rows = rows.map((r) => mutation.find((m) => m.id === r.id) ?? r);
    else if (method === 'DELETE')
      rows = rows.filter((r) => !selected.some((s) => s.id === r.id));
    else unexpected.push(`unsupported method ${method}`);
    // Deliberately commit and lose the response. A repeat POST would duplicate it.
    if (failWrite === 'after') {
      failWrite = '';
      return respond(route, 503, { message: 'Lost write response' });
    }
    return respond(
      route,
      method === 'POST' ? 201 : 200,
      method === 'DELETE' ? selected : mutation,
    );
  });
  return {
    logs,
    outsiders,
    unexpected,
    get rows() {
      return rows;
    },
    failWrite(value) {
      failWrite = value;
    },
    failLookup() {
      failLookup = true;
    },
  };
}
async function waitFor(check) {
  const end = Date.now() + 15_000;
  while (Date.now() < end) {
    if (await check()) return;
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  assert.fail('Timed out waiting for exact state');
}
async function signIn(page, email) {
  await page.getByLabel('Email', { exact: true }).fill(email);
  await page.getByLabel('Password', { exact: true }).fill('mockPassword123');
  await page.getByRole('button', { name: 'Sign in' }).click();
}
async function scenario(browser, origin) {
  const context = await browser.newContext({
    viewport: { width: 1200, height: 950 },
  });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const mock = await installMock(page, origin);
    await page.goto(origin);
    await signIn(page, emailA);
    const grid = page.locator('revo-grid');
    const current = () => grid.evaluate((el) => el.getSource());
    await grid.getByText('Task 01', { exact: true }).waitFor();
    await waitFor(async () => (await current()).length === 25);
    assert((await current()).every((r) => r.owner_id === ownerA));
    await grid.getByText('›', { exact: true }).click();
    await grid.getByText('Task 26', { exact: true }).waitFor();
    await waitFor(
      async () =>
        (await current()).length === 1 && (await current())[0].id === id(125),
    );
    assert(
      mock.logs.some((r) => r.query.offset === '25' && r.query.limit === '25'),
    );
    await grid.getByText('‹', { exact: true }).click();
    await waitFor(async () => (await current()).length === 25);
    const changeView = async (label, length, predicate) => {
      await page.getByRole('combobox', { name: 'View', exact: true }).click();
      await page.getByRole('option', { name: label, exact: true }).click();
      await waitFor(async () => {
        const rows = await current();
        return rows.length === length && rows.every(predicate);
      });
    };
    await changeView('High priority', 9, (r) => r.priority === 1);
    assert(
      mock.logs.some(
        (r) => r.query.and === '(priority.eq.1)' && r.query.offset === '0',
      ),
    );
    await changeView('Active tasks', 17, (r) => r.status !== 'done');
    assert(mock.logs.some((r) => r.query.and === '(status.neq."done")'));
    await changeView('All tasks', 25, (r) => r.owner_id === ownerA);

    const titleHeader = grid
      .locator('[role=columnheader]')
      .filter({ hasText: /^Task$/ });
    await titleHeader.click();
    await waitFor(() =>
      mock.logs.some((r) => r.query.order === 'title.asc,id.asc'),
    );
    await titleHeader.click();
    await waitFor(async () => (await current())[0]?.id === id(125));
    assert(mock.logs.some((r) => r.query.order === 'title.desc,id.asc'));
    const task26 = grid.getByRole('gridcell', { name: 'Task 26', exact: true });
    await task26.dblclick();
    const editor = grid.locator('revogr-edit input');
    await editor.waitFor();
    assert.equal(await editor.inputValue(), 'Task 26');
    await editor.fill('Zeta edited');
    await editor.press('Enter');
    await waitFor(
      () => mock.rows.find((r) => r.id === id(125)).title === 'Zeta edited',
    );
    await grid.getByText('Zeta edited', { exact: true }).waitFor();
    assert(
      mock.logs.some(
        (r) =>
          r.method === 'PATCH' &&
          r.query.and === `(id.eq."${id(125)}")` &&
          r.body.title === 'Zeta edited',
      ),
    );
    assert.equal(mock.rows.find((r) => r.id === id(124)).title, 'Task 25');

    const newTask = async (title) => {
      await page.getByRole('button', { name: 'New task' }).click();
      await page
        .locator('#record-form')
        .getByLabel('Task', { exact: true })
        .fill(title);
    };
    const save = page.getByRole('button', { name: 'Save task' });
    await newTask('Zzz rejected then accepted');
    mock.failWrite('reject');
    await save.click();
    await page.getByText('Invalid input', { exact: true }).waitFor();
    assert(await save.isEnabled());
    assert.equal(
      mock.rows.filter((r) => r.title === 'Zzz rejected then accepted').length,
      0,
    );
    await save.click();
    await page.locator('#record').waitFor({ state: 'hidden' });
    assert.equal(
      mock.rows.filter((r) => r.title === 'Zzz rejected then accepted').length,
      1,
    );
    await waitFor(async () =>
      (await current()).some((r) => r.title === 'Zzz rejected then accepted'),
    );

    await newTask('Zzzz lost response');
    mock.failWrite('after');
    await save.click();
    await waitFor(async () => {
      const message = await page.locator('#record-message').innerText();
      return message !== '' && !message.includes('Saving');
    });
    assert.match(
      await page.locator('#record-message').innerText(),
      /Write outcome unknown\. Close this form/,
    );
    assert(
      await save.isDisabled(),
      'unknown write must not permit blind retry',
    );
    assert(await page.getByRole('button', { name: 'Cancel' }).isEnabled());
    const posts = mock.logs.filter((r) => r.method === 'POST').length;
    await page.locator('#record-form').evaluate((form) => form.requestSubmit());
    assert.equal(mock.logs.filter((r) => r.method === 'POST').length, posts);
    assert.equal(
      mock.rows.filter((r) => r.title === 'Zzzz lost response').length,
      1,
    );
    await page.getByRole('button', { name: 'Cancel' }).click();
    await page.getByText(/Write outcome unknown\. Refresh/).waitFor();
    assert(
      await page.getByRole('button', { name: 'New task' }).isDisabled(),
      'unknown create must survive closing the record form',
    );
    mock.failLookup();
    await page.getByRole('button', { name: 'Refresh' }).click();
    await page.getByText('Lookup unavailable', { exact: true }).waitFor();
    assert(await page.getByRole('button', { name: 'New task' }).isDisabled());
    // The committed candidate is excluded by this preset; search the table, not the page.
    await changeView('High priority', 9, (r) => r.priority === 1);
    assert(!(await current()).some((r) => r.title === 'Zzzz lost response'));
    await page.getByRole('button', { name: 'Refresh' }).click();
    await page.getByText(/Found 1 task\(s\) with this title across all views/).waitFor();
    assert(mock.logs.some(r => r.method === 'GET' && r.query.and === '(title.eq."Zzzz lost response")' && r.query.limit === '1'));
    page.once('dialog', (dialog) => dialog.dismiss());
    await page.getByRole('button', { name: 'New task' }).click();
    assert.equal(await page.locator('#record').isVisible(), false);
    assert.equal(mock.logs.filter(r => r.method === 'POST').length, posts);
    await page.getByRole('button', { name: 'Inspect possible task' }).click();
    await page
      .locator('#record-form')
      .getByLabel('Task', { exact: true })
      .waitFor();
    await waitFor(
      async () =>
        (await page
          .locator('#record-form')
          .getByLabel('Task', { exact: true })
          .inputValue()) === 'Zzzz lost response',
    );
    const lostId = mock.rows.find((r) => r.title === 'Zzzz lost response').id;
    page.once('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    await page.locator('#record').waitFor({ state: 'hidden' });
    assert.equal(
      mock.rows.find((r) => r.id === lostId),
      undefined,
    );
    assert(
      mock.logs.some(
        (r) => r.method === 'DELETE' && r.query.and === `(id.eq."${lostId}")`,
      ),
    );
    await waitFor(async () => !(await current()).some((r) => r.id === lostId));

    // A lack of matches is not proof of failure; explicitly resolve before any new insert.
    page.once('dialog', (dialog) => dialog.accept());
    await newTask('Zzzzz no commit');
    mock.failWrite('before');
    await save.click();
    await page.getByText(/Write outcome unknown\. Close this form/).waitFor();
    await page.getByRole('button', { name: 'Cancel' }).click();
    assert.equal(mock.rows.filter(r => r.title === 'Zzzzz no commit').length, 0);
    assert(await page.getByRole('button', { name: 'New task' }).isDisabled());
    await page.getByRole('button', { name: 'Refresh' }).click();
    await page.getByText(/Found 0 task\(s\) with this title across all views/).waitFor();
    assert.equal(await page.getByRole('button', { name: 'Inspect possible task' }).isVisible(), false);
    page.once('dialog', (dialog) => dialog.accept());
    await newTask('Zzzzz no commit');
    await save.click();
    await page.locator('#record').waitFor({ state: 'hidden' });
    assert.equal(mock.rows.filter(r => r.title === 'Zzzzz no commit').length, 1);

    // No ambiguous-create warning or candidate may leak to the next owner.
    await newTask('Owner A only reconciliation secret');
    mock.failWrite('after');
    await save.click();
    await page.getByText(/Write outcome unknown\. Close this form/).waitFor();
    await page.getByRole('button', { name: 'Cancel' }).click();
    assert(await page.getByRole('button', { name: 'New task' }).isDisabled());
    await page.getByRole('button', { name: 'Sign out' }).click();
    await page.getByRole('button', { name: 'Sign in' }).waitFor();
    assert.equal(await grid.count(), 0);
    await signIn(page, emailB);
    await grid.getByText('Private second 01', { exact: true }).waitFor();
    await waitFor(async () => (await current()).length === 3);
    assert((await current()).every((r) => r.owner_id === ownerB));
    assert.equal(await page.locator('#create-warning').innerText(), '');
    assert(await page.getByRole('button', { name: 'New task' }).isEnabled());
    assert.equal(await page.getByRole('button', { name: 'Inspect possible task' }).isVisible(), false);
    assert.deepEqual(
      mock.rows.filter((r) => r.owner_id === ownerB),
      seed(ownerB, 3, 'Private second', 200),
    );
    assert.deepEqual(mock.outsiders, []);
    assert.deepEqual(mock.unexpected, []);
    // WebKit can report this native ResizeObserver notification during layout/
    // pagination. Keep it visible rather than treating it as an app exception.
    const resizeNotifications = errors.filter(
      (entry) =>
        entry ===
        'ResizeObserver loop completed with undelivered notifications.',
    );
    if (resizeNotifications.length)
      console.warn(
        'Native ResizeObserver notifications:',
        resizeNotifications.length,
      );
    assert.deepEqual(
      errors.filter((entry) => !resizeNotifications.includes(entry)),
      [],
    );
  } finally {
    await context.close();
  }
}

const requested = process.env.QA_ENGINE ?? 'chromium';
for (const engine of requested.split(',')) {
  const browserType = { chromium, webkit }[engine];
  if (!browserType) throw new Error(`Unknown browser engine: ${engine}`);
  test(
    `remote tracker workflow (${engine})`,
    { timeout: 120_000 },
    async () => {
      const output = await mkdtemp(
        path.join(tmpdir(), 'revogrid-supabase-test-'),
      );
      let server;
      let browser;
      const previousEnv = Object.fromEntries(
        [
          'VITE_SUPABASE_URL',
          'VITE_SUPABASE_PUBLISHABLE_KEY',
          'VITE_SUPABASE_REALTIME',
        ].map((k) => [k, process.env[k]]),
      );
      try {
        // Do not leak or use developers' real .env.local project credentials.
        process.env.VITE_SUPABASE_URL = api;
        process.env.VITE_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_mock';
        process.env.VITE_SUPABASE_REALTIME = 'false';
        await build({
          build: { outDir: output, emptyOutDir: true },
          logLevel: 'error',
        });
        server = await preview({
          build: { outDir: output },
          preview: { host: '127.0.0.1', port: 0 },
          logLevel: 'error',
        });
        const address = server.httpServer.address();
        assert(address && typeof address !== 'string');
        const executablePath = process.env.QA_CHROMIUM_PATH;
        browser = await browserType.launch(
          engine === 'chromium' && executablePath
            ? { executablePath, args: ['--no-sandbox'] }
            : {},
        );
        await scenario(browser, `http://127.0.0.1:${address.port}`);
      } finally {
        await browser?.close();
        await new Promise((resolve) =>
          server ? server.httpServer.close(resolve) : resolve(),
        );
        await rm(output, { recursive: true, force: true });
        for (const [key, value] of Object.entries(previousEnv)) {
          if (value === undefined) delete process.env[key];
          else process.env[key] = value;
        }
      }
    },
  );
}
