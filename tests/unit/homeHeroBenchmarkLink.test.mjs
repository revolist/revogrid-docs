import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const homeSource = readFileSync(
  new URL('../../index.md', import.meta.url),
  'utf8',
);
const benchmark = JSON.parse(
  readFileSync(
    new URL('../../public/benchmarks/result.json', import.meta.url),
    'utf8',
  ),
);

test('homepage claim matches the published Chromium scrolling benchmark', () => {
  const workload = benchmark.results.find(
    (result) => result.rowCount === 1_000_000 && result.columnCount === 100,
  );
  assert.ok(workload);
  assert.match(benchmark.browser, /^Chromium /);
  const fps = Math.round(
    workload.statistics.scrollDisplayedFramesPerSecond.median,
  );
  assert.ok(
    homeSource.includes(
      `benchmarkClaim: Our 1M-row grid scrolled at ${fps} FPS (median).`,
    ),
  );
});
