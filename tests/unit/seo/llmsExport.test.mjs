import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  symlinkSync,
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

test('feature table export contains every real capability and plan access', async () => {
  const { featureTableGroups } = await import('../../../pro/featureTableData.ts');
  const body = normalized('pro/feature-table.md');
  for (const group of featureTableGroups) {
    for (const feature of group.features) {
      const status = feature.status && feature.status !== 'stable'
        ? ` (${feature.status})`
        : '';
      const name = feature.parent
        ? `${feature.parent} — ${feature.name}`
        : feature.name;
      const access = feature.accessNote || feature.supported.join(', ');
      assert.ok(access, feature.name);
      assert.ok(body.includes(`- ${name}${status} — ${access}`), feature.name);
    }
  }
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

test('only public reference sources can be expanded, including nested and symlink references', () => {
  const isolate = mkdtempSync(join(tmpdir(), 'revogrid-llms-boundary-'));
  const fixture = join(isolate, 'docs');
  const fixtureOut = join(isolate, 'out');
  const sentinel = 'SYNTHETIC_NON_PUBLIC_REFERENCE';
  try {
    mkdirSync(join(fixture, 'scripts'), { recursive: true });
    mkdirSync(join(fixture, 'guide'));
    mkdirSync(join(fixture, 'demo'));
    mkdirSync(join(fixture, 'gantt'));
    mkdirSync(join(fixture, 'blog'));
    // The generator checks its tutorial index against real article filenames.
    for (const file of readdirSync(join(root, 'blog'))) {
      if (file.endsWith('.md'))
        writeFileSync(
          join(fixture, 'blog', file),
          '---\ntitle: Fixture article\n---\n',
        );
    }
    mkdirSync(join(fixture, 'pro', 'policies'), { recursive: true });
    writeFileSync(
      join(fixture, 'scripts', 'generate-llms.mjs'),
      source('scripts/generate-llms.mjs'),
    );
    symlinkSync(
      join(root, 'node_modules'),
      join(fixture, 'node_modules'),
      'junction',
    );
    writeFileSync(join(isolate, 'outside.txt'), sentinel);
    writeFileSync(join(fixture, 'pro', 'policies', 'private.md'), sentinel);
    writeFileSync(join(fixture, 'demo', '.secret.ts'), sentinel);
    symlinkSync(join(isolate, 'outside.txt'), join(fixture, 'demo', 'link.ts'));
    writeFileSync(join(fixture, 'demo', 'public.ts'), 'const example = 42;');
    const page = join(fixture, 'index.md');
    const run = () =>
      execFileSync(process.execPath, ['scripts/generate-llms.mjs'], {
        cwd: fixture,
        env: {
          ...process.env,
          DOCS_SITE_URL: site,
          DOCS_LLMS_OUT_DIR: fixtureOut,
        },
        encoding: 'utf8',
        stdio: 'pipe',
      });
    writeFileSync(page, '# Test\n\n<<< @/demo/public.ts\n');
    run();
    const previous = readFileSync(join(fixtureOut, 'llms-full.txt'), 'utf8');
    assert.match(previous, /const example = 42;/);
    // Route discovery must only accept direct, ordinary documentation files.
    // An internal symlink is intentionally rejected even if its target is public.
    const sidebar = join(fixture, '.vitepress', 'configs', 'sidebar');
    mkdirSync(sidebar, { recursive: true });
    const links = join(sidebar, 'en.guide.ts');
    const setRoute = (link) =>
      writeFileSync(links, `[{ text: 'Example guide', link: '${link}' }]`);
    writeFileSync(join(fixture, 'guide', 'ordinary.md'), '# Ordinary guide\n');
    setRoute('/guide/ordinary');
    run();
    assert.match(
      readFileSync(join(fixtureOut, 'llms/guide/ordinary.md'), 'utf8'),
      /Ordinary guide/,
    );
    const validOutput = readFileSync(join(fixtureOut, 'llms-full.txt'), 'utf8');
    symlinkSync(
      join(fixture, 'guide', 'ordinary.md'),
      join(fixture, 'guide', 'linked.md'),
    );
    setRoute('/guide/linked');
    assert.throws(run, /Linked documentation sources/);
    assert.equal(
      readFileSync(join(fixtureOut, 'llms-full.txt'), 'utf8'),
      validOutput,
    );
    setRoute('/guide//ordinary');
    assert.throws(run, /Invalid public documentation route/);
    assert.equal(
      readFileSync(join(fixtureOut, 'llms-full.txt'), 'utf8'),
      validOutput,
    );
    rmSync(links);
    run();
    assert.equal(
      readFileSync(join(fixtureOut, 'llms-full.txt'), 'utf8'),
      previous,
    );

    for (const directive of [
      '<<< ../outside.txt',
      '<!-- @include: ../outside.txt -->',
      '<<< @/demo/link.ts',
      '<<< @/demo/.secret.ts',
      '<!-- @include: @/pro/policies/private.md -->',
      '<!-- @include: @/guide/_nested.md -->',
    ]) {
      writeFileSync(
        join(fixture, 'guide', '_nested.md'),
        '<!-- @include: ../../outside.txt -->',
      );
      writeFileSync(page, `# Test\n\n${directive}\n`);
      assert.throws(run, /Disallowed LLM documentation reference/, directive);
      assert.equal(
        readFileSync(join(fixtureOut, 'llms-full.txt'), 'utf8'),
        previous,
      );
      assert.doesNotMatch(
        readFileSync(join(fixtureOut, 'llms/index.md'), 'utf8'),
        new RegExp(sentinel),
      );
    }
  } finally {
    rmSync(isolate, { recursive: true, force: true });
  }
});
