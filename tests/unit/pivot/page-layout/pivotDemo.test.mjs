import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const landingSource = readFileSync(
  new URL('../../../../pivot/PivotPageLayout.vue', import.meta.url),
  'utf8',
);
const demoSource = readFileSync(
  new URL('../../../../demo/pivot.md', import.meta.url),
  'utf8',
);

test('the product page goes from the Pivot hero directly to the features', () => {
  assert.match(
    landingSource,
    /<PivotHeroSection\b[^>]*\/>\s*<PivotFeaturesSection\b/,
  );
  assert.doesNotMatch(landingSource, /\bPivotDemo\b/);
});

test('the standalone Pivot demo mounts the shared interactive workspace', () => {
  assert.match(
    demoSource,
    /import PivotShowcase from '@revogrid-demos\/pro-advanced-pivot\/src\/pivot\.vue'/,
  );
  assert.match(
    demoSource,
    /<DemoPageLayout demo-id="pivot"[^>]*>[\s\S]*?<PivotShowcase\s*\/>/,
  );
});
