import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import ExcelJS from 'exceljs';
import * as XLSX from 'xlsx';

export async function makeFixture() {
  const book = new ExcelJS.Workbook();
  const sheet = book.addWorksheet('Orders');
  for (let i = 0; i < 100; i++) {
    const row = sheet.addRow([
      'Order-' + String(i + 1).padStart(3, '0'),
      10.25 + i,
      new Date(Date.UTC(2026, 0, i + 1)),
    ]);
    row.getCell(3).numFmt = 'yyyy-mm-dd';
  }
  await book.xlsx.writeFile('orders.xlsx');
  const source = XLSX.read(await fs.readFile('orders.xlsx'), {
    type: 'buffer',
    cellDates: true,
  }).Sheets.Orders;
  for (let i = 1; i <= 100; i++) {
    assert.equal(source['B' + i].t, 'n');
    assert.equal(source['C' + i].t, 'd');
  }
  const tsv = XLSX.utils.sheet_to_csv(source, { FS: '\t', RS: '\n' }).trimEnd();
  await fs.writeFile('orders.tsv', tsv + '\n');
  return { tsv, target: tsv.split('\n').map((row) => row.split('\t')) };
}
