import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const dist =
  process.env.DOCS_DIST_DIR ||
  new URL('../../../.vitepress/dist/', import.meta.url).pathname;
const read = (path) => readFileSync(join(dist, path + '.html'), 'utf8');

const destinations = [
  '/pro/policies/security',
  '/pro/policies/security#_4-2-Reporting-a-Vulnerability',
  '/guide/security',
  '/pro/policies/privacy',
  '/pro/policies/license',
  '/pro/policies/terms',
  '/pro/policies/3rdparty',
  '/guide/server-side-data',
  '/guide/licensing',
  '/enterprise-deployment',
  '/enterprise',
  '/enterprise#Request-a-quotation',
  '/pricing',
];

test('the Trust Center has its own indexable canonical and one heading', () => {
  const html = read('trust-center');
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert.match(html, /<h1[^>]*>RevoGrid Trust Center/);
  const canonical = [...html.matchAll(/<link\b[^>]*rel="canonical"[^>]*>/g)];
  assert.equal(canonical.length, 1);
  assert.match(canonical[0][0], /href="https:\/\/rv-grid\.com\/trust-center"/);
  assert.match(
    html,
    /<meta\b[^>]*name="description"[^>]*content="Find RevoGrid security and privacy policies/,
  );
  assert.doesNotMatch(html, /<meta\b[^>]*(?:robots|googlebot)[^>]*noindex/i);
  assert.ok(
    readFileSync(join(dist, 'sitemap.xml'), 'utf8').includes(
      '<loc>https://rv-grid.com/trust-center</loc>',
    ),
  );
});

test('trust references resolve to existing policy and deployment pages and exact anchors', () => {
  const html = read('trust-center');

  for (const destination of destinations) {
    const [path, anchor] = destination.slice(1).split('#');
    assert.ok(
      html.includes('href="' + destination + '"'),
      'missing link ' + destination,
    );
    assert.ok(existsSync(join(dist, path + '.html')), 'missing page ' + path);
    if (anchor)
      assert.ok(read(path).includes('id="' + anchor + '"'), destination);
  }

  for (const href of [
    'https://github.com/revolist/revogrid/security/advisories',
    'https://github.com/revolist/revogrid/releases',
    'https://pro.rv-grid.com/legal/security/',
    'https://pro.rv-grid.com/guides/installation-github/',
    'https://pro.rv-grid.com/guides/ai-assistant/data-privacy/',
  ]) {
    assert.ok(html.includes('href="' + href + '"'), href);
  }
  assert.match(html, /not certification or audit reports/);
  assert.match(
    html,
    /source tag alone does not establish package availability/,
  );
  assert.match(
    html,
    /Establish the expected repository, workflow and release ref independently of the supplied bundle/,
  );
  assert.match(
    html,
    /reject wildcard identity checks that accept other repositories or arbitrary refs/,
  );
  assert.match(html, /Repeat with your licensed artifacts before approval/);
});

test('enterprise entry points and site footer link to the Trust Center', () => {
  for (const path of ['enterprise', 'enterprise-deployment']) {
    assert.ok(read(path).includes('href="/trust-center"'), path);
  }
  const footer = read('trust-center').match(/<footer\b[\s\S]*?<\/footer>/)?.[0];
  assert.ok(footer, 'missing rendered footer');
  assert.match(footer, /<nav[^>]*aria-label="Footer navigation"/);
  assert.match(footer, /<a[^>]*href="\/trust-center"[^>]*>Trust Center<\/a>/);
  const config = readFileSync(
    new URL('../../../.vitepress/config.mts', import.meta.url),
    'utf8',
  );
  assert.match(
    config,
    /title: 'Legal',[\s\S]*?link: '\/trust-center',\s*text: 'Trust Center'/,
  );
});
