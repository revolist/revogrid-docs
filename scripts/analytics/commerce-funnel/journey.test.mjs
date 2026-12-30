import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { analyzeJourney } from './journey.mjs';

const hash = (value) => createHash('sha256').update(value).digest('hex');
const config = {
  start: '2026-10-01',
  end: '2026-11-30',
  scanFrom: '2026-08-31',
  scanThrough: '2026-12-22',
};
const event = (
  stage, browser, day, second = 0, { session = 'one', transaction, consent = 'Yes' } = {},
) => ({
  stage,
  event_date: day,
  event_timestamp: String((Date.parse(day) + second * 1000) * 1000),
  analytics_storage: consent,
  browser_key: browser ? hash(browser) : null,
  session_key: browser && session ? hash(browser + ':' + session) : null,
  transaction_key: transaction ? hash(transaction) : null,
});
const purchase = (browser, day, second, transaction, opts = {}) =>
  event('purchase', browser, day, second, { ...opts, transaction });
const run = (rows, overrides) => analyzeJourney(rows, { ...config, ...overrides });

test('counts full, skipped, and checkout-only paths without duplicates', () => {
  const d = '2026-10-15';
  const full = ['demo', 'pricing', 'trial', 'checkout'].map((s, i) => event(s, 'a', d, i));
  const result = run([
    purchase('a', d, 4, 'tx-a'),
    ...full.reverse(),
    purchase('a', d, 5, 'tx-a'),
    event('demo', 'b', d, 0),
    event('demo', 'b', d, 1),
    event('checkout', 'b', d, 2),
    purchase('b', d, 3, 'tx-b'),
    event('pricing', 'c', d),
    purchase('d', d, 0, 'tx-d'),
  ]);
  assert.equal(result.cohort.browsers, 4);
  assert.equal(result.cohort.converted, 3);
  assert.equal(result.cohort.prospectBrowsers, 3);
  assert.equal(result.cohort.prospectConverted, 2);
  assert.deepEqual(result.cohort.paths, {
    'demo > pricing > trial > checkout > purchase': 1,
    'demo > checkout > purchase': 1,
    pricing: 1,
    purchase: 1,
  });
  assert.equal(result.transactions.uniqueLinkedPurchases, 3);
  assert.equal(result.transactions.paths['no observed prior touch > purchase'], 1);
  assert.equal(result.quality.duplicateRowsInPeriod, 1);
});

test('preserves actual backtracking and leaves equal timestamp order unknown', () => {
  const d = '2026-10-02';
  const result = run([
    event('trial', 'a', d, 0),
    event('pricing', 'a', d, 0),
    event('demo', 'a', d, 1),
    event('trial', 'a', d, 2),
    event('checkout', 'a', d, 3),
    purchase('a', d, 3, 'tx'),
  ]);
  assert.equal(result.cohort.paths['[pricing+trial] > demo > trial > [checkout+purchase]'], 1);
  assert.equal(result.transactions.paths['[pricing+trial] > demo > trial > purchase'], 1);
  assert.equal(result.transactions.simultaneousOtherStage, 1);
  assert.equal(result.cohort.byEntry['[pricing+trial]'].converted, 1);
});

test('separates same-session and repeat-visitor paths; never joins two browsers', () => {
  const d = '2026-10-09';
  const result = run([
    event('demo', 'a', d, 0, { session: 'old' }),
    event('trial', 'b', d, 1, { session: 'new' }),
    event('checkout', 'a', d, 2, { session: 'new' }),
    purchase('a', d, 3, 'tx', { session: 'new' }),
    purchase('c', d, 4, 'tx-c', { session: null }),
  ]);
  assert.equal(result.transactions.paths['demo > checkout > purchase'], 1);
  assert.equal(result.transactions.sameSessionPaths['checkout > purchase'], 1);
  assert.equal(result.transactions.noSession, 1);
  assert.equal(result.transactions.paths['no observed prior touch > purchase'], 1);
});

