import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { featureTableGroups } from '../../../pro/featureTableData.ts';

const dist =
  process.env.DOCS_DIST_DIR ||
  fileURLToPath(new URL('../../../.vitepress/dist/', import.meta.url));

test('Pro capabilities appear in the initial HTML and agent export with plan context', () => {
  const html = readFileSync(resolve(dist, 'pro/feature-table.html'), 'utf8');
  const exported = readFileSync(resolve(dist, 'llms-full.txt'), 'utf8');
  const names = new Set(
    [...html.matchAll(/class="feature-name-text"[^>]*>([^<]+)</g)].map(
      ([, name]) => name.replaceAll('&amp;', '&').replaceAll('&#39;', "'"),
    ),
  );
  for (const group of featureTableGroups) {
    for (const feature of group.features) {
      assert.ok(names.has(feature.name), feature.name);
      const access = feature.accessNote || feature.supported.join(', ');
      assert.ok(access, feature.name);
      const status = feature.status === 'beta' ? ' (beta)' : '';
      assert.ok(
        exported.includes(`${feature.name}${status} — ${access}`),
        feature.name,
      );
    }
  }
});
