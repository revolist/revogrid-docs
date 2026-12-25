import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, test } from 'node:test';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const out = mkdtempSync(join(tmpdir(), 'revogrid-llms-'));
const site = 'https://rv-grid.com';
const generate = () =>
  execFileSync(process.execPath, ['scripts/generate-llms.mjs'], {
    cwd: root,
    env: { ...process.env, DOCS_SITE_URL: site, DOCS_LLMS_OUT_DIR: out },
    encoding: 'utf8',
  });
const output = (file) => readFileSync(join(out, file), 'utf8');
const source = (file) => readFileSync(join(root, file), 'utf8');
const normalized = (file) => output(`llms/${file}`);
const files = (directory) =>
  readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));

after(() => rmSync(out, { recursive: true, force: true }));
generate();
const full = output('llms-full.txt');
const index = output('llms.txt');

test('index points directly to generated individual Markdown with canonical HTML sources and matching aggregate content', () => {
  const links = [
    ...new Set(
      [
        ...index.matchAll(/\]\(https:\/\/rv-grid\.com\/llms\/([^\s)]+\.md)\)/g),
      ].map((match) => match[1]),
    ),
  ];
  assert.ok(
    links.length >= 100,
    'expected broad coverage of the documented guides',
  );
  assert.equal(links.length, files(join(out, 'llms')).length);
  for (const link of links) {
    const page = normalized(link);
    const clean = link.replace(/\.md$/, '').replace(/(^|\/)index$/, '$1');
    assert.ok(page.includes(`\nSource: ${site}/${clean}\n`), link);
    assert.ok(
      full.includes(page.trimEnd()),
      `full and individual diverge: ${link}`,
    );
  }
  assert.match(index, /https:\/\/rv-grid\.com\/llms\/guide\/installation\.md/);
  assert.match(index, /https:\/\/pro\.rv-grid\.com\/llms\.txt/);
});

test('region includes, line ranges and heading-section includes preserve concrete instructions', () => {
  const date = normalized('guide/editors/date.md');
  assert.match(date, /npm i @revolist\/revogrid-column-date/);
  assert.match(date, /columnTypes = \{ date: new Plugin\(\) \}/);
  assert.doesNotMatch(date, /Date Column Demo/);
  const string = normalized('guide/editors/string.md');
  assert.match(string, /\{ prop: 'email', name: 'Email' \}/);
  assert.match(
    string,
    /https:\/\/rv-grid\.com\/guide\/editing#IME-text-editing/,
  );
  const vue2 = normalized('guide/vue2/index.md');
  assert.match(vue2, /npm i @revolist\/vue-datagrid/);
  const vue3 = normalized('guide/vue3/editor.md');
  assert.match(vue3, /<template>/);
  assert.match(vue3, /https:\/\/github\.com\/revolist\/revogrid-docs/);
  assert.doesNotMatch(full, /<!-- @include-(?:start|end):?/);
});

test('VitePress snippet imports retain real fenced code including SFCs and tabbed examples', () => {
  const body = normalized('guide/state-persistence.md');
  const stateCode = source('demo/js/js.state-persistence.example.ts')
    .split('// #region snippet\n')[1]
    .split('// #endregion snippet')[0]
    .trimEnd();
  assert.ok(
    body.includes(stateCode),
    'the actual marked state-persistence code must be verbatim',
  );
  const select = normalized('guide/demos/vue/vue.select.md');
  assert.ok(select.includes(source('demo/vue/vue.select.vue').trimEnd()));
  assert.match(select, /```vue\n<template>/);
  assert.doesNotMatch(full, /^\s*<<<\s/m);
});

test('rerunning is deterministic and removes stale generated split pages', () => {
  const stale = join(out, 'llms', 'removed.md');
  writeFileSync(stale, 'stale content');
  generate();
  assert.equal(existsSync(stale), false);
  assert.equal(output('llms-full.txt'), full);
  assert.equal(output('llms.txt'), index);
});
