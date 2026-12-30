import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const dist =
  process.env.DOCS_DIST_DIR ||
  new URL('../../../.vitepress/dist/', import.meta.url).pathname;
const home = readFileSync(join(dist, 'index.html'), 'utf8');
const read = (file) =>
  readFileSync(new URL(`../../../${file}`, import.meta.url), 'utf8');

function tags(source, name) {
  return [...source.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map(
    ([tag]) => tag,
  );
}

function attr(tag, name) {
  return tag.match(new RegExp(`\\b${name}="([^"]*)"`, 'i'))?.[1];
}

function meta(name, value) {
  const matches = tags(home, 'meta').filter((tag) => attr(tag, name) === value);
  assert.equal(matches.length, 1, `Expected one ${value} meta tag`);
  return attr(matches[0], 'content');
}

function schema(id) {
  const scripts = [...home.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
  const entries = scripts.filter(
    ([tag]) => attr(tag.split('>')[0], 'id') === id,
  );
  assert.equal(entries.length, 1, `Expected one ${id} script`);
  return JSON.parse(entries[0][1]);
}

test('homepage remains the canonical JavaScript product overview', () => {
  const canonical = tags(home, 'link').filter(
    (tag) => attr(tag, 'rel') === 'canonical',
  );
  assert.equal(canonical.length, 1);
  assert.equal(attr(canonical[0], 'href'), 'https://rv-grid.com/');
  assert.equal(meta('property', 'og:url'), 'https://rv-grid.com/');
  assert.match(
    home,
    /<title>JavaScript Data Grid for Complex Web Apps \| RevoGrid<\/title>/,
  );
  const headings = [...home.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  assert.equal(headings.length, 1);
  assert.equal(
    headings[0][1].replace(/<[^>]*>/g, '').trim(),
    'JavaScript Data Grid for complex web apps',
  );
  const description = meta('name', 'description');
  assert.match(description, /editable JavaScript data grids/i);
  assert.match(description, /row and column virtualization/);
  assert.match(description, /MIT core, optional Pro plugins/);
  assert.equal(meta('property', 'og:description'), description);
  assert.equal(meta('name', 'twitter:description'), description);
  assert.ok(
    !tags(home, 'meta').some(
      (tag) =>
        ['robots', 'googlebot'].includes(attr(tag, 'name')) &&
        /noindex/i.test(attr(tag, 'content') ?? ''),
    ),
  );
});

test('visible product copy, feature schema and licensing FAQ agree', () => {
  assert.ok(
    home.includes(
      'MIT-licensed JavaScript grid core with inline editing, virtual scrolling and custom cells. Add Pro plugins as needed.',
    ),
    'Expected the Core/Pro distinction in the rendered hero',
  );
  const software = schema('software-application-json-ld');
  assert.equal(software['@type'], 'SoftwareApplication');
  assert.equal(software.name, 'RevoGrid');
  assert.equal(software.applicationSubCategory, 'JavaScript Data Grid');
  assert.equal(software['@id'], 'https://rv-grid.com/#software');
  assert.deepEqual(software.featureList, [
    'Row and column virtualization',
    'Inline cell editing, sorting, filtering, and range selection',
    'Custom cell renderers and editors',
    'JavaScript, TypeScript, React, Vue, Angular, and Svelte support',
    'MIT-licensed core with optional commercial Pro plugins',
  ]);
  assert.ok(software.offers.some((offer) => offer.price === 0));
  assert.ok(software.offers.some((offer) => offer.price > 0));
  const faq = schema('faq-json-ld');
  const question = faq.mainEntity.find(
    (entry) => entry.name === 'Can I use the open-source core in production?',
  );
  assert.ok(question);
  assert.match(question.acceptedAnswer.text, /MIT-licensed Open Source plan/);
  assert.match(home, /Can I use the open-source core in production\?/);
  assert.match(home, /MIT-licensed Open Source plan can be used in production/);
  assert.match(home, /href="\/demo\/"[^>]*>\s*(?:<!--\[-->)?Try live demo/);
  assert.match(home, /href="\/trial"[^>]*>\s*(?:<!--\[-->)?Start free trial/);
});

test('quick start stays an implementation guide and links to the product overview', () => {
  const guide = read('guide/index.md');
  assert.match(guide, /^# JavaScript Data Grid Quick Start$/m);
  assert.match(guide, /^## Quick start in 60 seconds$/m);
  assert.match(guide, /\[JavaScript data grid overview\]\(\/\)/);
  assert.match(guide, /<QuickStartCdnExample \/>/);
  const source = read('index.md');
  assert.doesNotMatch(
    source,
    /millions of rows and columns|1M\+ Rows and Columns/,
  );
});
