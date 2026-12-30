import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import os from 'node:os';
import { unzipSync } from 'fflate';
import puppeteer from 'puppeteer-core';
import { checkWorkbook, input, report } from './reports.mjs';

const pivot = process.env.PIVOT_BUNDLE;
assert(
  pivot && process.env.PIVOT_BUILD,
  'Set PIVOT_BUNDLE and PIVOT_BUILD. See README.md',
);
const bundles = {
  revogrid: pivot,
  'ag-grid': 'node_modules/ag-grid-enterprise/dist/ag-grid-enterprise.min.js',
};
const trials = 5;
const sizes = [1000, 10000, 100000];
const round = (ms) => Number(ms.toFixed(2));
const hash = async (path) =>
  createHash('sha256')
    .update(await readFile(path))
    .digest('hex');

// Puppeteer serializes this function. Pass all data and configuration before starting the timer.
async function exportInPage(name, rowData, report) {
  let ready, bytes, destroy;
  const start = performance.now();
  if (name === 'revogrid') {
    const controller = window.RG.createPivotController({
      report,
      source: rowData,
    });
    const result = await controller.refresh();
    if (result.status !== 'committed') throw Error(result.status);
    ready = performance.now();
    bytes = controller.exportXlsx();
    destroy = () => controller.dispose();
  } else {
    const api = window.agGrid.createGrid(document.querySelector('#grid'), {
      columnDefs: [
        { field: 'team', rowGroup: true },
        { field: 'service', pivot: true },
        { field: 'cents', aggFunc: 'sum' },
      ],
      pivotMode: true,
      pivotRowTotals: 'after',
      grandTotalRow: 'bottom',
      rowData,
    });
    ready = performance.now();
    bytes = new Uint8Array(await api.getDataAsExcel().arrayBuffer());
    destroy = () => api.destroy();
  }
  const end = performance.now();
  window.output = bytes;
  destroy();
  return {
    prepareMs: ready - start,
    xlsxMs: end - ready,
    totalMs: end - start,
  };
}

async function measure(browser, name, rows) {
  const page = await browser.newPage();
  try {
    await page.setContent('<div id="grid" style="height:500px"></div>');
    await page.addScriptTag({ path: bundles[name] });
    const time = await page.evaluate(exportInPage, name, rows, report);
    const data = await page.evaluate(() => window.output.toBase64());
    const bytes = Buffer.from(data, 'base64');
    // Both getters must use Store. Reject a compressed bundle before reporting any timing.
    unzipSync(bytes, {
      filter(part) {
        assert.equal(part.compression, 0, name + ' compressed ' + part.name);
        return false;
      },
    });
    const checks = await checkWorkbook(name, bytes, rows, {
      grandTotals: true,
    });
    const timings = Object.fromEntries(
      Object.entries(time).map(([k, v]) => [k, round(v)]),
    );
    return { ...timings, ...checks };
  } finally {
    await page.close();
  }
}

function summarize(name, size, samples) {
  const median = (key) =>
    samples.map((s) => s[key]).sort((a, b) => a - b)[Math.floor(trials / 2)];
  return {
    name,
    size,
    median: {
      prepareMs: median('prepareMs'),
      xlsxMs: median('xlsxMs'),
      totalMs: median('totalMs'),
      bytes: median('bytes'),
    },
    samples,
  };
}

const pkg = JSON.parse(
  await readFile('node_modules/ag-grid-enterprise/package.json', 'utf8'),
);
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH,
});
try {
  const result = {
    started: new Date().toISOString(),
    browser: await browser.version(),
    node: process.version,
    cpu: os.cpus()[0].model,
    ramGiB: Math.round(os.totalmem() / 2 ** 30),
    platform: os.platform(),
    builds: {
      revogrid: { version: process.env.PIVOT_BUILD, sha256: await hash(pivot) },
      'ag-grid': {
        version: pkg.version,
        sha256: await hash(bundles['ag-grid']),
      },
    },
    trials,
    warmupRows: 1000,
    grandTotals: true,
    compression: false,
    pivotReport: report,
    cases: [],
  };
  for (const size of sizes) {
    const rows = input(size);
    const samples = { revogrid: [], 'ag-grid': [] };
    const names = Object.keys(samples);
    for (const name of names)
      await measure(browser, name, input(result.warmupRows));
    for (let i = 0; i < trials; i++) {
      for (const name of i % 2 ? [...names].reverse() : names) {
        const sample = await measure(browser, name, rows);
        samples[name].push(sample);
        console.log(size, name, i + 1, sample.totalMs, sample.bytes);
      }
    }
    for (const name of names)
      result.cases.push(summarize(name, size, samples[name]));
  }
  await writeFile(
    'results/grid-timings.json',
    JSON.stringify(result, null, 2) + '\n',
  );
  console.table(
    result.cases.map(({ name, size, median }) => ({ name, size, ...median })),
  );
} finally {
  await browser.close();
}
