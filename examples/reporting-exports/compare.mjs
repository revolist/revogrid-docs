import { writeFile } from 'node:fs/promises';
import puppeteer from 'puppeteer-core';
import { input, generate, verify, formats } from './reports.mjs';
const rows = input(1000);
await writeFile(
  'results/charges.csv',
  [
    'Reference,Team,Service,Cents',
    ...rows.map((r) => [r.id, r.team, r.service, r.cents].join(',')),
  ].join('\n'),
);

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH,
});
const results = {
  node: process.version,
  browser: await browser.version(),
  inputRows: rows.length,
  pdf: {},
  xlsx: {},
};

try {
  for (const [name, format] of Object.entries(formats)) {
    if (name === 'exceljs-summary') continue;
    const { bytes } = await generate(name, rows, browser);
    results[format][name] = await verify(name, bytes, rows);
    await writeFile('results/' + name + '.' + format, bytes);
  }
  console.log(results);
  await writeFile(
    'results/results.json',
    JSON.stringify(results, null, 2) + '\n',
  );
} finally {
  await browser.close();
}
