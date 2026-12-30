import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';

const dist = resolve(process.env.DOCS_DIST_DIR || '.vitepress/dist');
const html = readFileSync(resolve(dist, 'blog/datagrid.html'), 'utf8');

test('data grid article retains its canonical and both current and legacy section links', () => {
  assert.match(
    html,
    /rel="canonical"[^>]*href="https:\/\/rv-grid\.com\/blog\/datagrid"/,
  );
  assert.equal([...html.matchAll(/<h1\b/g)].length, 1);
  // Current and historical fragments surfaced in Search Console and existing links.
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => id);
  for (const id of [
    'Try-an-interactive-data-grid',
    'Data-Grid-vs-Data-Table',
    'data-grid-vs-data-table',
    'HTML-Tables-vs-Data-Grids',
    'html-tables-vs-data-grids',
    'HTML-Tables',
    'html-tables',
    'Data-Grid',
    'data-grid',
    'When-to-Use-a-Data-Grid-',
    'Common-Data-Grid-Features',
    'JavaScript-Data-Grid-Example',
    'javascript-data-grid-example',
    'Build-a-data-grid-in-your-framework',
    'What-Is-a-Data-Grid-Compare-It-With-an-HTML-Table',
    'What-Is-a-Data-Grid-When-to-Use-One-vs-a-Table',
    'CSS-HTML-Grids',
    'Data-Grid-vs-Data-Table-1',
    'When-an-HTML-Table-Is-Enough',
    'Should-You-Build-Your-Own-Data-Grid-',
    'Why-Not-Just-Generate-a-Data-Grid-With-AI-',
    'RevoGrid-is-a-Data-Grid',
  ]) {
    assert.equal(ids.filter((actual) => actual === id).length, 1, id);
  }
  for (const fragment of [
    'Data-Grid-vs-Data-Table',
    'JavaScript-Data-Grid-Example',
  ]) {
    assert.ok(html.includes(`href="#${fragment}"`), fragment);
  }
  const schemas = [
    ...html.matchAll(
      /<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
    ),
  ].map(([, text]) => JSON.parse(text));
  const article = schemas.find((schema) => schema['@type'] === 'Article');
  assert.equal(
    article.mainEntityOfPage['@id'],
    'https://rv-grid.com/blog/datagrid',
  );
  assert.equal(article.datePublished, '2025-03-18');
  assert.ok(article.dateModified >= article.datePublished);
});

test('data grid article offers a readable static example and attributable evaluation paths', () => {
  assert.match(
    html,
    /<table\b[^>]*>[\s\S]*?Review onboarding flow[\s\S]*?Fix CSV import errors[\s\S]*?Update help article[\s\S]*?<\/table>/,
  );
  for (const [action, href] of [
    ['article_datagrid_quickstart_js', '/guide/'],
    ['article_datagrid_quickstart_react', '/guide/react/'],
    ['article_datagrid_more_demos', '/demo/'],
    ['article_datagrid_excel_demo', '/demo/excel'],
    ['article_datagrid_pro_trial', '/trial'],
  ]) {
    assert.ok(
      [...html.matchAll(/<a\b[^>]*>/g)].some(
        ([tag]) =>
          tag.includes(`href="${href}"`) &&
          tag.includes(`data-demo-action="${action}"`),
      ),
      action,
    );
  }
});
