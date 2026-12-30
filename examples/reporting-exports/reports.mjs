import assert from 'node:assert/strict';
import { copyFile, mkdir } from 'node:fs/promises';
import ExcelJS from 'exceljs';
import { unzipSync } from 'fflate';
import { PDFDocument } from 'pdf-lib';
import { jsPDF } from 'jspdf';
import { autoTable } from 'jspdf-autotable';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import pdfmake from 'pdfmake';
import fonts from 'pdfmake/fonts/Roboto.js';
import {
  charges,
  credit,
  money,
  total,
} from '../../blog/best-javascript-reporting-libraries/statement.mjs';

await mkdir('results', { recursive: true });
// Resolve the article's headless example against this project's trial packages.
await copyFile(
  '../../blog/best-javascript-reporting-libraries/parcel-pivot.mjs',
  'results/parcel-pivot.mjs',
);
const { parcelWorkbook, report } = await import('./results/parcel-pivot.mjs');
export { report };

export function input(size) {
  assert.equal(size % 8, 0);
  const rows = Array.from({ length: size / 8 }, (_, i) => {
    const shift = i % 125;
    const batch = String(i + 1).padStart(3, '0');
    return [...charges, credit].map((r) => ({
      ...r,
      // Move a few cents between teams to catch misplaced values across batches.
      cents:
        r.cents + (r.id === 'S-201' ? shift : r.id === 'S-205' ? -shift : 0),
      id: batch + '-' + r.id,
      team: r.team + ' ' + batch,
    }));
  }).flat();

  assert.equal(total(rows), (size / 8) * 15600);
  return rows;
}

const services = ['Express', 'Ground'];
function aggregate(rows) {
  const sums = new Map();
  for (const { team, service, cents } of rows) {
    if (!sums.has(team)) sums.set(team, { Express: 0, Ground: 0 });
    sums.get(team)[service] += cents;
  }
  return sums;
}

const headings = ['Reference', 'Team', 'Service', 'USD'];

function printData(rows) {
  const lines = rows.map((r) => [r.id, r.team, r.service, money(r.cents)]);
  const balance = ['Amount due', '', '', money(total(rows))];

  return { lines, balance };
}

export async function checkPdf(bytes, rows) {
  const { lines, balance } = printData(rows);
  const loading = getDocument({
    data: Uint8Array.from(bytes),
    useSystemFonts: true,
  });
  try {
    const pdf = await loading.promise;
    const pages = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      pages.push(
        content.items
          .map((item) => item.str)
          .join('')
          .replace(/\s/g, ''),
      );
    }
    const header = headings.join('');
    const headers = pages.filter((page) => page.startsWith(header)).length;
    const text = pages.join('').replaceAll(header, '');
    const expected = [...lines, balance].flat().join('').replace(/\s/g, '');
    const diff =
      text === expected
        ? -1
        : Array.from(text).findIndex((c, i) => c !== expected[i]);
    assert.ok(
      text === expected,
      'PDF mismatch at ' + diff + ': ' + text.slice(diff, diff + 70),
    );
    assert.equal(headers, pdf.numPages);
    assert.ok(pages.at(-1).endsWith('Amountdue' + money(total(rows))));

    return {
      bytes: bytes.length,
      pages: pdf.numPages,
      headers,
      matchingRows: lines.length,
      credits: text.split('-$24.00').length - 1,
      amountDue: money(total(rows)),
    };
  } finally {
    await loading.destroy();
  }
}

pdfmake.setUrlAccessPolicy(() => false);
pdfmake.addFonts(fonts);

