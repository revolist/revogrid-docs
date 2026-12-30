import { spawnSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { formats, generate, input, verify } from './reports.mjs';

const trials = 3;
const sizes = [1000, 10000, 100000];
const folder = 'results/timings';
const save = (path, data) =>
  writeFile(path, JSON.stringify(data, null, 2) + '\n');
const file = (name, size) => folder + '/' + name + '-' + size + '.json';
async function measure(name, size) {
  const browser = ['ag-grid', 'puppeteer'].includes(name)
    ? await puppeteer.launch({
        executablePath: process.env.CHROME_PATH,
        protocolTimeout: 240000,
      })
    : null;
  try {
    const rows = input(size);
    const run = async (records) => {
      const { ms, bytes, phases } = await generate(name, records, browser, {
        tagged: false,
      });
      const output = await verify(name, bytes, records);
      return { ms: Number(ms.toFixed(2)), ...phases, ...output };
    };
    await run(input(1000));
    const samples = [];
    for (let i = 0; i < trials; i++) {
      global.gc();
      const sample = await run(rows);
      samples.push(sample);
      console.log(
        name,
        size,
        i + 1,
        sample.ms + ' ms',
        sample.bytes + ' bytes',
      );
    }
    const medianMs = samples.map((s) => s.ms).sort((a, b) => a - b)[1];
    await save(file(name, size), {
      name,
      format: formats[name],
      size,
      browser: await browser?.version(),
      medianMs,
      samples,
    });
  } finally {
    await browser?.close();
  }
}

async function benchmark() {
  await mkdir(folder, { recursive: true });
  const pkg = JSON.parse(await readFile('package.json', 'utf8'));
  const report = {
    started: new Date().toISOString(),
    node: process.version,
    platform: os.platform(),
    release: os.release(),
    cpu: os.cpus()[0].model,
    ramGiB: Math.round(os.totalmem() / 2 ** 30),
    versions: pkg.dependencies,
    warmupRows: 1000,
    trials,
    puppeteerTagged: false,
    puppeteerMaxRowsPerSection: 10000,
    cases: [],
  };
  const names = process.argv.slice(2);
  for (const size of sizes) {
    for (const name of names.length ? names : Object.keys(formats)) {
      if (!(name in formats)) throw Error('Unknown report: ' + name);
      console.log('Starting', name, size);
      const child = spawnSync(
        process.execPath,
        [
          '--expose-gc',
          fileURLToPath(import.meta.url),
          '--case',
          name,
          String(size),
        ],
        { stdio: 'inherit' },
      );
      if (child.status !== 0)
        throw Error(
          name + ' ' + size + ' failed: ' + (child.signal || child.status),
        );
      report.cases.push(JSON.parse(await readFile(file(name, size), 'utf8')));
      await save(
        names.length
          ? 'results/timings-' + names.join('-') + '.json'
          : 'results/timings.json',
        report,
      );
    }
  }
}
if (process.argv[2] === '--case')
  await measure(process.argv[3], Number(process.argv[4]));
else await benchmark();
