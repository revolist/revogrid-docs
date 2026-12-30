import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const article = await readFile(new URL('../../../blog/build-pivot-grid.md', import.meta.url), 'utf8');
const helper = article.match(/```js\n(\/\/ cross-tab\.js\n[\s\S]*?)\n```/)?.[1];
assert.ok(helper, 'the custom model must be executable from the published article');
const { facts, buildCrossTab } = await import(`data:text/javascript,${encodeURIComponent(helper)}`);

test('original three facts reconcile at each region and product, with a pinned grand total', () => {
  const { columns, rows, pinnedBottomSource } = buildCrossTab(facts);
  assert.deepEqual(columns.map(({ prop, name }) => [prop, name]), [
    ['region', 'Region'], ['value0', 'SaaS'], ['value1', 'Services'], ['total', 'Total'],
  ]);
  assert.deepEqual(rows, [
    { region: 'Europe', value0: 12000, value1: 8000, total: 20000 },
    { region: 'US', value0: 16000, value1: 0, total: 16000 },
  ]);
  assert.deepEqual(pinnedBottomSource, [{ region: 'Grand total', value0: 28000, value1: 8000, total: 36000 }]);
});

test('filtering before aggregation recalculates totals and available columns without modifying facts', () => {
  const original = structuredClone(facts);
  const europe = buildCrossTab(facts.filter(record => record.region === 'Europe'));
  assert.equal(europe.rows.length, 1);
  assert.equal(europe.pinnedBottomSource[0].total, 20000);
  const us = buildCrossTab(facts.filter(record => record.region === 'US'));
  assert.deepEqual(us.columns.map(col => col.name), ['Region', 'SaaS', 'Total']);
  assert.equal(us.pinnedBottomSource[0].total, 16000);
  assert.deepEqual(facts, original);
  assert.equal(buildCrossTab(facts).pinnedBottomSource[0].total, 36000);
  assert.deepEqual(buildCrossTab([]).pinnedBottomSource, [{ region: 'Grand total', total: 0 }]);
});

test('duplicate and negative facts aggregate; arbitrary product names cannot overwrite totals', () => {
  const { rows, pinnedBottomSource } = buildCrossTab([
    { region: 'A', product: 'total', revenue: 10 },
    { region: 'A', product: 'total', revenue: -2 },
    { region: 'A', product: '__proto__', revenue: 0 },
    { region: 'B', product: '__proto__', revenue: 3 },
  ]);
  assert.deepEqual(rows, [
    { region: 'A', value0: 0, value1: 8, total: 8 },
    { region: 'B', value0: 3, value1: 0, total: 3 },
  ]);
  assert.deepEqual(pinnedBottomSource, [{ region: 'Grand total', value0: 3, value1: 8, total: 11 }]);
  assert.throws(() => buildCrossTab([{ region: 'A', product: 'X', revenue: NaN }]), /safe integer/);
});

test('safe integer facts cannot silently overflow group, row, product or report sums', () => {
  const max = Number.MAX_SAFE_INTEGER;
  const fact = (region, product, revenue) => ({ region, product, revenue });
  // Group overflow followed by cancellation would otherwise incorrectly return 1, not 2.
  assert.throws(() => buildCrossTab([fact('A', 'X', max), fact('A', 'X', 2), fact('A', 'X', -max)]), /safe integer range/);
  assert.throws(() => buildCrossTab([fact('A', 'X', -max), fact('A', 'Y', -2)]), /safe integer range/);
  assert.throws(() => buildCrossTab([fact('A', 'X', max), fact('B', 'X', 2)]), /safe integer range/);
  assert.throws(() => buildCrossTab([fact('A', 'X', max), fact('B', 'Y', 2)]), /safe integer range/);
  assert.deepEqual(buildCrossTab([fact('A', 'X', max), fact('A', 'X', -max)]).pinnedBottomSource,
    [{ region: 'Grand total', value0: 0, total: 0 }]);
});

test('article distinguishes Core and Trial evaluation, with one evergreen canonical', () => {
  assert.equal((article.match(/href: https:\/\/rv-grid\.com\/blog\/build-pivot-grid/g) ?? []).length, 1);
  assert.equal((article.match(/^# /gm) ?? []).length, 1);
  assert.match(article, /MIT-licensed RevoGrid Core/);
  assert.match(article, /RevoGrid Pro Advanced/);
  assert.match(article, /@revolist\/revogrid@4\.35\.0/);
  assert.match(article, /@revolist\/pivot-trial@4\.13\.4/);
  assert.match(article, /version: 2/);
  assert.match(article, /grid\.getPlugin\(PivotPlugin\)/);
});
