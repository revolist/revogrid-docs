import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import test from 'node:test';

const dist = process.env.DOCS_DIST_DIR
  ? pathToFileURL(resolve(process.env.DOCS_DIST_DIR) + '/')
  : new URL('../../../.vitepress/dist/', import.meta.url);

// Keep established public URLs and legacy section links when refreshing guides.
const articles = [
  {
    slug: 'best-js-datagrid-in-2026',
    yearSensitive: true,
    fragments: [
      'AI-assisted-development-why-it-matters-now',
      'Architecture-comparison',
      'Compare-7-JavaScript-data-grid-libraries',
      'Comparison-table',
      'Grid-by-grid-review',
      'Target-keywords-for-this-guide',
      'The-short-ranking',
      'What-makes-a-javascript-data-grid-good-in-2026-',
      'What-survived-a-100-row-spreadsheet-round-trip-',
      'Pros',
      'Cons',
      'Best-fit',
      'Verdict',
      'Pros-1',
      'Cons-1',
      'Best-fit-1',
      'Verdict-1',
      'Pros-2',
      'Cons-2',
      'Best-fit-2',
      'Verdict-2',
      'Pros-3',
      'Cons-3',
      'Best-fit-3',
      'Verdict-3',
      'Pros-4',
      'Cons-4',
      'Best-fit-4',
      'Verdict-4',
      'Pros-5',
      'Cons-5',
      'Best-fit-5',
      'Verdict-5',
      'Pros-6',
      'Cons-6',
      'Best-fit-6',
      'Verdict-6',
      '_1-Cross-framework-products',
      '_2-Complex-data-applications',
      '_3-Performance-sensitive-interfaces',
      '_4-Long-term-customization',
      '_5-AI-assisted-development',
      '_6-Simpler-commercial-adoption',
      'AG-Grid-if-you-need-maximum-enterprise-feature-breadth',
      'Handsontable-if-you-are-building-a-spreadsheet-clone',
      'MUI-X-Data-Grid-if-you-are-fully-committed-to-React-and-MUI',
      'Tabulator-if-you-need-a-simple-free-table-quickly',
      'Glide-Data-Grid-if-canvas-scrolling-is-the-main-priority',
      'SlickGrid-if-your-team-wants-low-level-control',
      'UI-suite-if-your-team-wants-one-vendor-for-many-components',
    ],
  },
  {
    slug: 'best-js-gantt-in-2026',
    yearSensitive: true,
    fragments: [
      'Feature-and-architecture-comparison',
      'The-short-ranking',
      'What-is-a-JavaScript-Gantt-chart-library-',
      'Which-JavaScript-Gantt-should-you-choose-',
      '_1-RevoGrid-Gantt-best-for-data-heavy-planning-products',
      '_2-Bryntum-Gantt-best-for-a-deep-dedicated-scheduling-engine',
      '_3-DHTMLX-Gantt-best-mature-standalone-Gantt-component',
      '_4-Syncfusion-Gantt-Chart-best-for-teams-buying-a-complete-UI-suite',
      '_5-Webix-Gantt-best-ready-made-Gantt-application-widget',
      '_6-Highcharts-Gantt-best-for-visualization-and-reporting',
      '_8-Frappe-Gantt-best-lightweight-open-source-option',
    ],
  },
  {
    slug: 'best-js-scheduler-in-2026',
    yearSensitive: true,
    fragments: [
      'JavaScript-scheduler-comparison',
      'What-to-check-before-choosing-a-scheduler',
      '_1-RevoGrid-Scheduler',
      '_2-Bryntum-Scheduler',
      '_3-DHTMLX-Gantt-Scheduler',
      '_4-DayPilot-Scheduler',
    ],
  },
  {
    slug: 'best-js-pivot-in-2026',
    yearSensitive: true,
    fragments: [
      'Architecture-comparison',
      'Main-categories-of-JavaScript-pivot-tools',
      'Pivot-Reporting-in-2026-comparison',
      'Pricing-and-licensing-comparison',
      'Time-to-first-JavaScript-pivot-table',
      'What-changed-in-pivot-reporting-in-2026-',
      'Why-RevoGrid-is-easier-to-use-with-AI',
      'Why-reactive-pivot-is-better-for-users',
    ],
  },
  {
    slug: 'best-javascript-kanban-board-libraries-2026',
    yearSensitive: true,
    fragments: [
      'Performance-comparison-what-happens-when-the-board-grows-',
      'What-makes-a-Kanban-component-good-in-2026-',
      '_1-RevoGrid-Kanban',
      '_2-DHTMLX-Kanban',
      '_3-Syncfusion-Kanban',
      '_4-SVAR-Kanban',
      '_5-dnd-kit-build-your-own-Kanban-board',
      '_6-jKanban-minimal-vanilla-JavaScript-option',
    ],
  },
  {
    slug: 'best-data-grids-for-python-dash-in-2026',
    yearSensitive: true,
    fragments: [],
  },
  {
    slug: 'best-react-chart-library',
    yearSensitive: true,
    fragments: [
      'Compare-the-same-BI-dashboard-across-libraries',
      'Which-React-chart-library-should-you-choose-',
      'chartjs',
      'echarts',
      'highcharts',
      'mui',
      'plotly',
      'recharts',
      'revogrid',
    ],
  },
  {
    slug: 'top-5-angular-data-grid-libraries-2026',
    yearSensitive: true,
    fragments: [
      'Angular-data-grid-selection-checklist',
      'Comparison-table',
      '_1-RevoGrid-best-for-performance-first-Angular-data-workflows',
      '_2-AG-Grid-best-for-enterprise-feature-depth',
      '_3-Kendo-UI-for-Angular-best-for-Angular-native-enterprise-teams',
      '_4-Syncfusion-Angular-Data-Grid-best-for-suite-economics',
      '_5-DevExtreme-Angular-DataGrid-best-for-responsive-business-apps',
    ],
  },
  {
    slug: 'revogrid-vs-bryntum-scheduler-2026',
    yearSensitive: true,
    fragments: [],
  },
  {
    slug: 'top-5-react-datagrid-libraries-2026',
    yearSensitive: true,
    fragments: [
      'Honorable-mentions',
      'Quick-comparison',
      'What-counts-as-a-React-data-grid-library-',
      '_1-RevoGrid-—-best-for-product-embedded-data-grids',
      '_2-Handsontable-—-best-for-familiar-Excel-like-editing',
      '_3-AG-Grid-—-best-for-broad-enterprise-data-grid-requirements',
      '_4-Jspreadsheet-—-best-for-classic-web-spreadsheet-UI',
      '_5-SpreadJS-—-best-for-full-Excel-like-workbook-applications',
    ],
  },
  {
    slug: 'top-5-vue-data-grid-libraries-2026',
    yearSensitive: true,
    fragments: [
      'What-makes-a-good-Vue-data-grid-in-2026-',
      'Comparison-table',
      'Honorable-mention-DevExtreme-DataGrid',
      '_1-RevoGrid-best-for-performance-first-Vue-data-workflows',
      '_2-AG-Grid-best-for-enterprise-feature-depth',
      '_3-PrimeVue-DataTable-best-Vue-native-table-inside-a-UI-suite',
      '_4-Syncfusion-Vue-Grid-best-commercial-suite-for-enterprise-teams',
      '_5-Handsontable-best-for-spreadsheet-like-editing',
    ],
  },
  {
    slug: 'react-gantt-chart-component-build-vs-buy',
    yearSensitive: true,
    fragments: [
      'RevoGrid-Gantt-vs-SVAR-React-Gantt',
      'RevoGrid-vs-building-your-own-React-Gantt-chart',
      'The-short-verdict',
      'Why-building-a-React-Gantt-chart-is-deceptively-expensive',
    ],
  },
  {
    slug: 'tanstack-table-vs-ag-grid-vs-revogrid',
    yearSensitive: false,
    fragments: [
      'TanStack-Table-vs-AG-Grid-vs-RevoGrid-at-a-glance',
      'The-editable-React-table-we-are-comparing',
      '_1-Building-the-editable-table-with-TanStack-Table',
    ],
  },
];

