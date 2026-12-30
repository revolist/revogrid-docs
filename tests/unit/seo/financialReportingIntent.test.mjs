import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const read = (file) => readFileSync(new URL(file, root), 'utf8');
const landing = read('financial-reporting.md');
const integration = read(
  '.vitepress/theme/components/financial-reporting/financial-integration.ts',
);
const audit = read('guide/financial-reporting-capabilities.md');

test('reporting landing distinguishes its reconciled data from the scale fixture', () => {
  assert.match(
    read(
      '.vitepress/theme/components/financial-reporting/FinancialLandingExamples.vue',
    ),
    /separate\s+million-posting ledger simulation/,
  );
  assert.match(landing, /separate synthetic million-posting ledger/);
  assert.match(landing, /not the reconciled statement dataset/);
  assert.match(landing, /not a production memory or throughput guarantee/);
  assert.doesNotMatch(landing, /million lines, all on one set of numbers/);
  assert.match(audit, /local provider|local data provider/);
  assert.match(audit, /cannot infer unloaded rows/);
  assert.match(
    landing,
    /exporting unloaded rows to Excel requires an application or server export/,
  );
});

test('the Core sample and application financial responsibilities are explicit', () => {
  assert.match(
    landing,
    /Your application owns the journal data, chart of accounts, financial calculations, authorization and persistence/,
  );
  assert.match(
    landing,
    /read-only statement with Core using the generated sample/,
  );
  assert.match(
    landing,
    /Replace the sample data model in your own integration/,
  );
  assert.match(landing, /createFinancialModel\(\)\.report/);
  assert.match(integration, /Start with the generated sample journal/);
  assert.match(integration, /read-only Core statement/);
  assert.match(
    integration,
    /Pro trial for the full application’s licensed features/,
  );
  assert.match(integration, /@revolist\/rv-pro-trial/);
});

test('canonical and buyer navigation remain on existing primary destinations', () => {
  assert.equal((landing.match(/rel: canonical/g) || []).length, 1);
  assert.match(landing, /href: https:\/\/rv-grid\.com\/financial-reporting/);
  assert.match(
    landing,
    /href="\/demo\/financial-reporting">Open the application/,
  );
  assert.match(landing, /href="#install">See how it is built/);
  assert.match(landing, /href="\/trial">Start free trial/);
  assert.match(landing, /href: '\/guide\/financial-reporting-capabilities'/);
  assert.match(
    landing,
    /href="\/blog\/build-financial-reporting-application-javascript"/,
  );
});

test('the financial reporting landing names the developer task and framework examples', () => {
  assert.match(
    landing,
    /^title: Financial Reporting Data Grid for JavaScript & React \| RevoGrid$/m,
  );
  assert.match(landing, /title="JavaScript Data Grid for Financial Reporting"/);
  assert.match(landing, /React, Vue, Angular, Svelte or JavaScript/);
});

test('related articles and guides link directly to the product landing', () => {
  for (const file of [
    'blog/top-5-react-datagrid-libraries-2026.md',
    'blog/build-financial-reporting-application-javascript.md',
    'blog/revogrid-vs-ag-grid-financial-reporting.md',
    'blog/financial-ledger-excel-export-javascript.md',
    'guide/financial-reporting-capabilities.md',
    'pivot/use-cases/financial-reporting.md',
  ]) {
    assert.match(read(file), /\[[^\]]+\]\(\/financial-reporting\)/, file);
  }
});
