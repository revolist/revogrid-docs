import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import {
  createPivotController,
  parsePivotReport,
} from '@revolist/pivot/headless';
import { committed, value, print } from './model-values.mjs';

const report = {
  kind: 'revogrid:pivot.report',
  version: 1,
  aggregationSemantics: 'local',
  fields: [
    { id: 'region', sourceProp: 'region' },
    { id: 'sales', sourceProp: 'sales' },
  ],
  rows: ['region'],
  columns: [],
  filters: [],
  measures: [
    { id: 'sales-total', fieldId: 'sales', aggregator: 'sum', label: 'Sales' },
    {
      id: 'order-average',
      fieldId: 'sales',
      aggregator: 'avg',
      label: 'Average order',
    },
  ],
  totals: { grandTotal: true },
};
const source = [
  { region: 'North', sales: 10 },
  { region: 'South', sales: 20 },
  { region: 'South', sales: 20 },
  { region: 'South', sales: 20 },
];
const controller = createPivotController({
  report,
  source,
  resourceLimits: {
    maxSourceSlots: 100,
    maxExportDataCells: 1000,
    maxExportUtf8Bytes: 100_000,
    maxWorkbookXmlBytes: 200_000,
  },
});
try {
  // Construction is idle by default. Export only a successfully committed view.
  await committed(controller.refresh());
  const snapshot = controller.getSnapshot();
  const model = snapshot.view.model;
  const total = model.pinnedBottomSource[0];
  assert.equal(value(model, total, 'Sales'), 70);
  assert.equal(value(model, total, 'Average order'), 17.5);
  print(
    model.source.map((row) => ({
      Region: row.region,
      Sales: value(model, row, 'Sales'),
      'Average order': value(model, row, 'Average order'),
    })),
  );
  print('Grand total: sales 70; average order 17.5.');

  const csv = controller.exportCsv();
  const xlsx = controller.exportXlsx();
  const html = controller.buildPrintTable();
  const reportJson = controller.exportReportJson();
  assert.ok(
    csv.includes('North') && csv.includes('South') && csv.includes('17.5'),
  );
  assert.equal(xlsx[0], 0x50);
  assert.equal(xlsx[1], 0x4b);
  assert.ok(html.includes('<table'));
  assert.equal(parsePivotReport(reportJson).aggregationSemantics, 'local');
  await mkdir(new URL('./output/', import.meta.url), { recursive: true });
  for (const [name, content] of [
    ['sales.csv', csv],
    ['sales.xlsx', xlsx],
    ['sales.html', html],
    ['report.json', reportJson],
  ]) {
    await writeFile(new URL(`./output/${name}`, import.meta.url), content);
  }

  // A refused replacement must not turn an old model into a new successful result.
  let refused = false;
  try {
    const outcome = await controller.replaceSource(
      Array.from({ length: 101 }, () => ({ region: 'North', sales: 1 })),
    );
    refused = outcome.status === 'failed';
  } catch {
    refused = true;
  }
  assert.ok(refused);
  assert.equal(controller.getSnapshot().revision, snapshot.revision);
  assert.equal(controller.getSnapshot().view, snapshot.view);
  await committed(controller.replaceSource(source));
  print(
    'Wrote output/sales.csv, sales.xlsx, sales.html and report.json. Refusal and recovery verified.',
  );
} finally {
  controller.dispose();
}