test('retains all recent purchase paths but does not count immature entry cohorts', () => {
  const result = run([
    event('demo', 'a', '2026-11-21', 0),
    purchase('a', '2026-11-22', 0, 'tx-a'),
    event('demo', 'b', '2026-11-23', 0),
    purchase('b', '2026-11-24', 0, 'tx-b'),
    event('demo', 'c', '2026-10-01', 0),
    purchase('c', '2026-11-01', 0, 'tx-c'),
  ]);
  assert.equal(result.cohort.end, '2026-11-21');
  assert.equal(result.cohort.browsers, 2);
  assert.equal(result.cohort.converted, 1);
  assert.equal(result.transactions.uniqueLinkedPurchases, 3);
  assert.equal(result.transactions.paths['no observed prior touch > purchase'], 1);
});

test('prior purchase starts a new observed purchase path', () => {
  const d = '2026-10-03';
  const result = run([
    event('demo', 'a', d, 0),
    purchase('a', d, 1, 'first'),
    event('trial', 'a', d, 2),
    purchase('a', d, 3, 'second'),
  ]);
  assert.equal(result.cohort.paths['demo > purchase'], 1);
  assert.deepEqual(result.transactions.paths, {
    'demo > purchase': 1,
    'trial > purchase': 1,
  });
});

test('excludes missing identity/consent/transaction and conflicts, retaining coverage', () => {
  const d = '2026-10-03';
  const result = run([
    event('demo', 'a', d, 0, { consent: 'No' }),
    event('demo', 'b', d, 1, { consent: 'Unset' }),
    event('demo', null, d, 2),
    purchase('c', d, 3, null),
    purchase('x', d, 4, 'conflict'),
    purchase('y', d, 5, 'conflict'),
    purchase('z', d, 6, 'same'),
    purchase('z', d, 6, 'same', { session: null }),
  ]);
  assert.deepEqual(result.coverage.demo, {
    rows: 3, explicitConsent: 1, linkedBrowser: 0, missingSession: 0,
  });
  assert.equal(result.transactions.uniqueLinkedPurchases, 1);
  assert.equal(result.transactions.noSession, 1);
  assert.deepEqual(result.quality, {
    linkedPurchaseRowsMissingTransaction: 1,
    conflictingTransactionIdsInPeriod: 1,
    duplicateRowsInPeriod: 1,
  });
});

test('counts a lookback touch from before the entry date period, but not outside the window', () => {
  const result = run([
    event('demo', 'a', '2026-09-10'),
    event('trial', 'a', '2026-09-30'),
    purchase('a', '2026-10-01', 0, 'a'),
    event('demo', 'b', '2026-08-31'),
    purchase('b', '2026-10-02', 0, 'b'),
  ]);
  assert.equal(result.cohort.paths.purchase, 2);
  assert.equal(result.transactions.paths['demo > trial > purchase'], 1);
  assert.equal(result.transactions.paths['no observed prior touch > purchase'], 1);
});

test('rejects invalid data, missing lookback, out-of-range events, and never emits an ID', () => {
  const e = event('checkout', 'a', '2026-10-01');
  assert.throws(() => run([{ ...e, browser_key: 'raw-cookie' }]), /pseudonymous/);
  assert.throws(() => run([{ ...e, event_timestamp: 'garbage' }]), /microseconds/);
  assert.throws(() => run([{ ...e, stage: 'install' }]), /stage/);
  assert.throws(() => run([e], { scanFrom: '2026-09-02' }), /lookback/);
  assert.throws(() => run([e], { start: '2026-02-31' }), /calendar date/);
  assert.throws(() => run([event('trial', 'x', '2026-08-30')]), /outside/);
  assert.ok(!JSON.stringify(run([e])).includes(e.browser_key));
  // Denied consent never attempts to parse (let alone join) these identifiers.
  assert.equal(run([{ ...e, analytics_storage: 'No', browser_key: 'not-read' }]).cohort.browsers, 0);
});

