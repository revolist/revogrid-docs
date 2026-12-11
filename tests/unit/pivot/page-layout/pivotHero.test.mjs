import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { mergePivotPageConfig } from '../../../../pivot/page-layout/pivotPageConfig.ts';
import {
  overruns,
  records,
  total,
} from '../../../../pivot/page-layout/hero/budget.ts';

const pageSource = readFileSync(
  new URL('../../../../pivot/index.md', import.meta.url),
  'utf8',
);

test('the Pivot product page uses the shared tour and links to the live report', () => {
  assert.match(pageSource, /<PivotPageLayout \/>/);
  assert.doesNotMatch(pageSource, /^pivotLanding:/m);
  const { hero } = mergePivotPageConfig();
  assert.ok(hero.tour?.steps.answers);
  assert.equal(hero.actions[0].href, '/demo/pivot');
});

test('the budget fixture reconciles and identifies the cell highlighted in the answer', () => {
  assert.equal(records.length, 144);
  assert.deepEqual(total, {
    budget: 1_992_000,
    spent: 1_923_200,
    variance: -68_800,
  });
  assert.deepEqual(overruns[0], {
    workstream: 'Experience',
    region: 'EMEA',
    quarter: 2,
    variance: 22_700,
  });
});
