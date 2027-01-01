import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';

const html = readFileSync(
  resolve(process.env.DOCS_DIST_DIR || '.vitepress/dist', 'pricing.html'),
  'utf8',
).replace(/<!--[\s\S]*?-->/g, '');

test('built pricing page exposes the quote action and email fallback before hydration', () => {
  const region = html.match(
    /<section\b[^>]*aria-labelledby="team-quote-title"[^>]*>[\s\S]*?<\/section>/,
  );
  assert.ok(region, 'Team quotation section is present in the built page');
  assert.match(
    region[0],
    /<button\b[^>]*type="button"[^>]*>\s*Request a team quote\s*<\/button>/,
  );
  // The dialog needs Vue; the mailto fallback works even without JavaScript.
  assert.match(region[0], /<button\b[^>]*\sdisabled(?=[\s=>])/);
  assert.match(region[0], /href="mailto:contact@revolist\.eu\?subject=/);
  assert.ok(html.indexOf(region[0]) < html.indexOf('pricing-break-even-title'));
  assert.match(html, /href="https:\/\/buy\.stripe\.com\//);
  assert.match(
    html,
    /href="\/enterprise"[^>]*>\s*Team quote checklist\s*<\/a>/,
  );
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert.match(
    html,
    /rel="canonical"[^>]*href="https:\/\/rv-grid\.com\/pricing"/,
  );
});