test('rejects non-decimal string timestamps and non-object input without leaking values', () => {
  const e = event('checkout', 'a', '2026-10-01');
  for (const timestamp of ['0x123', '1e12', ' 123', '123.0', '00123', '9007199254740991']) {
    assert.throws(() => run([{ ...e, event_timestamp: timestamp }]), /microseconds/);
  }
  for (const row of [null, [], 42, 'raw-private-row']) {
    assert.throws(() => run([row]), /^Error: Expected an event row object$/);
  }
});

test('late receipt for a date-mature entry cannot enter denominator without complete follow-up', () => {
  const logged = event('demo', 'late', '2026-11-21');
  const actualReceipt = event('demo', 'late', '2026-11-24');
  const result = run([
    { ...logged, event_timestamp: actualReceipt.event_timestamp },
    event('demo', 'on-time', '2026-11-21'),
    purchase('on-time', '2026-11-22', 0, 'paid'),
  ]);
  assert.equal(result.cohort.browsers, 1);
  assert.equal(result.cohort.prospectBrowsers, 1);
  assert.equal(result.cohort.prospectConverted, 1);
  assert.equal(result.cohort.immatureReceiptBrowsers, 1);
  assert.equal(result.transactions.uniqueLinkedPurchases, 1);
});

test('SQL stage CASE excludes unrelated checkouts and purchases but keeps locationless purchases', async () => {
  // Execute the actual stage CASE over synthetic pre-cleaned rows. SQLite is
  // used only for this common SQL subset, not as a BigQuery validation.
  const { readFileSync } = await import('node:fs');
  const { DatabaseSync } = await import('node:sqlite');
  const sql = readFileSync(new URL('./events.sql', import.meta.url), 'utf8');
  const stageCase = sql.match(/classified AS \(\s*SELECT \*, (CASE[\s\S]*?END) AS stage/)[1]
    .replace(/r'([^']*)'/g, "'$1'");
  const db = new DatabaseSync(':memory:');
  db.function('REGEXP_CONTAINS', (value, pattern) =>
    value === null ? null : Number(new RegExp(pattern).test(value)));
  const classify = db.prepare(`WITH cleaned(event_name,page_location,page_host,page_path)
    AS (VALUES (?, ?, ?, ?)) SELECT ${stageCase} AS stage FROM cleaned`);
  try {
    for (const host of ['next.rv-grid.com', 'localhost', 'other.example', 'rv-grid.com.example']) {
      assert.equal(classify.get('begin_checkout', 'https://' + host, host, '/').stage, null);
      assert.equal(classify.get('purchase', 'https://' + host, host, '/').stage, null);
    }
    assert.equal(classify.get('begin_checkout', null, null, '/').stage, null);
    assert.equal(classify.get('purchase', 'not-an-absolute-url', null, '/').stage, null);
    assert.equal(classify.get('purchase', null, null, '/').stage, 'purchase');
    assert.equal(classify.get('begin_checkout', 'https://rv-grid.com/pricing', 'rv-grid.com', '/pricing').stage, 'checkout');
    assert.equal(classify.get('begin_checkout', 'https://www.rv-grid.com', 'www.rv-grid.com', '/').stage, 'checkout');
    assert.equal(classify.get('purchase', 'https://pro.rv-grid.com', 'pro.rv-grid.com', '/').stage, 'purchase');
    assert.equal(classify.get('page_view', 'https://demo.rv-grid.com', 'demo.rv-grid.com', '/').stage, 'demo');
    assert.equal(classify.get('page_view', 'https://rv-grid.com/demo', 'rv-grid.com', '/demo').stage, 'demo');
    assert.equal(classify.get('page_view', 'https://rv-grid.com/pricing', 'rv-grid.com', '/pricing').stage, 'pricing');
    assert.equal(classify.get('page_view', 'https://rv-grid.com/trial', 'rv-grid.com', '/trial').stage, 'trial');
  } finally {
    db.close();
  }
});
