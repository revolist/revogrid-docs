import { readFile } from 'node:fs/promises';
import { jsPDF } from 'jspdf';
import { autoTable } from 'jspdf-autotable';
import puppeteer from 'puppeteer-core';
import { charges, credit, money, total } from './statement.mjs';

const rows = [...charges, credit];
const doc = new jsPDF({ format: 'a5', unit: 'pt', compress: true });
autoTable(doc, {
  head: [['Ref', 'Team', 'Service', 'USD']],
  body: rows.map((r) => [r.id, r.team, r.service, money(r.cents)]),
  foot: [['Amount due', '', '', money(total(rows))]],
  showFoot: 'lastPage',
});
doc.save('table.pdf');

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH,
});
try {
  const page = await browser.newPage();
  // Run the same DOM-based statement template as the interactive example.
  const source = await readFile(new URL('./statement.mjs', import.meta.url));
  const moduleUrl = 'data:text/javascript;base64,' + source.toString('base64');
  const html = await page.evaluate(async (url) => {
    const { charges, credit, statementHtml } = await import(url);
    return statementHtml([...charges, credit]);
  }, moduleUrl);
  await page.setContent(html);
  await page.pdf({ path: 'print.pdf', format: 'A5', printBackground: true });
} finally {
  await browser.close();
}