const sitemap = readFileSync(new URL('sitemap.xml', dist), 'utf8');
const sitemapEntries = new Map(
  [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, entry]) => [
    entry.match(/<loc>(.*?)<\/loc>/)?.[1],
    entry.match(/<lastmod>(.*?)<\/lastmod>/)?.[1],
  ]),
);
const comparisonSection = readFileSync(new URL('llms.txt', dist), 'utf8')
  .split(/^## Library comparisons\s*$/m)[1]
  ?.split(/^## /m)[0];
const comparisonLinks = comparisonSection?.split('\n') ?? [];

for (const { slug, yearSensitive, fragments } of articles) {
  test(`${slug}: refresh retains canonical, metadata, and section links`, () => {
    const html = readFileSync(new URL(`blog/${slug}.html`, dist), 'utf8');
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    const url = `https://rv-grid.com/blog/${slug}`;
    assert.ok(title, 'Missing title');
    const canonicals = [...html.matchAll(/<link\b[^>]*rel="canonical"[^>]*>/g)];
    assert.equal(canonicals.length, 1);
    assert.ok(canonicals[0][0].includes(`href="${url}"`));
    assert.equal([...html.matchAll(/<h1\b/g)].length, 1);
    const schemas = [
      ...html.matchAll(
        /<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
      ),
    ]
      .map(([, body]) => JSON.parse(body))
      .flatMap((node) =>
        Array.isArray(node) ? node : node['@graph'] || [node],
      );
    const article = schemas.filter((node) =>
      ['Article', 'BlogPosting', 'TechArticle'].includes(node['@type']),
    );
    assert.equal(article.length, 1);
    assert.ok(article[0].author?.name, 'Missing article author');
    assert.ok(article[0].datePublished, 'Missing original publication date');
    assert.ok(article[0].dateModified, 'Missing modification date');
    assert.equal(
      sitemapEntries.get(url)?.slice(0, 10),
      article[0].dateModified.slice(0, 10),
      'Sitemap lastmod must match the article modification date',
    );
    assert.equal(
      comparisonLinks.filter((line) => line.endsWith(`](${url})`)).length,
      1,
      'Expected one canonical link in the AI index comparison section',
    );
    assert.ok(
      Date.parse(article[0].dateModified) >=
        Date.parse(article[0].datePublished),
    );
    assert.ok(
      Date.parse(article[0].dateModified) <= Date.now() + 86400000,
      'Do not future-date article',
    );
    assert.ok(
      schemas.filter((node) => node['@type'] === 'FAQPage').length <= 1,
      'Duplicate FAQ schema',
    );
    if (yearSensitive) {
      assert.match(title, /20(?:2[7-9]|[3-9]\d)/);
      assert.match(article[0].headline, /20(?:2[7-9]|[3-9]\d)/);
      assert.doesNotMatch(title, /\b2026\b/);
    }
    const ids = new Set(
      [...html.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => id),
    );
    for (const [, href] of html.matchAll(/href="#([^" ]+)"/g)) {
      assert.ok(
        ids.has(decodeURIComponent(href)),
        `Broken same-page link #${href}`,
      );
    }
    for (const fragment of fragments) {
      assert.ok(ids.has(fragment), `Missing legacy section #${fragment}`);
    }
  });
}

test('article covers, workbook evidence, and revision dates are published', () => {
  const covers = [
    ['best-js-datagrid-in-2026', 'javascript-data-grid-social.webp'],
    ['top-5-react-datagrid-libraries-2026', 'react-data-grid-comparison.webp'],
    ['top-5-vue-data-grid-libraries-2026', 'vue-data-grid-workbook-cover.webp'],
  ];
  for (const [slug, image] of covers) {
    const html = readFileSync(new URL(`blog/${slug}.html`, dist), 'utf8');
    assert.ok(
      html.includes(
        `property="og:image" content="https://rv-grid.com/blog/${image}"`,
      ),
      `Missing social cover for ${slug}`,
    );
    assert.ok(readFileSync(new URL(`blog/${image}`, dist)).length);
  }

  const roundup = readFileSync(
    new URL('blog/best-js-datagrid-in-2026.html', dist),
    'utf8',
  );
  assert.match(
    roundup,
    /<img[^>]+javascript-grid-excel-cell-types\.webp[^>]+alt="/,
  );
  assert.match(
    roundup,
    /<table[^>]+tabindex="0"[^>]+aria-label="Spreadsheet round-trip results by grid"/,
  );
  assert.ok(
    readFileSync(new URL('blog/javascript-grid-excel-cell-types.webp', dist))
      .length,
  );

  const runs = JSON.parse(
    readFileSync(
      new URL('benchmarks/spreadsheet-round-trip/current-results.json', dist),
      'utf8',
    ),
  );
  const packages = JSON.parse(
    readFileSync(new URL('../../../package.json', import.meta.url), 'utf8'),
  ).dependencies;
  assert.equal(runs.revogridCore, packages['@revolist/revogrid']);
  assert.equal(runs.revogridPro, packages['@revolist/revogrid-pro']);
  assert.equal(runs.runs.length, 10);
  assert.ok(runs.runs.every((run) => run.workbookRows === 100));
  assert.ok(
    runs.runs
      .filter((run) => run.name.endsWith('Typed'))
      .every((run) => run.numericAmounts === 100 && run.dateCells === 100),
  );
  assert.ok(
    roundup.includes(
      `RevoGrid Core ${runs.revogridCore} + Pro ${runs.revogridPro}`,
    ),
  );
  assert.ok(
    roundup.includes('/benchmarks/spreadsheet-round-trip/current-exports.zip'),
  );

  const guide = 'blog/high-performance-javascript-excel-data-grid';
  const guideHtml = readFileSync(new URL(`${guide}.html`, dist), 'utf8');
  assert.match(guideHtml, /"dateModified":"2026-12-26"/);
  assert.match(guideHtml, /"datePublished":"2026-08-26"/);
  assert.ok(
    sitemapEntries
      .get(`https://rv-grid.com/${guide}`)
      ?.startsWith('2026-12-26'),
  );
});
