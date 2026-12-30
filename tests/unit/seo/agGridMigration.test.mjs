import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import test from 'node:test';

const source = readFileSync(
  new URL('../../../blog/migrating-from-ag-grid-to-revogrid.md', import.meta.url),
  'utf8',
);

// Exercise the exact TypeScript helper published in the article. The types are
// stripped only because the helpers have no runtime imports or dependencies.
async function readSnippet(filename) {
  const fence = source.split(`\x60\x60\x60ts\n// ${filename}\n`)[1];
  assert.ok(fence, `Missing ${filename} code snippet`);
  const snippet = fence.split('\n\x60\x60\x60')[0];
  const javascript = stripTypeScriptTypes(snippet);
  return import(`data:text/javascript,${encodeURIComponent(javascript)}`);
}

const { toRevoColumn } = await readSnippet('migration-column.ts');
const { committedPatches } = await readSnippet('migration-edits.ts');

test('first-pass AG Grid column conversion keeps even editable fields locked', () => {
  const result = toRevoColumn(
    { field: 'total', headerName: 'Total', editable: true, pinned: 'right', filter: 'agNumberColumnFilter' },
    { width: 140, minWidth: 100, maxWidth: 300, sortable: false },
  );
  assert.deepEqual(result, {
    prop: 'total', name: 'Total', size: 140, minSize: 100, maxSize: 300,
    pin: 'colPinEnd', readonly: true, sortable: false, filter: 'number',
  });
  assert.equal(toRevoColumn({ field: 'id' }).readonly, true);
  assert.equal(toRevoColumn({ field: 'id' }).sortable, true);
  assert.equal(toRevoColumn({ field: 'id' }).filter, false);
  assert.equal(toRevoColumn({ field: 'id', pinned: true }).pin, 'colPinStart');
  assert.equal(toRevoColumn({ field: 'id', sortable: undefined }, { sortable: false }).sortable, false);
});

test('temporary converter rejects options that would silently change a workflow', () => {
  for (const column of [
    { field: 'customer.name' },
    { headerName: 'Computed' },
    { field: 'total', editable: () => false },
    { field: 'total', valueGetter: () => 1 },
    { field: 'total', hide: true },
    { field: 'total', filter: true },
    { field: 'total', filter: 'agSetColumnFilter' },
    { field: 'total', cellEditor: 'agRichSelectCellEditor' },
    { field: 'total', colId: 'another-id' },
    { field: 'total', type: 'numberColumn' },
  ]) {
    assert.throws(() => toRevoColumn(column));
  }
  assert.throws(() => toRevoColumn({ field: 'total' }, { editable: () => false }));
});

test('single edits persist the model ID, never the sorted display index', () => {
  assert.deepEqual(committedPatches({
    rowIndex: 0, prop: 'total', val: 4200, model: { id: 'ORD-1002' },
  }), [{ id: 'ORD-1002', changes: { total: 4200 } }]);
  assert.throws(() => committedPatches({ rowIndex: 0, prop: 'total', val: 4200, model: {} }), /Missing row ID/);
});

test('range edits preserve each changed record and property or reject missing identity', () => {
  const range = {
    data: { 2: { total: 9000 }, 0: { total: 4200, customer: 'Globex' } },
    models: { 0: { id: 'ORD-1002' }, 2: { id: 'ORD-1003' } },
  };
  assert.deepEqual(committedPatches(range), [
    { id: 'ORD-1002', changes: { total: 4200, customer: 'Globex' } },
    { id: 'ORD-1003', changes: { total: 9000 } },
  ]);
  assert.throws(() => committedPatches({ ...range, models: { 0: { id: 'ORD-1002' } } }), /Missing row ID/);
});

test('migration article maintains the original canonical, publication and matching FAQ schema', () => {
  const schema = [...source.matchAll(/\n      (\{\n        "@context":.*?\n      \})/gs)]
    .map(([, json]) => JSON.parse(json));
  const article = schema.find(x => x['@type'] === 'Article');
  assert.equal(article.mainEntityOfPage['@id'], 'https://rv-grid.com/blog/migrating-from-ag-grid-to-revogrid');
  assert.equal(article.datePublished, '2026-06-17');
  assert.ok(article.dateModified > article.datePublished);
  const faq = schema.find(x => x['@type'] === 'FAQPage');
  const visible = source.split('\n## FAQ\n')[1];
  const entries = [...visible.matchAll(/^### (.+?)\n\n([\s\S]*?)(?=\n### |$)/gm)];
  assert.equal(faq.mainEntity.length, 7);
  assert.deepEqual(faq.mainEntity.map(x => x.name), entries.map(([, question]) => question));
  for (const [, question, answer] of entries) {
    assert.equal(faq.mainEntity.find(x => x.name === question).acceptedAnswer.text, answer.trim().replaceAll('`',''));
  }
});
