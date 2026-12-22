import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const dist =
  process.env.DOCS_DIST_DIR ||
  fileURLToPath(new URL('../../../.vitepress/dist/', import.meta.url));
const read = (page) => readFileSync(join(dist, page + '.html'), 'utf8');

test('Gantt comparison styles stay inside the vendor example', () => {
  for (const page of ['index', 'gantt', 'blog/best-js-gantt-in-2026']) {
    const html = read(page);
    const styles = [
      ...html.matchAll(/<link\b[^>]*rel="[^"]*\bstylesheet\b[^"]*"[^>]*>/g),
    ].map(([tag]) => tag);
    assert.ok(
      styles.some((tag) => tag.includes('/assets/style.')),
      page,
    );
    assert.ok(
      styles.every((tag) => !tag.includes('frappe-gantt')),
      page,
    );
  }
});

test('the Gantt hub links directly to the three runnable framework sections', () => {
  const hub = read('gantt');
  for (const framework of ['react', 'angular', 'vue']) {
    const path = 'gantt/' + framework + '-gantt-component';
    assert.ok(hub.includes('href="/' + path + '#starter"'), path);
    const guide = read(path);
    assert.match(guide, /id="starter"/);
    assert.match(guide, /Download project/);
    assert.match(guide, /projectStorage/);
  }
});

test('resource Gantt search landing page connects the planner and both hands-on guides', () => {
  const page = read('gantt/resource-planning');
  assert.match(
    page,
    /<title>Resource Gantt Chart for Workload and Capacity Planning/,
  );
  assert.match(page, /<h1[^>]*>Resource Gantt Chart/);
  assert.match(page, /id="interactive-resource-planner"/);
  assert.doesNotMatch(page, /<p>:{3,}<\/p>/);
  assert.match(page, /resource-planning\.webp\?v=pace-4133/);
  assert.match(
    read('gantt'),
    /href="\/gantt\/resource-planning"[^>]*>\s*Resource Gantt Chart/,
  );
  for (const [guide, anchor] of [
    ['resource-scheduling', 'compare-what-if-schedules-for-a-shared-lab'],
    [
      'professional-services-gantt',
      'read-workload-and-utilization-across-projects',
    ],
  ]) {
    assert.ok(page.includes('href="/gantt/' + guide + '#' + anchor + '"'));
    const article = read('gantt/' + guide);
    assert.ok(article.includes('id="' + anchor + '"'));
    assert.ok(
      article.includes(
        'href="/gantt/resource-planning#interactive-resource-planner"',
      ),
    );
  }
});
