import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const dist =
  process.env.DOCS_DIST_DIR ||
  fileURLToPath(new URL('../../../.vitepress/dist/', import.meta.url));

const articleLinks = [
  {
    guide: 'guide/server-side-data.html',
    section: 'pagination-and-infinite-scrolling',
    article: 'javascript-data-grid-server-side-pagination-sorting-filtering',
    topic: /SQLite/i,
  },
  {
    guide: 'guide/clipboard.html',
    section: 'range-paste-event',
    article: 'react-spreadsheet-copy-paste-validation-undo-redo',
    topic: /paste/i,
  },
  {
    guide: 'guide/react/index.html',
    section: 'ssr-and-client-only-behavior',
    article: 'nextjs-editable-data-table',
    topic: /Next\.js/i,
  },
  {
    guide: 'guide/filters.html',
    section: 'pro-filtering',
    article: 'advanced-data-grid-filtering-ecommerce-project-management',
    topic: /filter/i,
  },
  {
    guide: 'guide/dash/dataframes.html',
    section: 'pandas-dataframes',
    article: 'high-performance-data-grid-for-dash',
    topic: /Dash/i,
  },
  {
    guide: 'pivot/react-pivot-table.html',
    section: 'react-integration-shape',
    article: 'react-pivot-table-large-datasets',
    topic: /React Pivot Table/i,
  },
  {
    guide: 'guide/react/index.html',
    section: 'related-guides',
    article: 'top-5-react-datagrid-libraries-2026',
    topic: /React data grids/i,
  },
  {
    guide: 'guide/angular/index.html',
    section: 'related-guides',
    article: 'top-5-angular-data-grid-libraries-2026',
    topic: /Angular data grids/i,
  },
  {
    guide: 'guide/vue3/index.html',
    section: 'related-guides',
    article: 'top-5-vue-data-grid-libraries-2026',
    topic: /Vue data grids/i,
  },
  {
    guide: 'gantt/critical-path.html',
    section: 'what-critical-path-calculation-depends-on',
    article: 'javascript-gantt-chart-dependencies',
    topic: /dependencies/i,
  },
  {
    guide: 'gantt/manufacturing-gantt.html',
    section: 'model-the-production-plan-as-operational-data',
    article: 'javascript-gantt-working-calendars',
    topic: /working calendar/i,
  },
];

function findLinks(html, href) {
  return [
    ...html.matchAll(/<a\b[^>]*\shref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi),
  ].filter(([, destination]) => destination === href);
}

function readPage(path) {
  const html = readFileSync(join(dist, path), 'utf8');
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];
  assert.ok(main, `Missing rendered main content in ${path}`);
  return main;
}

for (const { guide, section, article, topic } of articleLinks) {
  test(`${guide} links to ${article} in ${section}`, () => {
    const main = readPage(guide);
    const headings = [
      ...main.matchAll(/<h([2-6])\b[^>]*\sid="([^"]+)"[^>]*>/gi),
    ];
    const start = headings.findIndex(
      ([, , id]) => id.toLowerCase() === section,
    );
    assert.ok(start >= 0, `Missing guide section ${section}`);
    const heading = headings[start];
    const nextHeading = headings
      .slice(start + 1)
      .find(([, level]) => Number(level) <= Number(heading[1]));
    const sectionHtml = main.slice(heading.index, nextHeading?.index);

    const articleHref = `/blog/${article}`;
    const links = findLinks(main, articleHref);
    assert.equal(links.length, 1, `Expected one clean link to ${articleHref}`);
    const [anchor, , label] = links[0];
    assert.ok(
      sectionHtml.includes(anchor),
      'Link belongs in the relevant section',
    );
    assert.match(label.replace(/<[^>]*>/g, '').trim(), topic);
    assert.match(readPage(`blog/${article}.html`), /<h1\b/i);
  });
}

test('React Pivot retains the live demo, trial, and repository links', () => {
  const main = readPage('pivot/react-pivot-table.html');
  for (const href of [
    'https://pivot.rv-grid.com/demo/',
    '/trial',
    'https://github.com/revolist/pivot',
  ]) {
    assert.ok(main.includes(`href="${href}"`), `Missing Pivot link to ${href}`);
  }
});

test('Kanban resources link to the React and 50,000-task tutorials', () => {
  const main = readPage('kanban.html');
  const resources = main.match(
    /<section\b[^>]*\sid="kanban-resources"[^>]*>([\s\S]*?)<\/section>/i,
  )?.[1];
  assert.ok(resources, 'Missing the rendered Kanban resources section');
  for (const [article, topic] of [
    ['react-kanban-board-tutorial', /React Kanban board/i],
    ['virtualized-kanban-board-50000-tasks', /50,000 tasks/i],
  ]) {
    const href = `/blog/${article}`;
    const links = findLinks(main, href);
    assert.equal(links.length, 1, `Expected one clean link to ${href}`);
    const [anchor, , label] = links[0];
    assert.ok(resources.includes(anchor), 'Link belongs in Kanban resources');
    assert.match(label.replace(/<[^>]*>/g, '').trim(), topic);
    assert.match(readPage(`blog/${article}.html`), /<h1\b/i);
  }
});

for (const [article, fragment, topic] of [
  [
    'data-grid-undo-redo-external-store',
    'What-happens-when-the-source-changes-',
    /source changes/i,
  ],
  [
    'interactive-pivot-charts-javascript',
    'Complete-example-source',
    /complete example source/i,
  ],
  [
    'react-spreadsheet-copy-paste-validation-undo-redo',
    'react-inventory-demo',
    /demo/i,
  ],
]) {
  test(`${article} renders a link and target for #${fragment}`, () => {
    const path = `blog/${article}.html`;
    const html = readFileSync(join(dist, path), 'utf8');
    const main = readPage(path);
    const links = findLinks(html, `#${fragment}`);
    assert.ok(
      links.some(([, , label]) =>
        topic.test(label.replace(/<[^>]*>/g, '').trim()),
      ),
      `Missing visible link to #${fragment}`,
    );
    const ids = [...main.matchAll(/<[^<>]+\sid="([^"]*)"/g)];
    assert.equal(
      ids.filter(([, id]) => id === fragment).length,
      1,
      `Expected one rendered target for #${fragment}`,
    );
  });
}
