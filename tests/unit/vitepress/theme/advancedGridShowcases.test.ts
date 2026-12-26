import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { ADVANCED_GRID_SHOWCASES } from '../../../../commercial/advancedGridShowcases.ts';
import { PRODUCT_CATALOG } from '../../../../commercial/productCatalog.ts';
import { getDemoPageConfig } from '../../../../.vitepress/theme/demoPageLayout.ts';
import { getDemoSources } from '../../../../.vitepress/theme/demoSources.ts';

test('advanced grid showcases have a working docs route and framework source entries', () => {
  assert.equal(
    new Set(ADVANCED_GRID_SHOWCASES.map((example) => example.id)).size,
    12,
  );
  for (const showcase of ADVANCED_GRID_SHOWCASES) {
    const { id, title } = showcase;
    const demo = PRODUCT_CATALOG.demos[id];
    const slug = 'slug' in showcase ? showcase.slug : id;
    assert.equal(demo.pageUrl, `/demo/${slug}`);
    assert.equal(getDemoPageConfig(id).title, title);
    const page = readFileSync(
      new URL(`../../../../demo/${slug}.md`, import.meta.url),
      'utf8',
    );
    assert.match(page, new RegExp(`<DemoPageLayout demo-id="${id}"(?:\\s|>)`));
    const sources = getDemoSources(id);
    // Each route imports a real Vue entry from the same registered source
    // graph. Demand Forecast uses a standalone package, unlike the other
    // showcases under pro-advanced-grids/src/examples.
    const entry = page.match(
      /const (\w+) = defineAsyncComponent\(\(\) =>\s*import\('@revogrid-demos\/([^']+\.vue)'\)\s*\)/,
    );
    assert.ok(entry, `${id}: embedded Vue entry import`);
    const [, component, sourcePath] = entry;
    assert.ok(
      sources.vue.files.some((file) => file.path === sourcePath),
      `${id}: actual Vue entry ${sourcePath} is registered`,
    );
    assert.ok(
      existsSync(
        new URL(`../../../../revogrid-demos/${sourcePath}`, import.meta.url),
      ),
      `${id}: actual Vue entry exists`,
    );
    assert.match(
      page,
      new RegExp(`<${component}(?:\\s|>)`),
      `${id}: embedded view`,
    );
    for (const framework of ['vue', 'ts', 'react', 'angular'] as const) {
      assert.ok(sources[framework].files.length > 0, `${id}: ${framework}`);
    }
  }
});

test('the former campaign route redirects to Ads Analytics', () => {
  const redirects = readFileSync(
    new URL('../../../../public/_redirects', import.meta.url),
    'utf8',
  );
  assert.match(
    redirects,
    /^\/demo\/campaign-performance \/demo\/ads-analytics 301$/m,
  );
  assert.match(
    redirects,
    /^\/demo\/campaign-performance\/ \/demo\/ads-analytics 301$/m,
  );
  assert.match(
    redirects,
    /^\/demo\/product-kpis \/demo\/sales-performance 301$/m,
  );
  assert.match(
    redirects,
    /^\/demo\/product-kpis\/ \/demo\/sales-performance 301$/m,
  );
  assert.match(
    redirects,
    /^\/demo\/service-visits \/demo\/visit-planner 301$/m,
  );
  assert.match(
    redirects,
    /^\/demo\/service-visits\/ \/demo\/visit-planner 301$/m,
  );
  assert.match(
    redirects,
    /^\/demo\/job-schedule \/demo\/crew-timesheets 301$/m,
  );
  assert.match(
    redirects,
    /^\/demo\/job-schedule\/ \/demo\/crew-timesheets 301$/m,
  );
  assert.match(
    redirects,
    /^\/demo\/venue-changeover \/demo\/crew-timesheets 301$/m,
  );
  assert.match(
    redirects,
    /^\/demo\/venue-changeover\/ \/demo\/crew-timesheets 301$/m,
  );
  assert.match(
    redirects,
    /^\/demo\/category-forecast \/demo\/demand-forecast 301$/m,
  );
  assert.match(
    redirects,
    /^\/demo\/category-forecast\/ \/demo\/demand-forecast 301$/m,
  );
});