async function makePdf(rows) {
  const { lines, balance } = printData(rows);
  const pdf = pdfmake.createPdf({
    pageSize: 'A4',
    pageMargins: 36,
    defaultStyle: { fontSize: 10 },
    content: [
      {
        layout: 'lightHorizontalLines',
        table: {
          headerRows: 1,
          dontBreakRows: true,
          widths: ['*', '*', '*', '*'],
          body: [[...headings], ...lines, balance],
        },
      },
    ],
  });

  return pdf.getBuffer();
}
function tablePdf(rows) {
  const { lines, balance } = printData(rows);
  const doc = new jsPDF({ format: 'a4', unit: 'pt', compress: true });
  autoTable(doc, {
    head: [headings],
    body: [...lines, balance],
    margin: 36,
    styles: { fontSize: 10, cellPadding: 3 },
    rowPageBreak: 'avoid',
    showHead: 'everyPage',
  });

  return new Uint8Array(doc.output('arraybuffer'));
}
// Bound the live DOM to 10,000 rows. Only the final section prints the balance.
async function printSection(page, lines, balance, tagged, start) {
  await page.setContent(`<style>
    @page {size:A4; margin:36pt} body {margin:0; font:10pt Arial}
    table {width:100%;border-collapse:collapse;text-align:left}
    td,th {padding:3pt;border-bottom:1px solid #ccc} tr {break-inside:avoid}
    </style><table><thead></thead><tbody></tbody></table>`);
  await page.evaluate(
    ([head, ...body]) => {
      function row(values) {
        const tr = document.createElement('tr');
        for (const value of values) tr.insertCell().textContent = value;
        return tr;
      }
      document.querySelector('thead').append(row(head));
      const fragment = document.createDocumentFragment();
      for (const values of body) fragment.append(row(values));
      document.querySelector('tbody').append(fragment);
    },
    balance ? [headings, ...lines, balance] : [headings, ...lines],
  );

  const printStart = performance.now();
  const bytes = await page.pdf({
    preferCSSPageSize: true,
    tagged,
    timeout: 180000,
  });
  const end = performance.now();
  return {
    bytes,
    ms: end - start,
    phases: {
      htmlMs: Number((printStart - start).toFixed(2)),
      printMs: Number((end - printStart).toFixed(2)),
    },
  };
}

async function browserPdf(browser, page, rows, tagged, start) {
  const size = 10000;
  const { lines, balance } = printData(rows);
  if (lines.length <= size)
    return printSection(page, lines, balance, tagged, start);
  const output = await PDFDocument.create();
  let htmlMs = 0,
    printMs = 0;
  for (let i = 0; i < lines.length; i += size) {
    const sectionPage = i === 0 ? page : await browser.newPage();
    try {
      const section = await printSection(
        sectionPage,
        lines.slice(i, i + size),
        i + size >= lines.length ? balance : null,
        tagged,
        i === 0 ? start : performance.now(),
      );
      htmlMs += section.phases.htmlMs;
      printMs += section.phases.printMs;
      const pdf = await PDFDocument.load(section.bytes);
      const pages = await output.copyPages(pdf, pdf.getPageIndices());
      for (const copy of pages) output.addPage(copy);
    } finally {
      await sectionPage.close();
    }
  }
  const bytes = await output.save();
  const ms = performance.now() - start;
  return {
    bytes,
    ms,
    phases: {
      sections: Math.ceil(lines.length / size),
      htmlMs: Number(htmlMs.toFixed(2)),
      printMs: Number(printMs.toFixed(2)),
      pageSetupAndMergeMs: Number((ms - htmlMs - printMs).toFixed(2)),
    },
  };
}

async function gridPage(browser) {
  const page = await browser.newPage();
  await page.setContent('<div id="grid" style="height:500px"></div>');
  await page.addScriptTag({
    path: 'node_modules/ag-grid-enterprise/dist/ag-grid-enterprise.min.js',
  });

  return page;
}

async function customWorkbook(rows, details) {
  const sums = aggregate(rows);
  const book = new ExcelJS.Workbook();
  const summary = book.addWorksheet('Summary');
  summary.addRow(['Team', ...services]);
  if (details) {
    const source = book.addWorksheet('Charges');
    source.addRow(['Reference', 'Team', 'Service', 'Cents']);
    for (const r of rows) source.addRow([r.id, r.team, r.service, r.cents]);
  }
  const last = rows.length + 1;
  for (const [team, amounts] of sums) {
    const n = summary.rowCount + 1;
    summary.addRow([
      team,
      ...services.map((service, j) =>
        details
          ? {
              formula: `SUMIFS(Charges!D2:D${last},Charges!B2:B${last},A${n},Charges!C2:C${last},${j ? 'C' : 'B'}1)`,
              result: amounts[service],
            }
          : amounts[service],
      ),
    ]);
  }
  for (const sheet of book.worksheets)
    for (const column of sheet.columns) column.width = 18;
  return book.xlsx.writeBuffer();
}

