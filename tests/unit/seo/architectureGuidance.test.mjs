import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { createMarkdownRenderer } from 'vitepress';

const root = fileURLToPath(new URL('../../../', import.meta.url));

// Match the documented site's case-preserving anchor policy.
const slugify = (str) =>
  str
    .normalize('NFKD')
    .replace(/[\u0300-\u036F]/g, '')
    .replace(/[\u0000-\u001f]/g, '')
    .replace(/[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'“”‘’<>,.?/]+/g, '-')
    .replace(/^(\d)/, '_$1');

const renderer = await createMarkdownRenderer(root, {
  highlight: () => '',
  preWrapper: false,
  include: { rebaseRelativeUrls: true },
  anchor: { slugify },
});

const legacy = {
  'guide/overview.md': [
    'JavaScript-Data-Grid-Overview',
    'Motivation',
    'Magic-behind-the-scene',
    'VNode-Reactive-DOM',
    'Framework-Native-Support',
    'Why-to-choose-',
    'Where-to-apply-',
    'Financial-Modeling-and-Analysis',
    'Project-Management-Tools',
    'E-Commerce-Dashboards',
    'Healthcare-Data-Management',
    'Educational-Platforms',
    'Real-Estate-Portals',
    'Logistics-and-Supply-Chain-Management',
    'Find-guides-for-your-framework',
  ],
  'guide/performance.md': [
    'RevoGrid-Performance-and-Virtualization',
    'Virtual-rendering-is-the-default',
    'frameSize',
    'disableVirtualX',
    'disableVirtualY',
    'jobsBeforeRender',
    'Renderer-performance-tips',
    'Update-methods-for-smoother-UX',
    'Performance-checklist',
    'Related-guides',
  ],
  'guide/data-grid-export-excel.md': [
    'Export-Excel',
    'Why-Use-Pro-Excel-Export',
    'What-Gets-Preserved',
    'Quick-Example',
    'Workbook-Formats',
    'Writing-Options',
    'Best-Use-Cases',
    'Choosing-An-Export-Path',
    'Related-Pro-Features',
  ],
  'guide/ssr.md': ['SSR-Server-side-rendering-'],
  'guide/security.md': [
    'Security',
    'Content-Security-Policy-CSP-',
    'Security-Vulnerability-Testing',
    'SonarQube-Results',
  ],
  'guide/defs.md': [
    'RevoGrid-Features-and-Definitions',
    'Lifecycle-Hooks',
    'Source',
    'Column',
    'Edit',
    'Focus-Selection',
    'API',
    'Cell',
    'Cell-editor',
    'Cell-template',
    'Cell-merge',
    'Clipboard',
    'Column-1',
    'Data-source',
    'Data-model',
    'Event',
    'Export',
    'Focus',
    'Range',
    'Range-autofill',
    'Keyboard-support',
    'Method',
    'Plugin',
    'Filtering',
    'Sorting',
    'Pagination',
    'Performance',
    'Prop',
    'Row',
    'Row-grouping',
    'Row-headers',
    'Row-pinning',
    'Trimmed-rows',
    'Viewport',
    'Virtual-scrolling',
    'VNode-Reactive-DOM',
    'Web-Component',
    'Related-guides',
  ],
};

function source(file) {
  return readFileSync(join(root, file), 'utf8');
}

async function render(file) {
  return renderer.renderAsync(source(file), {
    path: join(root, file),
    relativePath: file,
    cleanUrls: true,
  });
}

function headingIds(html) {
  return [...html.matchAll(/<h[1-6]\b[^>]*\bid="([^"]+)"[^>]*>/g)].map(
    (match) => match[1],
  );
}

for (const [file, ids] of Object.entries(legacy)) {
  test(file + ' preserves legacy anchors and unique headings', async () => {
    const html = await render(file);
    const actual = headingIds(html);
    assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
    assert.equal(actual.length, new Set(actual).size);
    for (const id of ids) assert.ok(actual.includes(id), 'Missing: ' + id);
  });
}

test('overview architecture links point to real guides and definition anchors', async () => {
  const overview = source('guide/overview.md');
  for (const destination of [
    'guide/performance',
    'guide/data-sync',
    'guide/state-persistence',
    'guide/server-side-data',
    'guide/viewports',
    'guide/programmatic-control',
    'guide/plugin/',
    'guide/ssr',
    'guide/security',
    'guide/data-grid-export-excel',
    'guide/licensing',
    'pro/feature-table',
  ]) {
    assert.ok(overview.includes('](/' + destination + ')'), destination);
    assert.ok(
      existsSync(join(root, destination + '.md')) ||
        existsSync(join(root, destination, 'index.md')),
      'Missing destination: ' + destination,
    );
  }
  const ids = headingIds(await render('guide/defs.md'));
  for (const [, id] of overview.matchAll(/\]\(\.\/defs\.md#([^)]*)\)/g)) {
    assert.ok(ids.includes(id), 'Missing definitions anchor: ' + id);
  }
});

test('architecture guidance distinguishes supported operations from guarantees', () => {
  const performance = source('guide/performance.md');
  assert.match(
    performance,
    /getVisibleSource\(\).*projected rows.*off-screen rows/,
  );
  assert.match(performance, /no universal safe maximum row count/);
  assert.match(performance, /Core 4\.35\.0.*15,000 rows/);
  const excel = source('guide/data-grid-export-excel.md');
  assert.match(
    excel,
    /bundled sheet writer and the optional ExcelJS adapter target modern/,
  );
  assert.doesNotMatch(excel, /\| `xls(?:m|b)?` \|/);
  const ssr = source('guide/ssr.md');
  assert.match(ssr, /ssr: false/);
  assert.match(ssr, /interactive features.*still require the browser runtime/i);
  assert.match(ssr, /next build --webpack/);
  const security = source('guide/security.md');
  assert.match(security, /fresh unpredictable nonce/);
  assert.match(security, /not an authorization boundary/);
});

test('architecture and commercial catalog agree on package and export boundaries', () => {
  const overview = source('guide/overview.md');
  const catalog = source('commercial/productCatalog.ts');
  assert.match(catalog, /\['charts', 'Charts', 'pro-lite', 'stable'\]/);
  assert.match(overview, /Pro Lite adds.*Charts/);
  assert.match(overview, /Pivot, Kanban, Gantt and Scheduler require Pro Advanced/);
  const marketing = source('pro/features.pro.ts');
  const entry = marketing.match(/title: 'Excel Export\/Import',[\s\S]*?videoUrl:/)?.[0];
  assert.ok(entry);
  assert.match(entry, /XLSX/);
  assert.doesNotMatch(entry, /Supported formats include xlsx, xlsm|Import flows through the same pipeline/);
  const excel = source('guide/data-grid-export-excel.md');
  assert.match(excel, /importFile\(\).*handles CSV, not XLSX/);
  assert.match(excel, /external writer, such as the optional SheetJS adapter/);
  assert.match(excel, /direct Excel export rejects when `InfinityScrollPlugin` owns the source/);
});