export async function checkWorkbook(
  name,
  bytes,
  rows,
  { grandTotals = false } = {},
) {
  const sums = aggregate(rows);
  const book = new ExcelJS.Workbook();
  await book.xlsx.load(bytes);
  const sheet = book.worksheets[0];
  const pending = new Set(sums.keys());
  const serviceTotals = [0, 0];
  let numeric = 0,
    formulas = 0,
    sum = 0;
  assert.deepEqual(sheet.getRow(1).values.slice(2, 4), services);
  sheet.eachRow((row) => {
    const team = String(row.getCell(1).value).replace(/^ -> /, '');
    if (!sums.has(team)) return;
    assert.ok(pending.delete(team), 'Duplicate team ' + team);
    for (const [j, service] of services.entries()) {
      const cell = row.getCell(j + 2);
      if (cell.formula) formulas++;
      const value = cell.formula ? cell.result : cell.value;
      assert.equal(value, sums.get(team)[service], team + ' ' + service);
      serviceTotals[j] += value;
      if (typeof value === 'number') numeric++;
      sum += value;
    }
    if (grandTotals) {
      const { Express, Ground } = sums.get(team);
      assert.equal(row.getCell(4).value, Express + Ground, team + ' total');
    }
  });
  assert.equal(pending.size, 0);
  assert.equal(numeric, rows.length / 2);
  assert.equal(sum, total(rows));
  if (grandTotals) {
    assert.equal(sheet.rowCount, sums.size + 3);
    assert.deepEqual(sheet.lastRow.values.slice(2, 5), [...serviceTotals, sum]);
  }
  const parts = Object.keys(unzipSync(bytes));
  const pivotParts = parts.filter((path) =>
    /^xl\/pivot(Tables|Cache)\//.test(path),
  );
  const byId = new Map(rows.map((r) => [r.id, r]));
  let details = 0;
  for (const ws of book.worksheets)
    ws.eachRow((row) => {
      const entry = byId.get(row.getCell(1).value);
      if (!entry) return;
      assert.deepEqual(row.values.slice(1), [
        entry.id,
        entry.team,
        entry.service,
        entry.cents,
      ]);
      byId.delete(entry.id);
      details++;
    });
  assert.equal(details, name === 'exceljs' ? rows.length : 0);
  assert.equal(formulas, name === 'exceljs' ? numeric : 0);
  assert.equal(pivotParts.length, 0);
  return {
    bytes: bytes.length,
    sheets: book.worksheets.length,
    numeric,
    formulas,
    details,
    pivotParts: pivotParts.length,
    totalCents: sum,
    ...(grandTotals
      ? { teamTotals: sums.size, serviceTotals, grandTotal: sum }
      : {}),
  };
}

export const formats = {
  revogrid: 'xlsx',
  'ag-grid': 'xlsx',
  'exceljs-summary': 'xlsx',
  exceljs: 'xlsx',
  autotable: 'pdf',
  pdfmake: 'pdf',
  puppeteer: 'pdf',
};

// Time from loaded records to complete bytes, excluding validation and disk I/O.
export async function generate(name, rows, browser, { tagged = true } = {}) {
  if (name === 'ag-grid') {
    const page = await gridPage(browser);
    try {
      const ms = await page.evaluate(async (rowData) => {
        const start = performance.now();
        const api = window.agGrid.createGrid(document.querySelector('#grid'), {
          columnDefs: [
            { field: 'team', rowGroup: true },
            { field: 'service', pivot: true },
            { field: 'cents', aggFunc: 'sum' },
          ],
          pivotMode: true,
          rowData,
        });
        const blob = api.getDataAsExcel();

        window.output = new Uint8Array(await blob.arrayBuffer());
        const duration = performance.now() - start;
        api.destroy();
        return duration;
      }, rows);
      // Transfer the finished file to Node outside the browser timer.
      const data = await page.evaluate(() => window.output.toBase64());
      return { ms, bytes: Buffer.from(data, 'base64') };
    } finally {
      await page.close();
    }
  }
  const page = name === 'puppeteer' ? await browser.newPage() : null;
  try {
    const render = {
      revogrid: () => parcelWorkbook(rows),
      'exceljs-summary': () => customWorkbook(rows, false),
      exceljs: () => customWorkbook(rows, true),
      autotable: () => tablePdf(rows),
      pdfmake: () => makePdf(rows),
    }[name];
    const start = performance.now();
    if (page) return await browserPdf(browser, page, rows, tagged, start);
    const bytes = await render();
    return { ms: performance.now() - start, bytes };
  } finally {
    if (page && !page.isClosed()) await page.close();
  }
}

export function verify(name, bytes, rows) {
  return formats[name] === 'pdf'
    ? checkPdf(bytes, rows)
    : checkWorkbook(name, bytes, rows);
}
